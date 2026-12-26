import { describe, expect, it } from 'vitest';
import {
  backoffRangeMs,
  calculateAvailabilityBudget,
  classifyIncidentSeverity,
  combineParallelAvailability,
  combineSerialAvailability,
  computeRequestSli,
  estimateSeriesCardinality,
  evaluateBurnRateAlerts,
  evaluateCapacityHeadroom,
  evaluateDrPlan,
  evaluateErrorBudget,
  evaluateMultiRegionFailover,
  evaluateSloVsSla,
  evaluateToilAndRotation,
  fanOutSlowProbabilityPct,
  retryAmplificationFactor,
  scoreAlertHealth,
  scorePrrReadiness,
  stepCircuitBreaker,
  traceHasBrokenContext,
  validateChaosExperiment,
  validatePostmortem,
} from '../sre-sim-engines';

describe('Step 15 SRE, Observability, Resilience & DR simulation engines', () => {
  it('computes exact availability, serial/parallel uptime, SLI, SLO/SLA, and error budgets', () => {
    expect(calculateAvailabilityBudget(99.9, 30).allowedMinutes).toBe(43.2);
    expect(calculateAvailabilityBudget(99.99, 30).allowedMinutes).toBe(4.32);
    expect(combineSerialAvailability([99.9, 99.9])).toBe(99.8001);
    expect(combineParallelAvailability([99, 99])).toBe(99.99);

    expect(computeRequestSli(9990, 10000).sliPct).toBe(99.9);
    expect(evaluateSloVsSla(99.85, 99.9, 99.5).sloMet).toBe(false);
    expect(evaluateSloVsSla(99.85, 99.9, 99.5).slaMet).toBe(true);
    expect(evaluateErrorBudget(99.9, 10000, 12).exhausted).toBe(true);
  });

  it('matches Google SRE Workbook multi-window burn-rate thresholds', () => {
    const base = { sloPct: 99.9, errRate1h: 0, errRate5m: 0, errRate6h: 0, errRate30m: 0, errRate3d: 0, errRate6hSlow: 0 };
    expect(evaluateBurnRateAlerts({ ...base, errRate1h: 0.015, errRate5m: 0.015 }).severity).toBe('PAGE');
    expect(evaluateBurnRateAlerts({ ...base, errRate1h: 0.02, errRate5m: 0 }).severity).toBe('OK'); // short window stops spike page
    expect(evaluateBurnRateAlerts({ ...base, errRate3d: 0.0012, errRate6hSlow: 0.0012 }).severity).toBe('TICKET');
  });

  it('evaluates cardinality, trace propagation, alert fatigue, severity, and postmortems', () => {
    expect(estimateSeriesCardinality([10, 50, 5000]).risk).toBe('Explosion');
    expect(traceHasBrokenContext([{ traceId: 't1', spanId: 's1', parentId: null }, { traceId: 't1', spanId: 's2', parentId: 'missing' }]).orphanSpans).toEqual(['s2']);
    expect(scoreAlertHealth(20, 4, 4).fatigueRisk).toBe('High');
    expect(classifyIncidentSeverity(30, false, false)).toBe('SEV-1');
    expect(validatePostmortem({ hasUtcTimeline: true, hasImpactSummary: true, hasContributingFactors: true, blamesIndividual: true, hasOwnedActionItems: true }).ready).toBe(false);
  });

  it('models circuit breakers, jittered retries, amplification, chaos, capacity, latency, DR, toil, PRR, and quorum', () => {
    expect(stepCircuitBreaker('CLOSED', 2, 'failure', 3).nextState).toBe('OPEN');
    expect(stepCircuitBreaker('OPEN', 3, 'cooldown_elapsed').nextState).toBe('HALF_OPEN');
    expect(stepCircuitBreaker('HALF_OPEN', 3, 'failure').nextState).toBe('OPEN');
    expect(stepCircuitBreaker('HALF_OPEN', 3, 'success').nextState).toBe('CLOSED');

    expect(backoffRangeMs(3, 100, 5000).deterministicMs).toBe(800);
    expect(retryAmplificationFactor(3, 3)).toBe(27);
    expect(validateChaosExperiment({ hasHypothesis: true, steadyStateMetricDefined: true, blastRadiusBounded: true, hasRollbackAbortCondition: false }).safeToRun).toBe(false);

    expect(evaluateCapacityHeadroom(80, 100, 70).needsScaling).toBe(true);
    expect(fanOutSlowProbabilityPct(1, 100)).toBeGreaterThan(60);

    expect(evaluateDrPlan({ backupIntervalMin: 15, rpoTargetMin: 60, testedRestoreMin: 30, rtoTargetMin: 60, restoreEverTested: false }).compliant).toBe(false);
    expect(evaluateDrPlan({ backupIntervalMin: 15, rpoTargetMin: 60, testedRestoreMin: 30, rtoTargetMin: 60, restoreEverTested: true }).compliant).toBe(true);

    expect(evaluateToilAndRotation(4, 24, 40).aboveHalfCap).toBe(true);
    expect(scorePrrReadiness({ slo: true, runbook: false }).launchApproved).toBe(false);
    expect(evaluateMultiRegionFailover(1, 3, true).hasQuorum).toBe(false);
    expect(evaluateMultiRegionFailover(2, 3, true).hasQuorum).toBe(true);
  });
});
