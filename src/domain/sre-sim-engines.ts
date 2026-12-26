/**
 * Pure deterministic simulation engines for Step 15 SRE, Observability,
 * Resilience, Capacity, Disaster Recovery, On-Call & Multi-Region labs.
 * All simulations operate on synthetic data in memory (zero live monitoring claims).
 */

/* -------------------------------------------------------------------------- */
/* 1. Availability & Downtime Calculator                                      */
/* -------------------------------------------------------------------------- */

export function calculateAvailabilityBudget(sloPct: number, windowDays = 30) {
  const clamped = Math.max(0, Math.min(100, sloPct));
  const errorFraction = (100 - clamped) / 100;
  const totalMinutes = windowDays * 24 * 60;
  const allowedMinutes = totalMinutes * errorFraction;
  return {
    sloPct: clamped,
    windowDays,
    errorFraction,
    allowedMinutes: Number(allowedMinutes.toFixed(2)),
    allowedSeconds: Number((allowedMinutes * 60).toFixed(1)),
  };
}

export function combineSerialAvailability(itemsPct: number[]): number {
  const product = itemsPct.reduce((acc, pct) => acc * (Math.max(0, Math.min(100, pct)) / 100), 1);
  return Number((product * 100).toFixed(4));
}

export function combineParallelAvailability(itemsPct: number[]): number {
  const allFail = itemsPct.reduce((acc, pct) => acc * (1 - Math.max(0, Math.min(100, pct)) / 100), 1);
  return Number(((1 - allFail) * 100).toFixed(4));
}

/* -------------------------------------------------------------------------- */
/* 2. SLI Measurement & 3-4. SLO/SLA Evaluator                                */
/* -------------------------------------------------------------------------- */

export function computeRequestSli(goodEvents: number, eligibleEvents: number) {
  if (eligibleEvents <= 0) return { sliPct: 100, badEvents: 0, valid: false };
  const safeGood = Math.max(0, Math.min(eligibleEvents, goodEvents));
  return {
    sliPct: Number(((safeGood / eligibleEvents) * 100).toFixed(4)),
    badEvents: eligibleEvents - safeGood,
    valid: true,
  };
}

export function evaluateSloVsSla(observedPct: number, internalSloPct: number, externalSlaPct: number) {
  return {
    sloMet: observedPct >= internalSloPct,
    slaMet: observedPct >= externalSlaPct,
    action:
      observedPct < externalSlaPct ? 'SLA BREACH: contractual penalty review + urgent recovery' :
      observedPct < internalSloPct ? 'SLO BREACH: pause risky launches, protect customer SLA' :
      'Healthy: continue planned delivery within error budget',
  };
}

/* -------------------------------------------------------------------------- */
/* 5-6. Error Budget & Consumption Simulator                                  */
/* -------------------------------------------------------------------------- */

export function evaluateErrorBudget(sloPct: number, eligibleEvents: number, badEvents: number) {
  const errorFraction = Math.max(0, (100 - sloPct) / 100);
  const allowedBad = eligibleEvents * errorFraction;
  const consumedPct = allowedBad > 0 ? (badEvents / allowedBad) * 100 : badEvents > 0 ? 100 : 0;
  const remainingPct = 100 - consumedPct;
  return {
    allowedBadEvents: Number(allowedBad.toFixed(1)),
    consumedPct: Number(consumedPct.toFixed(2)),
    remainingPct: Number(remainingPct.toFixed(2)),
    exhausted: consumedPct >= 100,
  };
}

/* -------------------------------------------------------------------------- */
/* 7. Multi-Window, Multi-Burn-Rate Alerting (Google SRE Workbook Ch. 5)      */
/* -------------------------------------------------------------------------- */

export interface BurnWindowInput {
  sloPct: number;
  errRate1h: number;
  errRate5m: number;
  errRate6h: number;
  errRate30m: number;
  errRate3d: number;
  errRate6hSlow: number;
}

export function evaluateBurnRateAlerts(input: BurnWindowInput) {
  const budget = Math.max(1e-9, (100 - input.sloPct) / 100);
  const burn = (rate: number) => rate / budget;
  const fastPage = burn(input.errRate1h) >= 14.4 && burn(input.errRate5m) >= 14.4;
  const mediumPage = burn(input.errRate6h) >= 6 && burn(input.errRate30m) >= 6;
  const slowTicket = burn(input.errRate3d) >= 1 && burn(input.errRate6hSlow) >= 1;
  return {
    severity: fastPage || mediumPage ? 'PAGE' : slowTicket ? 'TICKET' : 'OK',
    fastBurn1h: Number(burn(input.errRate1h).toFixed(2)),
    mediumBurn6h: Number(burn(input.errRate6h).toFixed(2)),
    slowBurn3d: Number(burn(input.errRate3d).toFixed(2)),
    triggeredRule: fastPage ? '14.4x (1h & 5m)' : mediumPage ? '6x (6h & 30m)' : slowTicket ? '1x (3d & 6h)' : 'none',
  };
}

/* -------------------------------------------------------------------------- */
/* 8-11. Metrics Cardinality & Telemetry Helpers                              */
/* -------------------------------------------------------------------------- */

export function estimateSeriesCardinality(labelCardinalities: number[]): { totalSeries: number; risk: 'Low' | 'Elevated' | 'Explosion' } {
  const totalSeries = labelCardinalities.reduce((acc, n) => acc * Math.max(1, Math.floor(n)), 1);
  const risk = totalSeries >= 1_000_000 ? 'Explosion' : totalSeries >= 50_000 ? 'Elevated' : 'Low';
  return { totalSeries, risk };
}

export function traceHasBrokenContext(spans: Array<{ traceId: string; spanId: string; parentId: string | null }>) {
  const ids = new Set(spans.map((s) => s.spanId));
  const traceIds = new Set(spans.map((s) => s.traceId));
  const orphanSpans = spans.filter((s) => s.parentId !== null && !ids.has(s.parentId)).map((s) => s.spanId);
  return { multipleTraces: traceIds.size > 1, orphanSpans, healthy: traceIds.size === 1 && orphanSpans.length === 0 };
}

/* -------------------------------------------------------------------------- */
/* 12. Alert Quality & Fatigue Scorer                                         */
/* -------------------------------------------------------------------------- */

export function scoreAlertHealth(totalAlertsPerWeek: number, actionableCount: number, wakeupsPerNight: number) {
  const precisionPct = totalAlertsPerWeek > 0 ? Number(((actionableCount / totalAlertsPerWeek) * 100).toFixed(1)) : 100;
  const fatigueRisk = wakeupsPerNight >= 3 || precisionPct < 50 ? 'High' : precisionPct < 80 ? 'Medium' : 'Low';
  return { precisionPct, noiseCount: Math.max(0, totalAlertsPerWeek - actionableCount), fatigueRisk };
}

/* -------------------------------------------------------------------------- */
/* 13-16. Incident Severity, Command & Postmortem Completeness                */
/* -------------------------------------------------------------------------- */

export function classifyIncidentSeverity(userImpactPct: number, dataLossRisk: boolean, workaroundExists: boolean): 'SEV-1' | 'SEV-2' | 'SEV-3' | 'SEV-4' {
  if (dataLossRisk || (userImpactPct >= 25 && !workaroundExists)) return 'SEV-1';
  if (userImpactPct >= 5) return 'SEV-2';
  if (userImpactPct >= 1) return 'SEV-3';
  return 'SEV-4';
}

export function validatePostmortem(pm: {
  hasUtcTimeline: boolean;
  hasImpactSummary: boolean;
  hasContributingFactors: boolean;
  blamesIndividual: boolean;
  hasOwnedActionItems: boolean;
}) {
  const issues: string[] = [];
  if (!pm.hasUtcTimeline) issues.push('Add UTC incident timeline.');
  if (!pm.hasImpactSummary) issues.push('Quantify customer and SLO/error-budget impact.');
  if (!pm.hasContributingFactors) issues.push('Document systemic contributing factors.');
  if (pm.blamesIndividual) issues.push('Remove individual blame; examine missing system guardrails.');
  if (!pm.hasOwnedActionItems) issues.push('Attach named owners and due dates to preventive actions.');
  return { ready: issues.length === 0, issues };
}

/* -------------------------------------------------------------------------- */
/* 17. Circuit Breaker State Machine                                          */
/* -------------------------------------------------------------------------- */

export type BreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export function stepCircuitBreaker(
  state: BreakerState,
  consecutiveFailures: number,
  event: 'success' | 'failure' | 'cooldown_elapsed',
  failureThreshold = 3,
): { nextState: BreakerState; failures: number } {
  if (event === 'cooldown_elapsed' && state === 'OPEN') {
    return { nextState: 'HALF_OPEN', failures: consecutiveFailures };
  }
  if (event === 'success') {
    return { nextState: 'CLOSED', failures: 0 };
  }
  // failure
  if (state === 'HALF_OPEN') {
    return { nextState: 'OPEN', failures: consecutiveFailures + 1 };
  }
  const f = consecutiveFailures + 1;
  return { nextState: f >= failureThreshold ? 'OPEN' : 'CLOSED', failures: f };
}

/* -------------------------------------------------------------------------- */
/* 18-19. Retry Backoff, Jitter & Cascading Amplification                     */
/* -------------------------------------------------------------------------- */

export function backoffRangeMs(attempt: number, baseMs = 100, capMs = 5000) {
  const exp = Math.min(capMs, baseMs * Math.pow(2, Math.max(0, attempt)));
  return { deterministicMs: exp, fullJitterMinMs: 0, fullJitterMaxMs: exp };
}

export function retryAmplificationFactor(attemptsPerLayer: number, layers: number): number {
  return Math.pow(Math.max(1, attemptsPerLayer), Math.max(1, layers));
}

/* -------------------------------------------------------------------------- */
/* 20. Chaos Experiment Safety Gate                                           */
/* -------------------------------------------------------------------------- */

export function validateChaosExperiment(exp: {
  hasHypothesis: boolean;
  steadyStateMetricDefined: boolean;
  blastRadiusBounded: boolean;
  hasRollbackAbortCondition: boolean;
}) {
  const missing: string[] = [];
  if (!exp.hasHypothesis) missing.push('Define falsifiable steady-state hypothesis.');
  if (!exp.steadyStateMetricDefined) missing.push('Define observable steady-state SLI.');
  if (!exp.blastRadiusBounded) missing.push('Bound blast radius (percentage/zone/staging).');
  if (!exp.hasRollbackAbortCondition) missing.push('Specify automatic stop/rollback condition.');
  return { safeToRun: missing.length === 0, missing };
}

/* -------------------------------------------------------------------------- */
/* 21. Capacity Headroom & 22. Latency Fan-Out                                */
/* -------------------------------------------------------------------------- */

export function evaluateCapacityHeadroom(currentLoad: number, maxCapacity: number, targetUtilizationPct = 70) {
  const safeLimit = maxCapacity * (targetUtilizationPct / 100);
  const utilizationPct = maxCapacity > 0 ? (currentLoad / maxCapacity) * 100 : 100;
  return {
    utilizationPct: Number(utilizationPct.toFixed(1)),
    safeLimit: Number(safeLimit.toFixed(1)),
    headroomUnits: Number((safeLimit - currentLoad).toFixed(1)),
    needsScaling: currentLoad > safeLimit,
  };
}

export function fanOutSlowProbabilityPct(singleSlowPct: number, fanOutCalls: number): number {
  const p = Math.max(0, Math.min(1, singleSlowPct / 100));
  return Number(((1 - Math.pow(1 - p, Math.max(1, fanOutCalls))) * 100).toFixed(2));
}

/* -------------------------------------------------------------------------- */
/* 24-25. RPO / RTO Disaster Recovery Evaluator                               */
/* -------------------------------------------------------------------------- */

export function evaluateDrPlan(params: {
  backupIntervalMin: number;
  rpoTargetMin: number;
  testedRestoreMin: number;
  rtoTargetMin: number;
  restoreEverTested: boolean;
}) {
  const issues: string[] = [];
  if (params.backupIntervalMin > params.rpoTargetMin) {
    issues.push(`Backup interval (${params.backupIntervalMin}m) exceeds RPO target (${params.rpoTargetMin}m).`);
  }
  if (!params.restoreEverTested) {
    issues.push('Untested backup is NOT proven recovery.');
  } else if (params.testedRestoreMin > params.rtoTargetMin) {
    issues.push(`Measured restore time (${params.testedRestoreMin}m) exceeds RTO target (${params.rtoTargetMin}m).`);
  }
  return { compliant: issues.length === 0, issues };
}

/* -------------------------------------------------------------------------- */
/* 26-27. On-Call Rotation & Toil Ratio                                       */
/* -------------------------------------------------------------------------- */

export function evaluateToilAndRotation(engineers: number, toilHoursPerWeek: number, totalHoursPerWeek: number) {
  const safeEng = Math.max(1, engineers);
  const weeksPerOnCallShift = safeEng;
  const toilPct = totalHoursPerWeek > 0 ? Number(((toilHoursPerWeek / totalHoursPerWeek) * 100).toFixed(1)) : 0;
  return {
    weeksPerOnCallShift,
    sustainableRotation: safeEng >= 6,
    toilPct,
    aboveHalfCap: toilPct > 50,
    note: 'Google SRE guidance targets <= 50% toil and sustainable rotations (typically >= 6-8 engineers) to prevent burnout.',
  };
}

/* -------------------------------------------------------------------------- */
/* 28. Production Readiness Review (PRR)                                      */
/* -------------------------------------------------------------------------- */

export function scorePrrReadiness(checks: Record<string, boolean>) {
  const vals = Object.values(checks);
  const passed = vals.filter(Boolean).length;
  const pct = vals.length ? Math.round((passed / vals.length) * 100) : 0;
  return { passed, total: vals.length, pct, launchApproved: passed === vals.length };
}

/* -------------------------------------------------------------------------- */
/* 29-30. DB Failover & Multi-Region Quorum                                   */
/* -------------------------------------------------------------------------- */

export function evaluateMultiRegionFailover(healthyRegions: number, totalRegions: number, activeActive: boolean) {
  const quorum = Math.floor(totalRegions / 2) + 1;
  const hasQuorum = healthyRegions >= quorum;
  return {
    healthyRegions,
    quorum,
    hasQuorum,
    mode: activeActive ? 'Active-Active' : 'Active-Passive',
    status: !hasQuorum ? 'BLOCKED: No write quorum (prevents split-brain)' : 'Operational with automated regional routing',
  };
}
