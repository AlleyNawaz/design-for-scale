import { describe, expect, it } from 'vitest';
import {
  addSigned,
  amdahl,
  andOrCircuit,
  cpuTime,
  createCpu,
  createPipeline,
  DEFAULT_CACHE_ADDRESSES,
  DEFAULT_CACHE_CONFIG,
  DEFAULT_MESI_OPS,
  deMorganAnd,
  estimateHierarchy,
  evalGate,
  fullAdder,
  halfAdder,
  inspectFloat32,
  mappingName,
  parseBinary,
  parseCacheAddresses,
  parseDecimal,
  parseHex,
  parseOctal,
  representInt,
  signExtend,
  dFlipFlop,
  mux2,
  decoder2,
  runCpuUntilHalt,
  runPipeline,
  simulateCache,
  simulateGpu,
  simulateIo,
  simulateMesi,
  stepCpu,
  stepPipeline,
  truthTable,
  validateCacheConfig,
  endianBytes,
} from '@/domain/hardware-engineering';

describe('hardware engineering engines', () => {
  it('evaluates logic gates, adders, and De Morgan equality', () => {
    expect(evalGate('AND', 1, 0)).toBe(0);
    expect(evalGate('OR', 1, 0)).toBe(1);
    expect(evalGate('NOT', 1)).toBe(0);
    expect(evalGate('NAND', 1, 1)).toBe(0);
    expect(evalGate('NOR', 0, 0)).toBe(1);
    expect(evalGate('XOR', 1, 0)).toBe(1);
    expect(evalGate('XNOR', 1, 1)).toBe(1);
    expect(truthTable('AND')).toHaveLength(4);
    expect(truthTable('NOT')).toHaveLength(2);
    expect(halfAdder(1, 1)).toEqual({ sum: 0, carry: 1 });
    expect(fullAdder(1, 1, 1)).toEqual({ sum: 1, carry: 1 });
    expect(andOrCircuit(1, 1, 0).out).toBe(1);
    expect(deMorganAnd(1, 0).equal).toBe(true);
    expect(mux2(0, 1, 0)).toBe(1);
    expect(decoder2(1, 0)).toEqual([0, 0, 1, 0]);
    expect(dFlipFlop(false, 1, 0)).toBe(0);
    expect(dFlipFlop(true, 1, 0)).toBe(1);
  });

  it('converts numbers, wraps two complement, and inspects IEEE 754 edges', () => {
    expect(parseDecimal('42').value).toBe(42);
    expect(parseBinary('1010').value).toBe(10);
    expect(parseHex('0x2A').value).toBe(42);
    expect(parseOctal('0o52').value).toBe(42);
    expect(parseBinary('102').ok).toBe(false);
    expect(parseOctal('0o89').ok).toBe(false);
    expect(representInt(-5, 8, true).binary).toBe('11111011');
    expect(signExtend(-5, 8, 16).stored).toBe(-5);
    expect(signExtend(-5, 8, 16).binary).toBe('1111111111111011');
    expect(representInt(130, 8, true)).toMatchObject({ stored: -126, overflowed: true, wrapped: true });
    expect(representInt(-1, 8, false).stored).toBe(255);
    const overflow = addSigned(127, 1, 8);
    expect(overflow.stored).toBe(-128);
    expect(overflow.overflowed).toBe(true);
    const tenth = inspectFloat32(0.1);
    expect(tenth.stored).not.toBe(0.1);
    expect(inspectFloat32(Number.POSITIVE_INFINITY).kind).toBe('infinity');
    expect(inspectFloat32(Number.NaN).kind).toBe('nan');
    expect(endianBytes(0x12345678, 'little')).toEqual(['78', '56', '34', '12']);
    expect(endianBytes(0x12345678, 'big')).toEqual(['12', '34', '56', '78']);
  });

  it('executes ADD R1, R2, R3 through the documented teaching ISA', () => {
    let cpu = createCpu();
    cpu = runCpuUntilHalt(cpu);
    expect(cpu.error).toBeNull();
    expect(cpu.halted).toBe(true);
    expect(cpu.registers[1]).toBe(12);
    expect(cpu.registers[2]).toBe(5);
    expect(cpu.registers[3]).toBe(7);
    const bad = createCpu([{ op: 'ADD', rd: 9, rs: 0, rt: 1 }]);
    expect(bad.error).toMatch(/Destination register/);
    const badJump = createCpu([{ op: 'JMP', imm: 4 }, { op: 'HALT' }]);
    expect(badJump.error).toMatch(/Jump target/);
    let stepped = createCpu();
    for (let i = 0; i < 5; i += 1) stepped = stepCpu(stepped);
    expect(stepped.registers[2]).toBe(5);
  });

  it('stalls a pipeline data hazard without forwarding and reduces stalls with forwarding', () => {
    let noForward = createPipeline(false);
    noForward = runPipeline(noForward, 6);
    let withForward = createPipeline(true);
    withForward = runPipeline(withForward, 6);
    expect(noForward.stalledCycles).toBeGreaterThan(withForward.stalledCycles);
    expect(createPipeline().note).toMatch(/IF, ID, EX, MEM, and WB/);
    const branched = runPipeline(createPipeline(true, false), 20);
    expect(branched.flushed).toBeGreaterThanOrEqual(0);
    expect(stepPipeline(createPipeline()).cycle).toBe(1);
  });

  it('computes cache hits, misses, replacement, and rejects invalid configs', () => {
    const result = simulateCache(DEFAULT_CACHE_CONFIG, DEFAULT_CACHE_ADDRESSES);
    expect(result.ok).toBe(true);
    expect(result.hits + result.misses).toBe(DEFAULT_CACHE_ADDRESSES.length);
    expect(result.hitRate + result.missRate).toBeCloseTo(1, 3);
    expect(mappingName(1, 4)).toBe('direct-mapped');
    expect(mappingName(4, 4)).toBe('fully-associative');
    expect(parseCacheAddresses('0, 16, 32').addresses).toEqual([0, 16, 32]);
    expect(parseCacheAddresses('nope').ok).toBe(false);
    expect(result.lines.flat().some((line) => line.valid)).toBe(true);
    expect(validateCacheConfig({ ...DEFAULT_CACHE_CONFIG, lineSize: 3 })).toMatch(/power of two/);
    const invalid = simulateCache({ ...DEFAULT_CACHE_CONFIG, associativity: 3 }, [0]);
    expect(invalid.ok).toBe(false);
    const fifo = simulateCache({ ...DEFAULT_CACHE_CONFIG, replacement: 'fifo' }, DEFAULT_CACHE_ADDRESSES);
    expect(fifo.ok).toBe(true);
  });

  it('steps MESI reads and writes, estimates hierarchy cost, and calculates performance', () => {
    const mesi = simulateMesi(2, DEFAULT_MESI_OPS);
    expect(mesi.ok).toBe(true);
    expect(mesi.events[0].states[0]).toBe('E');
    expect(mesi.events[1].states).toEqual(['S', 'S']);
    expect(mesi.events[2].states[0]).toBe('M');
    expect(mesi.events[2].states[1]).toBe('I');
    expect(simulateMesi(1, DEFAULT_MESI_OPS).ok).toBe(false);
    const sequential = estimateHierarchy('sequential', 8);
    const random = estimateHierarchy('random', 8);
    expect(sequential.ok && random.ok).toBe(true);
    expect(sequential.averageCost).toBeLessThan(random.averageCost);
    expect(sequential.label).toMatch(/not measurements/);
    const time = cpuTime(1_000_000, 2, 1_000_000_000);
    expect(time.value).toBeCloseTo(0.002);
    expect(amdahl(0.8, 8).ok).toBe(true);
    expect(amdahl(1.2, 8).ok).toBe(false);
    expect(cpuTime(-1, 2, 1000).ok).toBe(false);
  });

  it('compares polling, interrupt, and DMA, and models GPU divergence', () => {
    const polling = simulateIo('polling', 4);
    const interrupt = simulateIo('interrupt', 4);
    const dma = simulateIo('dma', 4);
    expect(polling.cpuBusyTicks).toBeGreaterThan(dma.cpuBusyTicks);
    expect(interrupt.ok && dma.ok).toBe(true);
    expect(dma.completion).toMatch(/DMA moved the bytes/);
    expect(simulateIo('dma', 0).ok).toBe(false);
    const uniform = simulateGpu(8, 8);
    const split = simulateGpu(8, 4);
    expect(uniform.divergent).toBe(false);
    expect(split.divergent).toBe(true);
    expect(split.cycles).toBeGreaterThan(uniform.cycles);
  });
});
