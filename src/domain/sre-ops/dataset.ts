/**
 * Deterministic synthetic telemetry for the Step 39 SRE learning area.
 * These samples are educational fixtures. They are not production measurements.
 */

export type OpsScenarioId =
  | 'baseline'
  | 'latency'
  | 'db-pool'
  | 'queue'
  | 'deploy'
  | 'dependency';

export type MetricName =
  | 'request_rate'
  | 'error_rate'
  | 'cpu'
  | 'memory'
  | 'db_connections'
  | 'queue_depth'
  | 'latency_p95'
  | 'cache_hit'
  | 'disk'
  | 'network_mbps';

export interface MetricSample {
  t: number;
  minute: number;
  service: string;
  requestRate: number;
  errorRate: number;
  cpu: number;
  memory: number;
  dbConnections: number;
  queueDepth: number;
  latencyP50: number;
  latencyP95: number;
  latencyP99: number;
  cacheHit: number;
  disk: number;
  networkMbps: number;
  version: string;
}

export interface LogRecord {
  id: string;
  ts: string;
  minute: number;
  service: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  requestId: string;
  traceId: string;
  redacted: boolean;
}

export interface SpanRecord {
  traceId: string;
  spanId: string;
  parentId: string | null;
  service: string;
  name: string;
  startMs: number;
  durationMs: number;
  status: 'ok' | 'error';
}

export interface CounterSeries {
  metric: string;
  labels: Record<string, string>;
  points: Array<{ minute: number; value: number }>;
}

export const OPS_SERVICES = [
  'gateway',
  'auth',
  'orders',
  'inventory',
  'database',
  'cache',
  'queue',
  'workers',
] as const;

export const SYNTHETIC_LABEL =
  'Synthetic educational telemetry. This is not a live production monitor.';

function hash(input: string): number {
  let value = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    value ^= input.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function unit(seed: string): number {
  return (hash(seed) % 1000) / 1000;
}

function scenarioBoost(scenario: OpsScenarioId, service: string, minute: number): {
  error: number;
  latency: number;
  cpu: number;
  memory: number;
  db: number;
  queue: number;
  cache: number;
  disk: number;
} {
  const late = minute >= 30;
  if (!late || scenario === 'baseline') {
    return { error: 0, latency: 0, cpu: 0, memory: 0, db: 0, queue: 0, cache: 0, disk: 0 };
  }
  if (scenario === 'latency' && (service === 'inventory' || service === 'orders' || service === 'gateway')) {
    return { error: 0.4, latency: service === 'inventory' ? 420 : 180, cpu: 8, memory: 2, db: 4, queue: 0, cache: -6, disk: 0 };
  }
  if (scenario === 'db-pool' && (service === 'orders' || service === 'database' || service === 'gateway')) {
    return { error: service === 'database' ? 8 : 4.5, latency: 90, cpu: 6, memory: 3, db: service === 'database' ? 48 : 12, queue: 0, cache: 0, disk: 2 };
  }
  if (scenario === 'queue' && (service === 'queue' || service === 'workers')) {
    return { error: 1.2, latency: 40, cpu: service === 'workers' ? 18 : 4, memory: 6, db: 2, queue: 80 + (minute - 30) * 6, cache: 0, disk: 1 };
  }
  if (scenario === 'deploy' && (service === 'orders' || service === 'gateway')) {
    return { error: 6.5, latency: 70, cpu: 10, memory: 4, db: 3, queue: 4, cache: -2, disk: 0 };
  }
  if (scenario === 'dependency' && (service === 'auth' || service === 'gateway' || service === 'orders')) {
    return { error: service === 'auth' ? 18 : 7, latency: 110, cpu: 5, memory: 2, db: 1, queue: 0, cache: 0, disk: 0 };
  }
  return { error: 0.2, latency: 8, cpu: 1, memory: 1, db: 1, queue: 1, cache: 0, disk: 0 };
}

export function buildMetricSamples(scenario: OpsScenarioId): MetricSample[] {
  const samples: MetricSample[] = [];
  for (let minute = 0; minute < 60; minute += 5) {
    for (const service of OPS_SERVICES) {
      const noise = unit(`${scenario}:${service}:${minute}`);
      const boost = scenarioBoost(scenario, service, minute);
      const version = scenario === 'deploy' && minute >= 30 ? '2.4.1' : '2.4.0';
      samples.push({
        t: minute,
        minute,
        service,
        requestRate: Number((80 + noise * 20 + (service === 'gateway' ? 40 : 0)).toFixed(2)),
        errorRate: Number((0.2 + noise * 0.3 + boost.error).toFixed(2)),
        cpu: Number((32 + noise * 10 + boost.cpu).toFixed(1)),
        memory: Number((48 + noise * 8 + boost.memory).toFixed(1)),
        dbConnections: Number((18 + noise * 6 + boost.db).toFixed(1)),
        queueDepth: Number((6 + noise * 4 + boost.queue).toFixed(1)),
        latencyP50: Number((28 + noise * 6 + boost.latency * 0.35).toFixed(1)),
        latencyP95: Number((70 + noise * 12 + boost.latency).toFixed(1)),
        latencyP99: Number((110 + noise * 16 + boost.latency * 1.25).toFixed(1)),
        cacheHit: Number(Math.max(40, 92 - noise * 3 + boost.cache).toFixed(1)),
        disk: Number((41 + noise * 5 + boost.disk + (scenario === 'db-pool' && minute >= 40 ? 20 : 0)).toFixed(1)),
        networkMbps: Number((120 + noise * 30).toFixed(1)),
        version,
      });
    }
  }
  return samples;
}

export function buildLogs(scenario: OpsScenarioId): LogRecord[] {
  const logs: LogRecord[] = [];
  const samples = buildMetricSamples(scenario);
  samples.forEach((sample, index) => {
    const requestId = `req-${scenario}-${sample.service}-${sample.minute}`;
    const traceId = `trc-${scenario}-${sample.minute}-${sample.service === 'gateway' ? 'g' : 's'}`;
    const failed = sample.errorRate >= 3;
    logs.push({
      id: `log-${index}-a`,
      ts: `2026-12-27T10:${String(sample.minute).padStart(2, '0')}:00Z`,
      minute: sample.minute,
      service: sample.service,
      level: failed ? 'error' : sample.latencyP95 > 200 ? 'warn' : 'info',
      message: failed
        ? `${sample.service} request failed after dependency timeout`
        : `${sample.service} handled request in ${sample.latencyP95} ms`,
      requestId,
      traceId: sample.service === 'gateway' || sample.minute % 10 === 0 ? `trc-${scenario}-${sample.minute}` : traceId,
      redacted: false,
    });
  });
  logs.push({
    id: 'log-secret-example',
    ts: '2026-12-27T10:32:00Z',
    minute: 32,
    service: 'gateway',
    level: 'warn',
    message: 'authorization header redacted before export',
    requestId: 'req-redacted',
    traceId: `trc-${scenario}-30`,
    redacted: true,
  });
  if (scenario === 'db-pool') {
    logs.push({
      id: 'log-pool',
      ts: '2026-12-27T10:35:00Z',
      minute: 35,
      service: 'orders',
      level: 'error',
      message: 'database connection pool exhausted; checkout waiting',
      requestId: 'req-db-pool-orders-35',
      traceId: 'trc-db-pool-35',
      redacted: false,
    });
  }
  if (scenario === 'queue') {
    logs.push({
      id: 'log-queue',
      ts: '2026-12-27T10:40:00Z',
      minute: 40,
      service: 'workers',
      level: 'error',
      message: 'consumer lag rising; retrying poison job without backoff',
      requestId: 'req-queue-workers-40',
      traceId: 'trc-queue-40',
      redacted: false,
    });
  }
  if (scenario === 'deploy') {
    logs.push({
      id: 'log-deploy',
      ts: '2026-12-27T10:31:00Z',
      minute: 31,
      service: 'orders',
      level: 'error',
      message: 'orders 2.4.1 returned 500 on /checkout after config parse',
      requestId: 'req-deploy-orders-30',
      traceId: 'trc-deploy-30',
      redacted: false,
    });
  }
  return logs;
}

export function buildTrace(scenario: OpsScenarioId, minute = 35): SpanRecord[] {
  const traceId = `trc-${scenario}-${minute}`;
  const inventorySlow = scenario === 'latency' ? 480 : 42;
  const authError = scenario === 'dependency';
  const dbError = scenario === 'db-pool';
  const orderError = scenario === 'deploy';
  return [
    { traceId, spanId: 'span-browser', parentId: null, service: 'browser', name: 'GET /checkout', startMs: 0, durationMs: 40 + inventorySlow + (authError ? 80 : 20), status: authError || dbError || orderError ? 'error' : 'ok' },
    { traceId, spanId: 'span-gateway', parentId: 'span-browser', service: 'gateway', name: 'route checkout', startMs: 4, durationMs: 30 + inventorySlow + (authError ? 70 : 16), status: authError || dbError || orderError ? 'error' : 'ok' },
    { traceId, spanId: 'span-auth', parentId: 'span-gateway', service: 'auth', name: 'validate session', startMs: 8, durationMs: authError ? 90 : 12, status: authError ? 'error' : 'ok' },
    { traceId, spanId: 'span-orders', parentId: 'span-gateway', service: 'orders', name: 'create order', startMs: 22, durationMs: 18 + inventorySlow, status: dbError || orderError ? 'error' : 'ok' },
    { traceId, spanId: 'span-inventory', parentId: 'span-orders', service: 'inventory', name: 'reserve stock', startMs: 28, durationMs: inventorySlow, status: 'ok' },
    { traceId, spanId: 'span-db', parentId: 'span-inventory', service: 'database', name: 'UPDATE stock', startMs: 32, durationMs: dbError ? 8 : 14, status: dbError ? 'error' : 'ok' },
  ];
}

export function buildCounters(scenario: OpsScenarioId): CounterSeries[] {
  const samples = buildMetricSamples(scenario).filter((sample) => sample.service === 'gateway');
  let total = 10_000;
  let errors = 20;
  const totalPoints: CounterSeries['points'] = [];
  const errorPoints: CounterSeries['points'] = [];
  for (const sample of samples) {
    total += Math.round(sample.requestRate * 300);
    errors += Math.round(sample.requestRate * 300 * (sample.errorRate / 100));
    totalPoints.push({ minute: sample.minute, value: total });
    errorPoints.push({ minute: sample.minute, value: errors });
  }
  return [
    { metric: 'http_requests_total', labels: { service: 'gateway', status: 'all' }, points: totalPoints },
    { metric: 'http_requests_total', labels: { service: 'gateway', status: '5xx' }, points: errorPoints },
  ];
}

export const HISTOGRAM_BUCKETS = [
  { le: 50, count: 820 },
  { le: 100, count: 960 },
  { le: 250, count: 990 },
  { le: 500, count: 998 },
  { le: Number.POSITIVE_INFINITY, count: 1000 },
];
