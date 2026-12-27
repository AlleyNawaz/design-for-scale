import {
  calculateAvailabilityBudget,
  computeRequestSli,
  evaluateBurnRateAlerts,
  evaluateErrorBudget,
  evaluateSloVsSla,
} from '../sre-sim-engines';
import {
  HISTOGRAM_BUCKETS,
  SYNTHETIC_LABEL,
  buildCounters,
  buildLogs,
  buildMetricSamples,
  buildTrace,
  type LogRecord,
  type MetricName,
  type MetricSample,
  type OpsScenarioId,
  type SpanRecord,
} from './dataset';

export type Aggregation = 'avg' | 'max' | 'p95' | 'sum';

export function metricValue(sample: MetricSample, metric: MetricName): number {
  switch (metric) {
    case 'request_rate':
      return sample.requestRate;
    case 'error_rate':
      return sample.errorRate;
    case 'cpu':
      return sample.cpu;
    case 'memory':
      return sample.memory;
    case 'db_connections':
      return sample.dbConnections;
    case 'queue_depth':
      return sample.queueDepth;
    case 'latency_p95':
      return sample.latencyP95;
    case 'cache_hit':
      return sample.cacheHit;
    case 'disk':
      return sample.disk;
    case 'network_mbps':
      return sample.networkMbps;
  }
}

export function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[rank];
}

export function queryMetrics(input: {
  scenario: OpsScenarioId;
  service?: string;
  metric: MetricName;
  fromMinute?: number;
  toMinute?: number;
  aggregation?: Aggregation;
}) {
  const from = input.fromMinute ?? 0;
  const to = input.toMinute ?? 55;
  const rows = buildMetricSamples(input.scenario).filter(
    (sample) =>
      sample.minute >= from &&
      sample.minute <= to &&
      (!input.service || sample.service === input.service),
  );
  const values = rows.map((sample) => metricValue(sample, input.metric));
  const aggregation = input.aggregation ?? 'avg';
  const aggregated =
    aggregation === 'max'
      ? Math.max(...values, 0)
      : aggregation === 'sum'
        ? values.reduce((sum, value) => sum + value, 0)
        : aggregation === 'p95'
          ? percentile(values, 95)
          : values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);
  return {
    label: SYNTHETIC_LABEL,
    rows,
    aggregated: Number(aggregated.toFixed(2)),
    note:
      aggregation === 'p95'
        ? 'This p95 is computed from the selected sample set. Averaging per-interval percentiles is not the same as a histogram quantile over raw events.'
        : 'Aggregation uses the selected synthetic samples only.',
  };
}

export function filterLogs(input: {
  scenario: OpsScenarioId;
  query?: string;
  service?: string;
  level?: LogRecord['level'] | 'all';
  fromMinute?: number;
  toMinute?: number;
  requestId?: string;
  traceId?: string;
}): LogRecord[] {
  const query = input.query?.trim().toLowerCase() ?? '';
  return buildLogs(input.scenario).filter((log) => {
    if (input.service && log.service !== input.service) return false;
    if (input.level && input.level !== 'all' && log.level !== input.level) return false;
    if (input.fromMinute !== undefined && log.minute < input.fromMinute) return false;
    if (input.toMinute !== undefined && log.minute > input.toMinute) return false;
    if (input.requestId && log.requestId !== input.requestId) return false;
    if (input.traceId && log.traceId !== input.traceId) return false;
    if (query && !`${log.message} ${log.service} ${log.requestId} ${log.traceId}`.toLowerCase().includes(query)) {
      return false;
    }
    return true;
  });
}

export function analyzeTrace(spans: SpanRecord[]) {
  const byId = new Map(spans.map((span) => [span.spanId, span]));
  const children = new Map<string, SpanRecord[]>();
  for (const span of spans) {
    if (!span.parentId) continue;
    const list = children.get(span.parentId) ?? [];
    list.push(span);
    children.set(span.parentId, list);
  }
  const roots = spans.filter((span) => !span.parentId || !byId.has(span.parentId));
  const slowest = [...spans].sort((a, b) => b.durationMs - a.durationMs)[0];
  const errors = spans.filter((span) => span.status === 'error');
  const criticalPath: SpanRecord[] = [];
  let current = roots[0];
  while (current) {
    criticalPath.push(current);
    const next = (children.get(current.spanId) ?? []).sort((a, b) => b.durationMs - a.durationMs)[0];
    current = next;
  }
  return {
    roots,
    slowest,
    errors,
    criticalPath,
    totalMs: roots[0]?.durationMs ?? 0,
    assumptions: [
      'Span durations are synthetic.',
      'The critical path follows the slowest child at each hop.',
      'This is not a Jaeger or Tempo trace.',
    ],
  };
}

export function loadTrace(scenario: OpsScenarioId, minute = 35) {
  return analyzeTrace(buildTrace(scenario, minute));
}

export function calculateSloWindow(input: {
  sloPct: number;
  windowDays: number;
  eligible: number;
  bad: number;
  slaPct: number;
  sliKind?: string;
}) {
  const sloPct = Math.max(0, Math.min(100, input.sloPct));
  const windowDays = Math.max(1, input.windowDays);
  const eligible = Math.max(0, input.eligible);
  const bad = Math.max(0, Math.min(eligible, input.bad));
  const budget = calculateAvailabilityBudget(sloPct, windowDays);
  const sli = computeRequestSli(Math.max(0, eligible - bad), eligible);
  const errorBudget = evaluateErrorBudget(sloPct, eligible, bad);
  const agreement = evaluateSloVsSla(sli.sliPct, sloPct, input.slaPct);
  const burnRate =
    eligible > 0 && sloPct < 100
      ? Number(((bad / eligible) / ((100 - sloPct) / 100)).toFixed(2))
      : 0;
  return {
    budget,
    sli,
    errorBudget,
    agreement,
    burnRate,
    sliKind: input.sliKind ?? 'availability',
    assumptions: [
      'Allowed downtime uses a fixed window and assumes uniform impact.',
      'An SLO is a reliability target for a defined SLI, not a promise of uninterrupted uptime.',
      'Eligible requests and failure conditions must be defined before the percentage means anything.',
      'These figures are teaching calculations, not a production guarantee.',
    ],
  };
}

export function calculateReliabilityTimes(input: {
  detectMinutes: number;
  acknowledgeMinutes: number;
  recoverMinutes: number;
  failures: number;
  windowHours: number;
}) {
  const detect = Math.max(0, input.detectMinutes);
  const acknowledge = Math.max(detect, input.acknowledgeMinutes);
  const recover = Math.max(acknowledge, input.recoverMinutes);
  const failures = Math.max(0, input.failures);
  const windowHours = Math.max(0, input.windowHours);
  return {
    mttdMinutes: detect,
    mttaMinutes: Number((acknowledge - detect).toFixed(2)),
    mttrMinutes: Number((recover - acknowledge).toFixed(2)),
    mtbfHours: failures > 0 ? Number((windowHours / failures).toFixed(2)) : null,
    assumptions: [
      'MTTD is time from failure start to detection.',
      'MTTA is time from detection to acknowledgement.',
      'MTTR here is time from acknowledgement to recovery. Some teams measure MTTR from detection or from start.',
      'MTBF is window length divided by failure count. It is not a promise that the next failure waits that long.',
    ],
  };
}

export function exclusiveSpanMs(span: SpanRecord, spans: SpanRecord[]) {
  const childMax = spans
    .filter((item) => item.parentId === span.spanId)
    .reduce((max, item) => Math.max(max, item.durationMs), 0);
  return Math.max(0, span.durationMs - childMax);
}

export function dashboardSnapshot(scenario: OpsScenarioId, fromMinute = 30) {
  const gateway = {
    requestRate: queryMetrics({ scenario, service: 'gateway', metric: 'request_rate', fromMinute, aggregation: 'avg' }).aggregated,
    errorRate: queryMetrics({ scenario, service: 'gateway', metric: 'error_rate', fromMinute, aggregation: 'avg' }).aggregated,
    latencyP95: queryMetrics({ scenario, service: 'gateway', metric: 'latency_p95', fromMinute, aggregation: 'avg' }).aggregated,
    cpu: queryMetrics({ scenario, service: 'gateway', metric: 'cpu', fromMinute, aggregation: 'avg' }).aggregated,
    memory: queryMetrics({ scenario, service: 'gateway', metric: 'memory', fromMinute, aggregation: 'avg' }).aggregated,
  };
  const database = {
    connections: queryMetrics({ scenario, service: 'database', metric: 'db_connections', fromMinute, aggregation: 'avg' }).aggregated,
    latencyP95: queryMetrics({ scenario, service: 'database', metric: 'latency_p95', fromMinute, aggregation: 'avg' }).aggregated,
  };
  const queue = {
    depth: queryMetrics({ scenario, service: 'queue', metric: 'queue_depth', fromMinute, aggregation: 'avg' }).aggregated,
  };
  const cache = {
    hit: queryMetrics({ scenario, service: 'cache', metric: 'cache_hit', fromMinute, aggregation: 'avg' }).aggregated,
  };
  const health = serviceHealth(scenario);
  const failing = health.filter((item) => item.status !== 'healthy');
  return {
    label: SYNTHETIC_LABEL,
    gateway,
    database,
    queue,
    cache,
    health,
    activeIncident: scenario === 'baseline' ? null : scenario,
    overall: failing.some((item) => item.status === 'failing') ? 'failing' : failing.length > 0 ? 'degraded' : 'healthy',
  };
}

export function mapNodeKindToOpsService(kind: string): string | null {
  if (kind === 'api_gateway' || kind === 'load_balancer' || kind === 'cdn') return 'gateway';
  if (kind === 'service') return 'orders';
  if (kind === 'cache') return 'cache';
  if (kind === 'database' || kind === 'replica') return 'database';
  if (kind === 'queue') return 'queue';
  if (kind === 'worker') return 'workers';
  if (kind === 'client') return 'gateway';
  return null;
}

export function estimateRequiredWorkers(rps: number, processingMs: number, headroomPct: number) {
  const safeRps = Math.max(0, rps);
  const safeMs = Math.max(1, processingMs);
  const headroom = Math.max(0, headroomPct) / 100;
  const perWorker = 1000 / safeMs;
  const needed = safeRps / perWorker;
  return {
    perWorkerRps: Number(perWorker.toFixed(2)),
    workersWithoutHeadroom: Number(needed.toFixed(2)),
    workersWithHeadroom: Number((needed * (1 + headroom)).toFixed(2)),
    assumptions: [
      'This estimate assumes even work and no queueing delay.',
      'Peak traffic, retries, and dependency limits can require more workers than the average formula.',
    ],
  };
}

export function evaluateMultiWindowBurn(input: {
  sloPct: number;
  errRate1h: number;
  errRate5m: number;
  errRate6h: number;
  errRate30m: number;
  errRate3d: number;
  errRate6hSlow: number;
}) {
  return evaluateBurnRateAlerts(input);
}

export interface AlertRule {
  id: string;
  name: string;
  metric: MetricName;
  service: string;
  operator: 'gt' | 'lt';
  threshold: number;
  symptom: boolean;
}

export function evaluateAlertRule(rule: AlertRule, scenario: OpsScenarioId, fromMinute = 30) {
  const result = queryMetrics({
    scenario,
    service: rule.service,
    metric: rule.metric,
    fromMinute,
    aggregation: 'avg',
  });
  const firing = rule.operator === 'gt' ? result.aggregated > rule.threshold : result.aggregated < rule.threshold;
  return {
    firing,
    value: result.aggregated,
    advice: rule.symptom
      ? 'This rule watches a user-facing symptom.'
      : 'Cause metrics such as CPU can explain a page. They are usually a poor sole paging signal.',
    label: SYNTHETIC_LABEL,
  };
}

export function serviceHealth(scenario: OpsScenarioId) {
  return ['gateway', 'auth', 'orders', 'inventory', 'database', 'cache', 'queue', 'workers'].map((service) => {
    const error = queryMetrics({ scenario, service, metric: 'error_rate', fromMinute: 30, aggregation: 'avg' }).aggregated;
    const latency = queryMetrics({ scenario, service, metric: 'latency_p95', fromMinute: 30, aggregation: 'avg' }).aggregated;
    const cpu = queryMetrics({ scenario, service, metric: 'cpu', fromMinute: 30, aggregation: 'avg' }).aggregated;
    const status = error >= 5 || latency >= 250 ? 'failing' : error >= 2 || latency >= 150 || cpu >= 80 ? 'degraded' : 'healthy';
    return { service, error, latency, cpu, status };
  });
}

function counterRate(scenario: OpsScenarioId, status: 'all' | '5xx', windowMin: number) {
  const series = buildCounters(scenario).find((item) => item.labels.status === status);
  if (!series || series.points.length < 2) return 0;
  const last = series.points[series.points.length - 1];
  const earlier = [...series.points].reverse().find((point) => last.minute - point.minute >= windowMin) ?? series.points[0];
  const minutes = Math.max(1, last.minute - earlier.minute);
  return (last.value - earlier.value) / (minutes * 60);
}

export function evaluateEducationalQuery(query: string, scenario: OpsScenarioId) {
  const normalized = query.replace(/\s+/g, ' ').trim();
  if (!normalized) return { ok: false as const, error: 'Enter a query.' };
  if (/prometheus is connected|live grafana/i.test(normalized)) {
    return { ok: false as const, error: 'This evaluator does not talk to Prometheus or Grafana.' };
  }
  if (normalized === 'rate(http_requests_total[5m])') {
    return {
      ok: true as const,
      value: Number(counterRate(scenario, 'all', 5).toFixed(3)),
      explanation: 'rate() estimates per-second increase of a counter over the window. This evaluator uses the synthetic gateway counter.',
      subset: true,
    };
  }
  if (
    normalized ===
    'sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))'
  ) {
    const errors = counterRate(scenario, '5xx', 5);
    const total = counterRate(scenario, 'all', 5);
    return {
      ok: true as const,
      value: Number((total === 0 ? 0 : errors / total).toFixed(4)),
      explanation: 'The numerator is the 5xx rate. The denominator is the total request rate. The result is an error ratio, not a raw error count.',
      subset: true,
    };
  }
  if (normalized.startsWith('{service="') && normalized.endsWith('"}')) {
    const service = normalized.slice(10, -2);
    return {
      ok: true as const,
      value: filterLogs({ scenario, service }).length,
      explanation: 'This LogQL-style selector returns the count of synthetic logs for one service. It is not Loki.',
      subset: true,
    };
  }
  if (normalized.startsWith('trace_id=')) {
    const traceId = normalized.slice(9);
    const spans = buildTrace(scenario).filter((span) => span.traceId === traceId);
    return {
      ok: true as const,
      value: spans.length,
      explanation: 'This TraceQL-style lookup returns the span count for one synthetic trace id. It is not Tempo or Jaeger.',
      subset: true,
    };
  }
  if (normalized === '{service="workers"} |= "poison"') {
    return {
      ok: true as const,
      value: filterLogs({ scenario, service: 'workers', query: 'poison' }).length,
      explanation: 'This LogQL-style filter counts synthetic worker logs that contain poison. It is not Loki.',
      subset: true,
    };
  }
  if (normalized === 'histogram_quantile(0.95, http_request_duration_seconds_bucket)') {
    const target = 0.95 * HISTOGRAM_BUCKETS[HISTOGRAM_BUCKETS.length - 1].count;
    const bucket = HISTOGRAM_BUCKETS.find((item) => item.count >= target) ?? HISTOGRAM_BUCKETS[HISTOGRAM_BUCKETS.length - 1];
    return {
      ok: true as const,
      value: bucket.le,
      explanation: 'Histogram quantiles interpolate inside buckets. This teaching estimate returns the first bucket whose cumulative count reaches the requested rank. Bucket edges limit precision.',
      subset: true,
    };
  }
  return {
    ok: false as const,
    error: 'Unsupported query. The educational evaluator accepts only the documented subset.',
  };
}

export function scoreCommunication(text: string, kind: 'initial' | 'progress' | 'customer' | 'resolution' | 'handover' = 'initial') {
  const value = text.trim();
  const issues: string[] = [];
  if (value.length < 40) issues.push('Write a complete update with impact, current action, and the next checkpoint.');
  if (!/impact|users|checkout|error|customer/i.test(value)) issues.push('Name the user impact.');
  if (kind !== 'customer' && !/investigat|mitigat|rollback|fail over|checking|monitor|handover|owner/i.test(value)) {
    issues.push('State the current action or owner.');
  }
  if (!/next|update|minutes|utc|resolved|recovered/i.test(value)) issues.push('Give the next update time or resolution state.');
  if (/fully recovered|all customers fine|resolved for everyone/i.test(value) && !/verif/i.test(value)) {
    issues.push('Do not claim recovery without verification.');
  }
  if (kind === 'customer' && /root cause is definitely|we know exactly/i.test(value) && !/investigat/i.test(value)) {
    issues.push('Do not invent a confirmed cause for customers before the evidence supports it.');
  }
  if (kind === 'resolution' && !/verif/i.test(value)) {
    issues.push('A resolution note should say how recovery was verified.');
  }
  if (kind === 'handover' && !/owner|next|open/i.test(value)) {
    issues.push('A handover needs the current owner and open work.');
  }
  return { ok: issues.length === 0, issues, kind };
}

export function scoreOnCallOrder(order: string[]) {
  const expected = ['page-checkout', 'page-db', 'ticket-disk', 'noise-cpu'];
  const correct = order.length === expected.length && order.every((id, index) => id === expected[index]);
  return {
    correct,
    explanation:
      'Prioritize user-facing checkout failure and database saturation first. Disk growth is urgent but not yet user-visible. A lone CPU spike without SLO impact should not outrank customer errors.',
  };
}
