import { describe, expect, it } from 'vitest';
import {
  boundaryValues,
  checkContractCompatibility,
  checkHttpStatusExpectation,
  computeFlakyRate,
  computeMutationScore,
  defectEscapeRate,
  equivalencePartitionAge,
  evaluateDecisionTable,
  evaluateQualityGate,
  latencyPercentiles,
  modelLoadRps,
  recommendTestStrategy,
  riskPriorityScore,
  testPyramidMix,
  transitionOrderState,
  wcagContrastRatio,
} from '@/domain/testing-sim-engines';

describe('Software Testing & Quality Engineering simulation engines', () => {
  it('evaluates black-box test design techniques accurately', () => {
    expect(equivalencePartitionAge(-1)).toBe('invalid_negative');
    expect(equivalencePartitionAge(12)).toBe('minor');
    expect(equivalencePartitionAge(35)).toBe('adult');
    expect(equivalencePartitionAge(70)).toBe('senior');
    expect(equivalencePartitionAge(140)).toBe('invalid_high');
    expect(boundaryValues(18, 65)).toEqual([17, 18, 19, 42, 64, 65, 66]);
    expect(evaluateDecisionTable(true, 120)).toEqual({ discountPct: 15, freeShipping: true });
    expect(evaluateDecisionTable(false, 40)).toEqual({ discountPct: 0, freeShipping: false });
    expect(transitionOrderState('draft', 'pay')).toEqual({ next: 'paid', valid: true });
    expect(transitionOrderState('shipped', 'cancel')).toEqual({ next: 'shipped', valid: false });
  });

  it('computes mutation score, pyramid shape, contract compatibility, and quality gates', () => {
    expect(computeMutationScore(18, 2, 1).mutationScorePct).toBe(90);
    expect(testPyramidMix(70, 20, 10).shape).toBe('pyramid');
    expect(testPyramidMix(15, 25, 60).shape).toBe('ice_cream_cone');
    expect(checkContractCompatibility(['id', 'name', 'email'], ['id', 'email']).compatible).toBe(true);
    expect(checkContractCompatibility(['id'], ['id', 'price']).missingFields).toEqual(['price']);
    expect(evaluateQualityGate({ unitPassPct: 100, branchCoveragePct: 82, mutationScorePct: 72, criticalVulns: 0, p95Ms: 180 }).passed).toBe(true);
    expect(evaluateQualityGate({ unitPassPct: 98, branchCoveragePct: 60, mutationScorePct: 50, criticalVulns: 1, p95Ms: 400 }).blockers).toHaveLength(5);
  });

  it('computes load RPS, percentiles, flaky rate, escape rate, risk priority, WCAG contrast, and strategy', () => {
    expect(modelLoadRps(100, 200, 1.8).rps).toBe(50);
    expect(latencyPercentiles([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]).p95).toBe(100);
    expect(computeFlakyRate(3, 100).action).toContain('Quarantine');
    expect(defectEscapeRate(5, 50)).toBe(10);
    expect(riskPriorityScore(4, 5).tier).toBe('critical');
    expect(wcagContrastRatio([0, 0, 0], [255, 255, 255]).ratio).toBe(21);
    expect(wcagContrastRatio([200, 200, 200], [255, 255, 255]).passesAA).toBe(false);
    expect(checkHttpStatusExpectation(201, 201).ok).toBe(true);
    expect(recommendTestStrategy({ regulated: true, distributedEvents: true, aiProbabilistic: true }).layers.length).toBeGreaterThanOrEqual(6);
  });
});
