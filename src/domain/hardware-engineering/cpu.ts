/** Documented teaching ISA dfs-cpu-v1. Bounded registers and memory. Not real machine code. */

import { HARDWARE_ISA_NAME, HARDWARE_LIMITS, HARDWARE_SIMULATION_LABEL } from './model';

export type CpuOpcode =
  | 'NOP'
  | 'LOADI'
  | 'ADD'
  | 'SUB'
  | 'AND'
  | 'OR'
  | 'XOR'
  | 'LW'
  | 'SW'
  | 'BEQ'
  | 'JMP'
  | 'HALT';

export type CpuPhase = 'FETCH' | 'DECODE' | 'EXECUTE' | 'MEMORY' | 'WRITEBACK';

export interface CpuInstruction {
  op: CpuOpcode;
  rd?: number;
  rs?: number;
  rt?: number;
  imm?: number;
}

export interface CpuState {
  isa: typeof HARDWARE_ISA_NAME;
  label: string;
  registers: number[];
  pc: number;
  ir: CpuInstruction | null;
  phase: CpuPhase;
  memory: number[];
  aluOut: number;
  memOut: number;
  zero: boolean;
  halted: boolean;
  error: string | null;
  trace: string[];
  program: CpuInstruction[];
}

export const CPU_ISA_DOCS = [
  'LOADI Rd, imm writes an immediate into Rd.',
  'ADD, SUB, AND, OR, XOR Rd, Rs, Rt write the ALU result into Rd.',
  'LW Rd, addr loads data memory into Rd. SW Rs, addr stores Rs.',
  'BEQ Rs, Rt, offset branches when Rs equals Rt. JMP sets PC.',
  'HALT stops the cycle. Registers are R0 through R3. Data memory has 16 words.',
] as const;

export const DEFAULT_CPU_PROGRAM: CpuInstruction[] = [
  { op: 'LOADI', rd: 2, imm: 5 },
  { op: 'LOADI', rd: 3, imm: 7 },
  { op: 'ADD', rd: 1, rs: 2, rt: 3 },
  { op: 'HALT' },
];

function validReg(index: number | undefined): boolean {
  return index !== undefined && Number.isInteger(index) && index >= 0 && index <= HARDWARE_LIMITS.maxRegisterIndex;
}

export function validateInstruction(instr: CpuInstruction): string | null {
  const needsRd = ['LOADI', 'ADD', 'SUB', 'AND', 'OR', 'XOR', 'LW'].includes(instr.op);
  const needsRs = ['ADD', 'SUB', 'AND', 'OR', 'XOR', 'SW', 'BEQ'].includes(instr.op);
  const needsRt = ['ADD', 'SUB', 'AND', 'OR', 'XOR', 'BEQ'].includes(instr.op);
  if (needsRd && !validReg(instr.rd)) return 'Destination register must be R0 through R3.';
  if (needsRs && !validReg(instr.rs)) return 'Source register Rs must be R0 through R3.';
  if (needsRt && !validReg(instr.rt)) return 'Source register Rt must be R0 through R3.';
  if ((instr.op === 'LW' || instr.op === 'SW' || instr.op === 'JMP' || instr.op === 'BEQ' || instr.op === 'LOADI') && instr.imm === undefined) {
    return 'This instruction needs an immediate or address.';
  }
  if ((instr.op === 'LW' || instr.op === 'SW') && (instr.imm! < 0 || instr.imm! >= HARDWARE_LIMITS.dataMemoryWords)) {
    return 'Memory address must be 0 through 15.';
  }
  if (instr.op === 'LOADI' && (!Number.isInteger(instr.imm) || instr.imm! < -32768 || instr.imm! > 32767)) {
    return 'LOADI immediate must be an integer from -32768 through 32767.';
  }
  if ((instr.op === 'JMP' || instr.op === 'BEQ') && !Number.isInteger(instr.imm)) {
    return 'Branch and jump operands must be integers.';
  }
  return null;
}

export function createCpu(program: CpuInstruction[] = DEFAULT_CPU_PROGRAM): CpuState {
  if (program.length === 0 || program.length > HARDWARE_LIMITS.instructionSlots) {
    return {
      ...createCpu(DEFAULT_CPU_PROGRAM),
      error: 'Program length must be 1 through 16 instructions.',
    };
  }
  for (const instr of program) {
    const error = validateInstruction(instr);
    if (error) {
      return { ...createCpu(DEFAULT_CPU_PROGRAM), error };
    }
  }
  for (const instr of program) {
    if (instr.op === 'JMP' && (instr.imm! < 0 || instr.imm! >= program.length)) {
      return { ...createCpu(DEFAULT_CPU_PROGRAM), error: 'Jump target must land inside the program.' };
    }
  }
  return {
    isa: HARDWARE_ISA_NAME,
    label: HARDWARE_SIMULATION_LABEL,
    registers: [0, 0, 0, 0],
    pc: 0,
    ir: null,
    phase: 'FETCH',
    memory: Array.from({ length: HARDWARE_LIMITS.dataMemoryWords }, () => 0),
    aluOut: 0,
    memOut: 0,
    zero: true,
    halted: false,
    error: null,
    trace: ['CPU reset. PC=0. Registers and memory are zero.'],
    program,
  };
}

function formatInstr(instr: CpuInstruction): string {
  if (instr.op === 'LOADI') return `LOADI R${instr.rd}, ${instr.imm}`;
  if (instr.op === 'LW') return `LW R${instr.rd}, [${instr.imm}]`;
  if (instr.op === 'SW') return `SW R${instr.rs}, [${instr.imm}]`;
  if (instr.op === 'BEQ') return `BEQ R${instr.rs}, R${instr.rt}, ${instr.imm}`;
  if (instr.op === 'JMP') return `JMP ${instr.imm}`;
  if (instr.op === 'NOP' || instr.op === 'HALT') return instr.op;
  return `${instr.op} R${instr.rd}, R${instr.rs}, R${instr.rt}`;
}

export function stepCpu(state: CpuState): CpuState {
  if (state.halted || state.error) return state;
  const next: CpuState = {
    ...state,
    registers: [...state.registers],
    memory: [...state.memory],
    trace: [...state.trace],
  };

  if (next.phase === 'FETCH') {
    if (next.pc < 0 || next.pc >= next.program.length) {
      next.error = 'PC left the instruction memory.';
      return next;
    }
    next.ir = next.program[next.pc];
    next.trace.push(`FETCH: PC=${next.pc} loaded ${formatInstr(next.ir)} into IR.`);
    next.phase = 'DECODE';
    return next;
  }

  if (!next.ir) {
    next.error = 'Instruction register is empty.';
    return next;
  }

  if (next.phase === 'DECODE') {
    next.trace.push(`DECODE: opcode ${next.ir.op}. Control signals select the ALU, memory, or branch path.`);
    next.phase = 'EXECUTE';
    return next;
  }

  if (next.phase === 'EXECUTE') {
    const instr = next.ir;
    const rs = instr.rs !== undefined ? next.registers[instr.rs] : 0;
    const rt = instr.rt !== undefined ? next.registers[instr.rt] : 0;
    if (instr.op === 'ADD') next.aluOut = rs + rt;
    else if (instr.op === 'SUB') next.aluOut = rs - rt;
    else if (instr.op === 'AND') next.aluOut = rs & rt;
    else if (instr.op === 'OR') next.aluOut = rs | rt;
    else if (instr.op === 'XOR') next.aluOut = rs ^ rt;
    else if (instr.op === 'LOADI') next.aluOut = instr.imm ?? 0;
    else if (instr.op === 'LW' || instr.op === 'SW') next.aluOut = instr.imm ?? 0;
    else if (instr.op === 'BEQ') next.aluOut = rs === rt ? 1 : 0;
    else next.aluOut = 0;
    next.zero = next.aluOut === 0;
    next.trace.push(`EXECUTE: ALU result ${next.aluOut}. Zero flag ${next.zero ? 1 : 0}.`);
    next.phase = 'MEMORY';
    return next;
  }

  if (next.phase === 'MEMORY') {
    const instr = next.ir;
    if (instr.op === 'LW') {
      next.memOut = next.memory[instr.imm ?? 0];
      next.trace.push(`MEMORY: loaded ${next.memOut} from data memory[${instr.imm}].`);
    } else if (instr.op === 'SW') {
      next.memory[instr.imm ?? 0] = next.registers[instr.rs ?? 0];
      next.trace.push(`MEMORY: stored R${instr.rs} into data memory[${instr.imm}].`);
    } else {
      next.trace.push('MEMORY: this instruction does not use data memory.');
    }
    next.phase = 'WRITEBACK';
    return next;
  }

  const instr = next.ir;
  if (instr.op === 'HALT') {
    next.halted = true;
    next.trace.push('WRITEBACK: HALT. The processor stops.');
    next.phase = 'FETCH';
    return next;
  }
  if (instr.rd !== undefined && ['LOADI', 'ADD', 'SUB', 'AND', 'OR', 'XOR', 'LW'].includes(instr.op)) {
    next.registers[instr.rd] = instr.op === 'LW' ? next.memOut : next.aluOut;
    next.trace.push(`WRITEBACK: R${instr.rd} = ${next.registers[instr.rd]}.`);
  } else {
    next.trace.push('WRITEBACK: no register write.');
  }
  if (instr.op === 'JMP') next.pc = instr.imm ?? 0;
  else if (instr.op === 'BEQ' && next.aluOut === 1) next.pc = next.pc + (instr.imm ?? 0);
  else next.pc += 1;
  next.phase = 'FETCH';
  next.ir = null;
  return next;
}

export function runCpuUntilHalt(state: CpuState, maxSteps = 80): CpuState {
  let current = state;
  for (let i = 0; i < maxSteps && !current.halted && !current.error; i += 1) {
    current = stepCpu(current);
  }
  return current;
}
