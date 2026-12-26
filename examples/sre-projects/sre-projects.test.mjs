import assert from 'node:assert/strict';
import test from 'node:test';
import { calcSli, serialCeiling } from './01-sli-slo-engine.mjs';
import { summarizeRed } from './02-red-telemetry.mjs';
import { budgetPolicy } from './03-error-budget-monitor.mjs';
import { routeBurnAlert } from './04-burn-rate-alerts.mjs';
import { verifyTrace } from './05-trace-validator.mjs';
import { auditPostmortem } from './06-incident-postmortem.mjs';
import { nextBreaker } from './07-resilience-patterns.mjs';
import { canStartChaos } from './08-chaos-safety-gate.mjs';
import { forecastHeadroom } from './09-capacity-forecast.mjs';
import { evalMultiAz } from './10-ha-evaluator.mjs';
import { verifyDr } from './11-dr-verifier.mjs';
import { planRotation } from './12-oncall-planner.mjs';
import { evalToil } from './13-toil-tracker.mjs';
import { checkPrr } from './14-prr-gate.mjs';
import { checkWriteQuorum } from './15-multi-region-quorum.mjs';

test('SRE 01-05 SLI, RED, budget, burn-rate, and trace validator', () => {
  assert.equal(calcSli(999, 1000), 99.9);
  assert.equal(serialCeiling([99.9, 99.9]), 99.8001);
  assert.equal(summarizeRed([{ status: 200, ms: 50 }, { status: 500, ms: 200 }]).errorPct, 50);
  assert.equal(budgetPolicy(99.9, 10000, 11).action, 'freeze_risky_releases');
  assert.equal(routeBurnAlert({ sloPct: 99.9, rate1h: 0.02, rate5m: 0.02, rate3d: 0, rate6h: 0 }), 'PAGE');
  assert.equal(routeBurnAlert({ sloPct: 99.9, rate1h: 0.02, rate5m: 0, rate3d: 0, rate6h: 0 }), 'OK');
  assert.deepEqual(verifyTrace([{ spanId: 'a', parentId: null }, { spanId: 'b', parentId: 'missing' }]), ['b']);
});

test('SRE 06-10 postmortem, circuit breaker, chaos gate, forecast, HA', () => {
  assert.equal(auditPostmortem({ hasUtc: true, hasImpact: true, blamesPerson: false, hasOwnedActions: true }), true);
  assert.equal(nextBreaker('CLOSED', 2, 'fail').state, 'OPEN');
  assert.equal(canStartChaos({ hypothesis: true, steadyState: true, boundedRadius: true, autoAbort: false }), false);
  assert.equal(forecastHeadroom(50, 100, 20, 3, 70).needsScale, true);
  assert.ok(evalMultiAz(99, 3, 99.9) > 99.89);
});

test('SRE 11-15 DR, on-call rotation, toil ROI, PRR, and quorum', () => {
  assert.equal(verifyDr({ backupMin: 15, rpoMin: 60, restoreMin: 20, rtoMin: 60, tested: false }), false);
  assert.equal(planRotation(['a', 'b', 'c', 'd', 'e', 'f']).sustainable, true);
  assert.equal(evalToil(24, 40, 20, 4).paybackWeeks, 5);
  assert.equal(checkPrr({ slo: true, runbook: false }), false);
  assert.equal(checkWriteQuorum(2, 3), true);
  assert.equal(checkWriteQuorum(1, 3), false);
});
