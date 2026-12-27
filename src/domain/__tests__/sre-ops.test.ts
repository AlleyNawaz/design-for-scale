import { describe, expect, it } from 'vitest';
import { calculateAvailabilityBudget } from '../sre-sim-engines';
import {
  INCIDENT_SCENARIOS,
  SYNTHETIC_LABEL,
  buildLogs,
  buildMetricSamples,
  buildTrace,
  calculateReliabilityTimes,
  calculateSloWindow,
  compareDeployments,
  dashboardSnapshot,
  estimateRequiredWorkers,
  evaluateAlertRule,
  evaluateEducationalQuery,
  exclusiveSpanMs,
  filterLogs,
  investigationComplete,
  loadSreOpsProgress,
  loadTrace,
  mapNodeKindToOpsService,
  masteryFromEvidence,
  percentile,
  queryMetrics,
  saveSreOpsProgress,
  scoreCommunication,
  scoreIncidentAction,
  scoreIncidentFinding,
  scoreOnCallOrder,
  serviceHealth,
  validateRunbook,
} from '../sre-ops';

describe('Step 39 SRE operations engines', () => {
  it('keeps synthetic metric samples deterministic', () => {
    expect(buildMetricSamples('latency')).toEqual(buildMetricSamples('latency'));
    expect(SYNTHETIC_LABEL).toMatch(/synthetic/i);
    const gateway = queryMetrics({ scenario: 'latency', service: 'gateway', metric: 'latency_p95', fromMinute: 30, aggregation: 'avg' });
    const baseline = queryMetrics({ scenario: 'baseline', service: 'gateway', metric: 'latency_p95', fromMinute: 30, aggregation: 'avg' });
    expect(gateway.aggregated).toBeGreaterThan(baseline.aggregated);
  });

  it('computes percentiles, log filters, and trace relationships', () => {
    expect(percentile([10, 20, 30, 40], 50)).toBe(20);
    const errors = filterLogs({ scenario: 'db-pool', query: 'pool', service: 'orders' });
    expect(errors.some((log) => /pool exhausted/i.test(log.message))).toBe(true);
    const redacted = filterLogs({ scenario: 'latency', query: 'redacted' });
    expect(redacted.every((log) => log.redacted)).toBe(true);
    expect(buildLogs('latency').some((log) => /password|bearer /i.test(log.message))).toBe(false);

    const spans = buildTrace('latency', 35);
    const analysis = loadTrace('latency', 35);
    expect(analysis.roots[0]?.spanId).toBe('span-browser');
    expect(spans.find((span) => span.spanId === 'span-inventory')?.parentId).toBe('span-orders');
    expect(analysis.criticalPath.map((span) => span.service)).toContain('inventory');
    expect(exclusiveSpanMs(spans.find((span) => span.spanId === 'span-inventory')!, spans)).toBeGreaterThan(0);
    expect(loadTrace('dependency', 35).errors.some((span) => span.service === 'auth')).toBe(true);
  });

  it('calculates SLO windows, error budgets, and burn rates', () => {
    expect(calculateAvailabilityBudget(99.9, 30).allowedMinutes).toBe(43.2);
    const slo = calculateSloWindow({ sloPct: 99.9, windowDays: 30, eligible: 100000, bad: 50, slaPct: 99.5 });
    expect(slo.sli.sliPct).toBe(99.95);
    expect(slo.errorBudget.remainingPct).toBeGreaterThan(0);
    expect(slo.burnRate).toBe(0.5);
    expect(slo.assumptions.join(' ')).toMatch(/not a production guarantee/i);
  });

  it('evaluates alerts, health, queries, incidents, and runbooks', () => {
    const firing = evaluateAlertRule(
      { id: 'err', name: 'Error rate', metric: 'error_rate', service: 'gateway', operator: 'gt', threshold: 2, symptom: true },
      'deploy',
    );
    expect(firing.firing).toBe(true);
    expect(serviceHealth('dependency').some((item) => item.service === 'auth' && item.status !== 'healthy')).toBe(true);
    expect(dashboardSnapshot('baseline').overall).toBe('healthy');
    expect(evaluateEducationalQuery('rate(http_requests_total[5m])', 'baseline').ok).toBe(true);
    expect(evaluateEducationalQuery('sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))', 'deploy').ok).toBe(true);
    expect(evaluateEducationalQuery('{service="orders"}', 'deploy').ok).toBe(true);
    expect(evaluateEducationalQuery('trace_id=trc-latency-35', 'latency').ok).toBe(true);
    expect(evaluateEducationalQuery('histogram_quantile(0.95, http_request_duration_seconds_bucket)', 'baseline').ok).toBe(true);
    expect(evaluateEducationalQuery('select * from production', 'baseline').ok).toBe(false);

    const latency = INCIDENT_SCENARIOS.find((item) => item.id === 'latency')!;
    expect(investigationComplete({}, latency)).toBe(false);
    expect(scoreIncidentFinding(latency, 'metrics', 'inventory').correct).toBe(true);
    expect(
      investigationComplete(
        { metrics: 'inventory', traces: 'inventory-span', logs: 'slow-success' },
        latency,
      ),
    ).toBe(true);
    expect(scoreIncidentAction('latency', 'scale-inventory').correct).toBe(true);
    expect(scoreIncidentAction('latency', 'restart-gateway').correct).toBe(false);
    expect(validateRunbook({ purpose: 'Restore latency', symptoms: 'p95 is high', impact: 'Checkout waits', mitigation: 'Scale inventory', verification: 'Verify p95' }).ok).toBe(true);
  });

  it('scores communication, on-call order, capacity, deployments, and local persistence', () => {
    expect(scoreCommunication('Checkout errors are impacting users. We are investigating the inventory dependency. Next update in 15 minutes UTC.').ok).toBe(true);
    expect(scoreCommunication('All customers fine and fully recovered.').ok).toBe(false);
    expect(scoreOnCallOrder(['page-checkout', 'page-db', 'ticket-disk', 'noise-cpu']).correct).toBe(true);
    expect(calculateReliabilityTimes({ detectMinutes: 4, acknowledgeMinutes: 7, recoverMinutes: 28, failures: 3, windowHours: 72 }).mttaMinutes).toBe(3);
    expect(estimateRequiredWorkers(400, 25, 30).workersWithHeadroom).toBeGreaterThan(10);
    expect(compareDeployments(0.4, 6.8, 80, 150).regression).toBe(true);
    expect(mapNodeKindToOpsService('api_gateway')).toBe('gateway');
    expect(masteryFromEvidence({ completedIncidentIds: [], completedQueryIds: [], communicationPassed: false, runbookCount: 0, postmortemCount: 0 }).mastered).toBe(false);

    localStorage.clear();
    saveSreOpsProgress({
      ...loadSreOpsProgress(),
      completedIncidentIds: ['latency'],
    });
    expect(loadSreOpsProgress().completedIncidentIds).toEqual(['latency']);
  });
});
