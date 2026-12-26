import { describe, expect, it } from 'vitest';
import {
  computeConsistentHashDistribution,
  computeSerialAvailability,
  estimateCapacityQuick,
  evaluateGeohashPrecision,
  evaluateQuorum,
  scoreInterviewRubric,
  simulateCacheStampede,
  simulateFanoutCost,
  simulateTokenBucket,
} from '../sd-sim-engines';

describe('Step 21 system design simulation engines', () => {
  it('computes capacity math accurately', () => {
    const res = estimateCapacityQuick({
      dau: 1_000_000,
      reqPerUser: 10,
      readPct: 90,
      peakFactor: 3,
      recordKb: 1,
      retentionYears: 1,
      replicas: 3,
      avgRespKb: 4,
      cacheHitPct: 80,
    });
    expect(res.dailyReq).toBe(10_000_000);
    expect(res.avgRps).toBeCloseTo(115.7, 1);
    expect(res.peakRps).toBeCloseTo(347.2, 1);
    // 10M daily req * 10% write * 1 KB = 1 GB/day * 365 * 1 yr * 3 replicas = 1.095 TB
    expect(res.totalStorageTb).toBeCloseTo(1.095, 3);
  });

  it('evaluates quorum overlap and availability multiplication', () => {
    expect(evaluateQuorum(3, 2, 2).strongOverlap).toBe(true);
    expect(evaluateQuorum(3, 1, 1).strongOverlap).toBe(false);
    expect(computeSerialAvailability([99.9, 99.9, 99.9, 99.9, 99.9]).combinedPct).toBeCloseTo(99.501, 2);
  });

  it('simulates token bucket, stampede coalescing, fan-out threshold, hashing, geohash, and rubric', () => {
    expect(simulateTokenBucket(100, 20, 40, 5).throttled).toBeGreaterThan(0);
    expect(simulateCacheStampede(50, 20, true).dbQueries).toBe(1);
    expect(simulateFanoutCost(500_000, 2, 50_000).strategy).toContain('Read');
    expect(simulateFanoutCost(500, 2, 50_000).strategy).toContain('Write');
    expect(computeConsistentHashDistribution(['a', 'b', 'c', 'd'], 80, 2000).skewRatio).toBeGreaterThan(0);
    expect(evaluateGeohashPrecision(6).cellWidth).toBe('1.22 km');
    expect(scoreInterviewRubric({ req: 4, math: 4, arch: 3, fail: 4, trade: 4 }).level).toBe('Strong Senior / Staff signal');
  });
});
