import { describe, expect, it } from 'vitest';
import {
  calculateCidr,
  convertInt8,
  scheduleProcesses,
  simulateConsistentHashRemap,
} from '@/domain/lab-engines';

describe('lab simulation engines', () => {
  it('converts signed 8-bit integers including negative two’s complement', () => {
    expect(convertInt8(42)).toMatchObject({ binary8: '00101010', hex: '0x2A', overflowed: false });
    expect(convertInt8(-1)).toMatchObject({ binary8: '11111111', hex: '0xFF', unsignedByte: 255 });
    expect(convertInt8(200).overflowed).toBe(true);
  });

  it('computes FCFS, SJF, and Round Robin scheduling metrics accurately', () => {
    const procs = [
      { id: 'P1', arrival: 0, burst: 6 },
      { id: 'P2', arrival: 1, burst: 2 },
      { id: 'P3', arrival: 2, burst: 4 },
    ];
    const fcfs = scheduleProcesses(procs, 'fcfs');
    const sjf = scheduleProcesses(procs, 'sjf');
    const rr = scheduleProcesses(procs, 'rr', 2);

    expect(fcfs.slices.length).toBe(3);
    expect(sjf.avgWaiting).toBeLessThanOrEqual(fcfs.avgWaiting);
    expect(rr.slices.length).toBeGreaterThan(3);
    expect(rr.avgTurnaround).toBeGreaterThan(0);
  });

  it('calculates IPv4 CIDR network, broadcast, and usable hosts', () => {
    const res = calculateCidr('10.0.12.42/24');
    expect(res.valid).toBe(true);
    expect(res.network).toBe('10.0.12.0');
    expect(res.broadcast).toBe('10.0.12.255');
    expect(res.firstUsable).toBe('10.0.12.1');
    expect(res.lastUsable).toBe('10.0.12.254');
    expect(res.usableHosts).toBe(254);
    expect(calculateCidr('999.0.0.1/24').valid).toBe(false);
  });

  it('shows consistent hashing remaps far fewer keys than modulo hashing', () => {
    const keys = Array.from({ length: 400 }, (_, i) => `user:${i}`);
    const res = simulateConsistentHashRemap(
      keys,
      ['shard-a', 'shard-b', 'shard-c'],
      ['shard-a', 'shard-b', 'shard-c', 'shard-d'],
      40,
    );
    expect(res.consistentRemapPct).toBeLessThan(res.moduloRemapPct);
    expect(res.consistentRemapPct).toBeLessThan(45);
  });
});
