import { describe, expect, it } from 'vitest';
import { analyzeTopology, computeCapacity } from '../engine';
import { formatBandwidthMbps, formatCount, formatRps, formatStorageGb } from '../format';
import { createBlankBlueprint, PRESET_BLUEPRINTS } from '../presets';
import { BlueprintSchema } from '../schema';
import { computeDecisionWinner, generateMarkdownSpec } from '../spec-export';

describe('format helpers', () => {
  it('pluralizes counts accurately using Intl.PluralRules', () => {
    expect(formatCount(0, 'node')).toBe('0 nodes');
    expect(formatCount(1, 'node')).toBe('1 node');
    expect(formatCount(2, 'node')).toBe('2 nodes');
    expect(formatCount(1284, 'user')).toBe('1,284 users');
  });

  it('guards against non-finite numbers', () => {
    expect(formatRps(Number.NaN)).toBe('0 req/s');
    expect(formatStorageGb(Number.POSITIVE_INFINITY)).toBe('0 MB');
    expect(formatBandwidthMbps(-5)).toBe('0 Kbps');
  });
});

describe('computeCapacity', () => {
  it('computes accurate RPS, bandwidth, and replicated storage math', () => {
    const bp = PRESET_BLUEPRINTS[0];
    const result = computeCapacity(bp.capacity, bp.targetSla, bp.nodes);

    // 12M * 22 = 264,000,000 / 86,400 = ~3,055.56 RPS
    expect(result.avgRps).toBeCloseTo(3055.555, 1);
    expect(result.peakRps).toBeCloseTo(result.avgRps * 4, 1);
    expect(result.originReadRps).toBeLessThan(result.peakReadRps);
    expect(result.totalStorageGb).toBeGreaterThan(0);
    expect(result.yearlyProjection).toHaveLength(5);
    expect(result.formulas.length).toBeGreaterThanOrEqual(6);
    expect(result.totalMonthlyCost).toBeGreaterThan(0);
  });

  it('handles zero DAU cleanly without producing NaN', () => {
    const bp = createBlankBlueprint('Zero Traffic');
    bp.capacity.dau = 0;
    const result = computeCapacity(bp.capacity, bp.targetSla, bp.nodes);
    expect(result.avgRps).toBe(0);
    expect(result.cacheRamGb).toBe(0);
    expect(Number.isFinite(result.totalStorageGb)).toBe(true);
  });
});

describe('analyzeTopology', () => {
  it('flags single-instance single-AZ critical database as SPOF', () => {
    const saas = PRESET_BLUEPRINTS.find((b) => b.id === 'saas-api')!;
    const capacity = computeCapacity(saas.capacity, saas.targetSla, saas.nodes);
    const analysis = analyzeTopology(saas, capacity);

    expect(analysis.spofCount).toBeGreaterThanOrEqual(1);
    expect(analysis.findings.some((f) => f.nodeId === 'n-db' && f.severity === 'danger')).toBe(true);
  });

  it('handles cyclic graphs without infinite recursion', () => {
    const bp = createBlankBlueprint('Cyclic Test');
    const a = bp.nodes[1].id;
    const b = bp.nodes[2].id;
    bp.edges.push({
      id: 'cycle-edge',
      sourceId: b,
      targetId: a,
      protocol: 'gRPC',
      trafficShare: 0.2,
      sync: true,
    });
    const capacity = computeCapacity(bp.capacity, bp.targetSla, bp.nodes);
    const analysis = analyzeTopology(bp, capacity);
    expect(analysis.criticalPathLatencyMs).toBeGreaterThan(0);
    expect(Number.isFinite(analysis.compositeAvailabilityPct)).toBe(true);
  });
});

describe('presets, validation, and spec export', () => {
  it('every preset satisfies the Zod BlueprintSchema', () => {
    for (const bp of PRESET_BLUEPRINTS) {
      const parsed = BlueprintSchema.safeParse(bp);
      expect(parsed.success).toBe(true);
    }
  });

  it('ranks trade-off options by weighted criteria and exports valid markdown', () => {
    const bp = PRESET_BLUEPRINTS[0];
    const ranked = computeDecisionWinner(bp.decisions[0]);
    expect(ranked[0].option.label).toBe('302 Found (Default)');

    const capacity = computeCapacity(bp.capacity, bp.targetSla, bp.nodes);
    const analysis = analyzeTopology(bp, capacity);
    const md = generateMarkdownSpec(bp, capacity, analysis);
    expect(md).toContain('# Global URL Shortener');
    expect(md).toContain('## 1. Capacity Estimates');
    expect(md).toContain('## 4. Architecture Decision Records');
  });
});
