import { describe, expect, it } from 'vitest';
import {
  checkFitnessRules,
  classifyContextMapRelation,
  computeInstabilityMetric,
  detectDistributedMonolithRisk,
  evaluateAtamPoint,
  evaluateMonolithVsMicroservices,
  evaluateMultiTenancy,
  generateAdrMarkdown,
  scoreTechDebtItem,
  simulateStranglerFig,
  validateQualityScenario,
} from '@/domain/enterprise-arch-sim-engines';

describe('Enterprise Architecture & Advanced DDD simulation engines', () => {
  it('evaluates monolith vs microservices, multi-tenancy, and distributed monolith risk', () => {
    expect(evaluateMonolithVsMicroservices({ teamCount: 2, needsIndependentDeploy: false, strongOpsMaturity: false, tightAcidTransactions: true }).recommendation).toBe('Modular Monolith');
    expect(evaluateMonolithVsMicroservices({ teamCount: 10, needsIndependentDeploy: true, strongOpsMaturity: true, tightAcidTransactions: false }).recommendation).toBe('Microservices');
    expect(evaluateMultiTenancy('silo').isolation).toContain('Highest');
    expect(evaluateMultiTenancy('bridge').bestFor).toContain('SMB');
    expect(detectDistributedMonolithRisk({ sharedDatabase: true, synchronizedDeploys: true, longSyncCallChains: false }).riskLevel).toBe('high');
  });

  it('computes coupling instability, fitness rules, strangler fig progress, and tech debt WSJF', () => {
    expect(computeInstabilityMetric(8, 2)).toEqual({ instability: 0.2, classification: 'stable_core' });
    expect(computeInstabilityMetric(1, 9).classification).toBe('unstable_edge');
    const violations = checkFitnessRules(
      [['domain', 'infrastructure'], ['application', 'domain']],
      [{ from: 'domain', to: 'infrastructure', reason: 'Keep domain pure' }],
    );
    expect(violations).toHaveLength(1);
    const sf = simulateStranglerFig([
      { name: 'catalog', migrated: true, trafficWeight: 40 },
      { name: 'billing', migrated: false, trafficWeight: 60 },
    ]);
    expect(sf.migratedPct).toBe(40);
    expect(sf.legacyRemaining).toEqual(['billing']);
    expect(scoreTechDebtItem(8, 6, 2).priority).toBe('immediate');
  });

  it('generates ADR markdown, validates quality scenarios, DDD relations, and ATAM points', () => {
    const adr = generateAdrMarkdown({
      id: 'ADR-042',
      title: 'Stay on Modular Monolith',
      status: 'Accepted',
      context: 'Two squads sharing transactions.',
      decision: 'Enforce module boundaries via CI fitness rules.',
      options: ['Modular Monolith', 'Microservices'],
      consequences: 'Lower ops cost; clear extraction seam later.',
    });
    expect(adr).toContain('# ADR-042: Stay on Modular Monolith');
    expect(validateQualityScenario({ stimulus: 'AZ loss', environment: 'peak', response: 'failover', measure: '<60s' }).valid).toBe(true);
    expect(validateQualityScenario({ stimulus: '', environment: 'peak', response: '', measure: '' }).missing).toHaveLength(3);
    expect(classifyContextMapRelation('SharedKernel').coupling).toBe('high');
    expect(classifyContextMapRelation('ACL').coupling).toBe('low');
    expect(evaluateAtamPoint(true, false)).toBe('tradeoff_point');
    expect(evaluateAtamPoint(false, true)).toBe('sensitivity_point');
  });
});
