import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeCapabilities } from './01-capability-mapper.mjs';
import { analyzeContextMap } from './02-context-map-analyzer.mjs';
import { checkModuleImports } from './03-module-boundary-check.mjs';
import { planTenantTier } from './04-tenant-tier-planner.mjs';
import { scoreTradeoffs } from './05-tradeoff-scorecard.mjs';
import { evaluateStranglerStep } from './06-strangler-router.mjs';
import { rankTechDebt } from './07-tech-debt-scorer.mjs';
import { runFitnessGates } from './08-fitness-gate-suite.mjs';

test('01 capability mapper finds duplicates and gaps', () => {
  const res = analyzeCapabilities([
    { name: 'Inventory', ownerApp: 'erp-a' },
    { name: 'Inventory', ownerApp: 'wms-b' },
    { name: 'Loyalty', ownerApp: null },
  ]);
  assert.equal(res.duplicates.length, 1);
  assert.deepEqual(res.gaps, ['Loyalty']);
});

test('02 context map detects cycles and missing ACL', () => {
  const res = analyzeContextMap([
    { from: 'orders', to: 'billing', pattern: 'OHS', legacyUpstream: false },
    { from: 'billing', to: 'orders', pattern: 'Conformist', legacyUpstream: true },
  ]);
  assert.equal(res.hasCycle, true);
  assert.deepEqual(res.unguarded, ['billing->orders']);
});

test('03 module boundary check blocks internal imports', () => {
  const res = checkModuleImports(
    [
      { fromModule: 'checkout', toModule: 'billing', target: 'api.ts' },
      { fromModule: 'checkout', toModule: 'billing', target: 'internal/invoice.entity.ts' },
    ],
    { billing: ['api.ts'] },
  );
  assert.equal(res.ok, false);
  assert.equal(res.violations.length, 1);
});

test('04 tenant tier planner maps compliance and traffic', () => {
  assert.equal(planTenantTier({ complianceStrict: true, monthlyTrafficM: 2, budgetUsd: 5000 }).model, 'silo');
  assert.equal(planTenantTier({ complianceStrict: false, monthlyTrafficM: 15, budgetUsd: 2000 }).model, 'bridge');
  assert.equal(planTenantTier({ complianceStrict: false, monthlyTrafficM: 1, budgetUsd: 500 }).model, 'pool');
});

test('05 tradeoff scorecard ranks highest weighted score first', () => {
  const res = scoreTradeoffs(
    { latency: 0.6, cost: 0.4 },
    [
      { name: 'Modular Monolith', scores: { latency: 9, cost: 8 } },
      { name: 'Microservices', scores: { latency: 6, cost: 5 } },
    ],
  );
  assert.equal(res[0].name, 'Modular Monolith');
  assert.equal(res[0].score, 8.6);
});

test('06 strangler router advances healthy steps and rolls back unhealthy', () => {
  assert.equal(evaluateStranglerStep({ parityPct: 99.9, errorRatePct: 0.1, currentPct: 40 }).action, 'advance');
  assert.equal(evaluateStranglerStep({ parityPct: 98.2, errorRatePct: 0.1, currentPct: 40 }).action, 'rollback');
});

test('07 tech debt scorer orders by shortest payback period', () => {
  const res = rankTechDebt([
    { id: 'slow', effortCost: 50000, incidentCostPerMonth: 1000, devFrictionHoursPerMonth: 10, hourlyRate: 100 },
    { id: 'fast', effortCost: 10000, incidentCostPerMonth: 4000, devFrictionHoursPerMonth: 10, hourlyRate: 100 },
  ]);
  assert.equal(res[0].id, 'fast');
});

test('08 fitness gates flag architectural invariant violations', () => {
  assert.equal(runFitnessGates({ syncHopDepth: 2, sharedDbTables: 0, sloPct: 99.95, hasThreatModel: true }).pass, true);
  assert.equal(runFitnessGates({ syncHopDepth: 5, sharedDbTables: 2, sloPct: 99.5, hasThreatModel: false }).failures.length, 4);
});
