import { describe, expect, it } from 'vitest';
import {
  amdahlSpeedup,
  computePercentiles,
  estimateCapacity,
  fanOutTailProb,
  simulateQueue,
} from '@/domain/scalability-math';

describe('Step 09 Scalability Math Engine', () => {
  it('computes capacity, Little Law concurrency, and bandwidth accurately', () => {
    const res = estimateCapacity({
      dau: 86_400,
      requestsPerUserPerDay: 10,
      peakMultiplier: 3,
      avgResponseKb: 10,
      avgServiceMs: 200,
      storagePerDayGb: 2,
      retentionDays: 100,
      replicationFactor: 3,
    });
    expect(res.avgRps).toBeCloseTo(10, 4);
    expect(res.peakRps).toBeCloseTo(30, 4);
    expect(res.peakConcurrency).toBeCloseTo(6, 4);
    expect(res.peakEgressMbps).toBeCloseTo(2.4, 4);
    expect(res.retainedStorageGb).toBe(600);
  });

  it('computes Amdahl Law ceiling and fan-out tail amplification', () => {
    expect(amdahlSpeedup(0.8, 8)).toBeCloseTo(3.333, 2);
    expect(amdahlSpeedup(0.75, 1_000_000)).toBeCloseTo(4, 2);
    expect(fanOutTailProb(0.01, 20)).toBeCloseTo(0.1821, 3);
  });

  it('computes percentiles and bounded queue load shedding', () => {
    const pct = computePercentiles([10, 12, 14, 15, 16, 18, 20, 22, 24, 500]);
    expect(pct.p50).toBe(16);
    expect(pct.p99).toBe(500);
    expect(pct.mean).toBeGreaterThan(pct.p90);

    const q = simulateQueue(100, 70, 50, 5);
    expect(q.finalQueue).toBe(50);
    expect(q.shed).toBe(100);
    expect(q.served).toBe(350);
  });
});
