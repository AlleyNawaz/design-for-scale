/**
 * Deterministic educational engines for the Step 40 data-platform labs.
 * These models do not run Kafka, Spark, Flink, Airflow, or a cloud warehouse.
 */

export const SIMULATION_LABEL =
  'Educational simulation. Results are synthetic. This is not a live Kafka, Spark, Flink, warehouse, or cloud bill.';

export type IngestionFrequency = 'daily_batch' | 'hourly_batch' | 'microbatch_5m' | 'streaming';
export type IngestionSource = 'database' | 'api' | 'file' | 'event' | 'webhook' | 'log' | 'cdc';
export type FailureBehavior = 'retry' | 'drop' | 'dead_letter';

export interface IngestionConfig {
  source: IngestionSource;
  frequency: IngestionFrequency;
  eventsPerSecond: number;
  recordBytes: number;
  ingestCapacityPerSecond: number;
  latencyBudgetMs: number;
  failureBehavior: FailureBehavior;
  failureRate: number;
}

export function simulateIngestion(config: IngestionConfig) {
  const offered = Math.max(0, config.eventsPerSecond);
  const capacity = Math.max(0.1, config.ingestCapacityPerSecond);
  const accepted = Math.min(offered, capacity);
  const overflow = Math.max(0, offered - capacity);
  const frequencyDelayMs =
    config.frequency === 'daily_batch'
      ? 12 * 60 * 60 * 1000
      : config.frequency === 'hourly_batch'
        ? 30 * 60 * 1000
        : config.frequency === 'microbatch_5m'
          ? 150_000
          : 250;
  const queueDelayMs = overflow > 0 ? Math.round((overflow / capacity) * 1000) : 0;
  const processingDelayMs = frequencyDelayMs + queueDelayMs + (config.source === 'cdc' ? 80 : 40);
  const failed = accepted * Math.min(1, Math.max(0, config.failureRate));
  const retried = config.failureBehavior === 'retry' ? failed : 0;
  const dropped = config.failureBehavior === 'drop' ? failed : 0;
  const deadLettered = config.failureBehavior === 'dead_letter' ? failed : 0;
  const storedPerHour = Math.round(accepted * config.recordBytes * 3600);
  return {
    label: SIMULATION_LABEL,
    acceptedPerSecond: Number(accepted.toFixed(2)),
    overflowPerSecond: Number(overflow.toFixed(2)),
    processingDelayMs,
    meetsLatencyBudget: processingDelayMs <= config.latencyBudgetMs,
    storedBytesPerHour: storedPerHour,
    retriedPerSecond: Number(retried.toFixed(2)),
    droppedPerSecond: Number(dropped.toFixed(2)),
    deadLetteredPerSecond: Number(deadLettered.toFixed(2)),
    note:
      config.frequency === 'streaming'
        ? 'Streaming keeps delay low and needs a durable log plus consumer lag monitoring.'
        : 'Batch and micro-batch trade freshness for simpler recovery and cheaper peak compute.',
  };
}

export interface BatchConfig {
  recordCount: number;
  workerCount: number;
  partitionCount: number;
  recordsPerSecondPerWorker: number;
  workerFailureRate: number;
  retryPolicy: 'none' | 'once' | 'three';
  skew: boolean;
}

export function partitionSizes(recordCount: number, partitionCount: number, skew: boolean): number[] {
  const parts = Math.max(1, partitionCount);
  const sizes = Array.from({ length: parts }, () => 0);
  if (!skew) {
    for (let i = 0; i < recordCount; i += 1) sizes[i % parts] += 1;
    return sizes;
  }
  const hot = Math.floor(recordCount * 0.7);
  sizes[0] = hot;
  const rest = recordCount - hot;
  for (let i = 0; i < rest; i += 1) sizes[1 + (i % Math.max(1, parts - 1))] += 1;
  return sizes;
}

export function simulateBatch(config: BatchConfig) {
  const workers = Math.max(1, config.workerCount);
  const partitions = Math.max(1, config.partitionCount);
  const sizes = partitionSizes(config.recordCount, partitions, config.skew);
  const speed = Math.max(1, config.recordsPerSecondPerWorker);
  const retries = config.retryPolicy === 'none' ? 0 : config.retryPolicy === 'once' ? 1 : 3;
  const failRate = Math.min(0.9, Math.max(0, config.workerFailureRate));
  const waveCount = Math.ceil(partitions / workers);
  let elapsed = 0;
  let retriedPartitions = 0;
  let lostPartitions = 0;
  for (let wave = 0; wave < waveCount; wave += 1) {
    const slice = sizes.slice(wave * workers, wave * workers + workers);
    const waveTimes = slice.map((size, index) => {
      const failed = failRate > 0 && ((wave + index) * 17) % 100 < failRate * 100;
      const attempts = failed ? retries + 1 : 1;
      if (failed && retries === 0) lostPartitions += 1;
      if (failed && retries > 0) retriedPartitions += 1;
      return (size / speed) * attempts;
    });
    elapsed += Math.max(...waveTimes, 0);
  }
  const ideal = config.recordCount / (speed * workers);
  return {
    label: SIMULATION_LABEL,
    partitionSizes: sizes,
    maxPartition: Math.max(...sizes),
    elapsedSeconds: Number(elapsed.toFixed(2)),
    idealLinearSeconds: Number(ideal.toFixed(2)),
    speedupVsOneWorker: Number(((config.recordCount / speed) / Math.max(elapsed, 0.001)).toFixed(2)),
    retriedPartitions,
    lostPartitions,
    note: config.skew
      ? 'A hot partition keeps one worker busy after the others finish. Adding workers does not create linear speedup.'
      : 'Wall time follows the slowest wave, plus retries. Perfect linear scaling is not assumed.',
  };
}

export interface StreamEvent {
  id: string;
  key: string;
  partition: number;
  offset: number;
  eventTime: number;
  payload: string;
}

export interface StreamConfig {
  producerCount: number;
  eventsPerProducer: number;
  partitionCount: number;
  consumerCount: number;
  consumerThroughput: number;
  failedConsumerIndex: number | null;
  delivery: 'at_most_once' | 'at_least_once' | 'effectively_once';
}

function hashKey(key: string, partitions: number): number {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return hash % Math.max(1, partitions);
}

export function generateStream(config: StreamConfig): StreamEvent[] {
  const partitions = Math.max(1, config.partitionCount);
  const offsets = Array.from({ length: partitions }, () => 0);
  const events: StreamEvent[] = [];
  for (let p = 0; p < config.producerCount; p += 1) {
    for (let i = 0; i < config.eventsPerProducer; i += 1) {
      const key = `user-${(p + i) % 5}`;
      const partition = hashKey(key, partitions);
      const offset = offsets[partition];
      offsets[partition] += 1;
      events.push({
        id: `p${p}-e${i}`,
        key,
        partition,
        offset,
        eventTime: p * 10 + i,
        payload: `${key}-click`,
      });
    }
  }
  return events;
}

export function simulateStream(config: StreamConfig) {
  const events = generateStream(config);
  const partitions = Math.max(1, config.partitionCount);
  const consumers = Math.max(1, config.consumerCount);
  const assignment: number[][] = Array.from({ length: consumers }, () => []);
  for (let partition = 0; partition < partitions; partition += 1) {
    assignment[partition % consumers].push(partition);
  }
  const produced = Array.from({ length: partitions }, () => 0);
  for (const event of events) produced[event.partition] += 1;
  const consumed = Array.from({ length: partitions }, () => 0);
  const offsets = Array.from({ length: partitions }, () => 0);
  const processed: StreamEvent[] = [];
  const duplicates: string[] = [];
  for (let c = 0; c < consumers; c += 1) {
    if (config.failedConsumerIndex === c) continue;
    let budget = Math.max(0, config.consumerThroughput);
    for (const partition of assignment[c]) {
      const take = Math.min(budget, produced[partition]);
      for (const event of events.filter((item) => item.partition === partition).slice(0, take)) {
        processed.push(event);
        if (config.delivery === 'at_least_once' && event.offset === 0 && c === 0) {
          duplicates.push(event.id);
        }
      }
      consumed[partition] = take;
      offsets[partition] = take;
      budget -= take;
    }
  }
  const lag = produced.map((count, partition) => count - consumed[partition]);
  return {
    label: SIMULATION_LABEL,
    events,
    assignment,
    produced,
    consumed,
    offsets,
    lag,
    totalLag: lag.reduce((sum, value) => sum + value, 0),
    processedCount: processed.length,
    duplicateIds: config.delivery === 'at_least_once' ? duplicates : [],
    orderingNote: 'Order is guaranteed only inside one partition. Cross-partition order is not guaranteed.',
    deliveryNote:
      config.delivery === 'at_most_once'
        ? 'At-most-once can lose events if a consumer fails before processing.'
        : config.delivery === 'at_least_once'
          ? 'At-least-once can redeliver. Consumers must be idempotent.'
          : 'Effectively-once still depends on idempotent writes and committed offsets inside one system boundary.',
  };
}

export function replayPartition(events: StreamEvent[], partition: number, fromOffset: number) {
  return events.filter((event) => event.partition === partition && event.offset >= fromOffset);
}

export type CdcOp = 'insert' | 'update' | 'delete';

export interface CdcEvent {
  lsn: number;
  op: CdcOp;
  table: string;
  key: string;
  before: Record<string, string> | null;
  after: Record<string, string> | null;
  schemaVersion: number;
}

export const CDC_STREAM: CdcEvent[] = [
  { lsn: 1, op: 'insert', table: 'orders', key: '100', before: null, after: { status: 'created', amount: '16' }, schemaVersion: 1 },
  { lsn: 2, op: 'update', table: 'orders', key: '100', before: { status: 'created', amount: '16' }, after: { status: 'paid', amount: '16' }, schemaVersion: 1 },
  { lsn: 3, op: 'insert', table: 'orders', key: '101', before: null, after: { status: 'paid', amount: '80' }, schemaVersion: 1 },
  { lsn: 4, op: 'delete', table: 'orders', key: '101', before: { status: 'paid', amount: '80' }, after: null, schemaVersion: 1 },
  { lsn: 5, op: 'update', table: 'orders', key: '100', before: { status: 'paid', amount: '16' }, after: { status: 'paid', amount: '16', currency: 'USD' }, schemaVersion: 2 },
];

export function applyCdcStream(events: CdcEvent[], throughLsn = Number.POSITIVE_INFINITY) {
  const state = new Map<string, Record<string, string>>();
  const tombstones: string[] = [];
  for (const event of events) {
    if (event.lsn > throughLsn) break;
    if (event.op === 'delete') {
      state.delete(event.key);
      tombstones.push(event.key);
    } else if (event.after) {
      state.set(event.key, event.after);
    }
  }
  return { rows: Object.fromEntries(state), tombstones, applied: events.filter((event) => event.lsn <= throughLsn).length };
}

export function tumblingWindow(eventTimes: number[], windowSize: number, watermark: number) {
  const windows = new Map<number, number[]>();
  const late: number[] = [];
  for (const time of eventTimes) {
    if (time < watermark) {
      late.push(time);
      continue;
    }
    const start = Math.floor(time / windowSize) * windowSize;
    const list = windows.get(start) ?? [];
    list.push(time);
    windows.set(start, list);
  }
  return {
    windows: [...windows.entries()].map(([start, times]) => ({ start, end: start + windowSize, count: times.length })),
    late,
  };
}

export function diagnoseDelivery(input: {
  producedIds: string[];
  processedIds: string[];
  committedOffset: number;
  processedOffset: number;
}) {
  const processed = new Set(input.processedIds);
  const missing = input.producedIds.filter((id) => !processed.has(id));
  const duplicates = input.processedIds.filter((id, index) => input.processedIds.indexOf(id) !== index);
  const offsetAhead = input.committedOffset > input.processedOffset;
  return {
    missing,
    duplicates: [...new Set(duplicates)],
    offsetAhead,
    healthyLookingButWrong: missing.length > 0 || duplicates.length > 0 || offsetAhead,
    explanation: offsetAhead
      ? 'The committed offset moved past work that was not durably processed. Replay will skip those events.'
      : duplicates.length > 0
        ? 'The same event id was processed more than once. The pipeline needs idempotent writes or deduplication.'
        : missing.length > 0
          ? 'Some produced events never reached the sink. At-most-once loss or a dropped retry can look like a healthy job.'
          : 'Processed ids match production and the offset does not run ahead of durable work.',
  };
}

export interface DagTask {
  id: string;
  dependsOn: string[];
}

export function simulateDag(tasks: DagTask[], failTaskId: string | null, retryFailed: boolean) {
  const remaining = new Map(tasks.map((task) => [task.id, new Set(task.dependsOn)]));
  const order: string[] = [];
  const blocked: string[] = [];
  const logs: string[] = [];
  let guard = 0;
  while (remaining.size > 0 && guard < 50) {
    guard += 1;
    const ready = [...remaining.entries()].filter(([, deps]) => deps.size === 0).map(([id]) => id);
    if (ready.length === 0) {
      return { order, blocked: [...remaining.keys()], logs: [...logs, 'Cycle detected. The DAG cannot run.'], failed: failTaskId, downstreamImpact: [] as string[] };
    }
    for (const id of ready) {
      remaining.delete(id);
      if (failTaskId === id && !retryFailed) {
        logs.push(`${id} failed`);
        const downstream = tasks.filter((task) => task.dependsOn.includes(id)).map((task) => task.id);
        blocked.push(id, ...downstream);
        for (const down of downstream) remaining.delete(down);
        continue;
      }
      if (failTaskId === id && retryFailed) logs.push(`${id} failed, retry succeeded`);
      else logs.push(`${id} succeeded`);
      order.push(id);
      for (const deps of remaining.values()) deps.delete(id);
    }
  }
  return { order, blocked, logs, failed: failTaskId, downstreamImpact: blocked.filter((id) => id !== failTaskId) };
}

export interface QualityRow {
  id: string | null;
  email: string | null;
  amount: number | null;
  currency: string | null;
  eventTime: string | null;
  customerId: number | null;
}

export function evaluateQuality(rows: QualityRow[], knownCustomers: number[]) {
  const findings: string[] = [];
  const ids = rows.map((row) => row.id).filter((id): id is string => Boolean(id));
  if (rows.some((row) => !row.id || !row.email)) findings.push('completeness');
  if (new Set(ids).size !== ids.length) findings.push('uniqueness');
  if (rows.some((row) => row.amount !== null && row.amount < 0)) findings.push('validity');
  if (rows.some((row) => row.currency && !['USD', 'EUR'].includes(row.currency))) findings.push('consistency');
  if (rows.some((row) => row.eventTime && Number.isNaN(Date.parse(row.eventTime)))) findings.push('timeliness');
  if (rows.some((row) => row.customerId !== null && !knownCustomers.includes(row.customerId))) findings.push('referential_integrity');
  const score = Math.max(0, 100 - findings.length * 15);
  return { findings, score, passed: findings.length === 0 };
}

export interface LineageNode {
  id: string;
  name: string;
  kind: 'source' | 'stream' | 'raw' | 'transform' | 'warehouse' | 'dashboard';
  owner: string;
  schema: string[];
  inputs: string[];
}

export const LINEAGE_GRAPH: LineageNode[] = [
  { id: 'orders-db', name: 'Orders database', kind: 'source', owner: 'checkout', schema: ['order_id', 'customer_id', 'status', 'amount'], inputs: [] },
  { id: 'cdc-stream', name: 'CDC change stream', kind: 'stream', owner: 'data-platform', schema: ['lsn', 'op', 'key', 'after'], inputs: ['orders-db'] },
  { id: 'raw-events', name: 'Raw events', kind: 'raw', owner: 'data-platform', schema: ['event_id', 'payload', 'ingested_at'], inputs: ['cdc-stream'] },
  { id: 'clean-orders', name: 'Clean orders', kind: 'transform', owner: 'analytics-eng', schema: ['order_id', 'customer_id', 'amount', 'paid_at'], inputs: ['raw-events'] },
  { id: 'fact-orders', name: 'fact_orders', kind: 'warehouse', owner: 'warehouse', schema: ['order_key', 'customer_key', 'date_key', 'amount'], inputs: ['clean-orders'] },
  { id: 'revenue-dash', name: 'Revenue dashboard', kind: 'dashboard', owner: 'finance', schema: ['day', 'revenue'], inputs: ['fact-orders'] },
];

export function lineageFor(id: string) {
  const node = LINEAGE_GRAPH.find((item) => item.id === id);
  if (!node) return null;
  const consumers = LINEAGE_GRAPH.filter((item) => item.inputs.includes(id));
  const sources = node.inputs.map((input) => LINEAGE_GRAPH.find((item) => item.id === input)).filter(Boolean);
  return { node, sources, consumers };
}

export function estimateStorage(recordCount: number, recordBytes: number, replicas: number, compressionRatio: number) {
  const raw = recordCount * recordBytes;
  const compressed = raw / Math.max(1, compressionRatio);
  return {
    label: SIMULATION_LABEL,
    rawBytes: raw,
    compressedBytes: Math.round(compressed),
    replicatedBytes: Math.round(compressed * Math.max(1, replicas)),
  };
}

export interface CostScenario {
  name: string;
  scanGb: number;
  computeHours: number;
  storageGb: number;
}

const EDUCATIONAL_RATES = { scanPerGb: 0.005, computePerHour: 0.4, storagePerGbMonth: 0.02 };

export function estimateEducationalCost(scenario: CostScenario) {
  const scan = scenario.scanGb * EDUCATIONAL_RATES.scanPerGb;
  const compute = scenario.computeHours * EDUCATIONAL_RATES.computePerHour;
  const storage = scenario.storageGb * EDUCATIONAL_RATES.storagePerGbMonth;
  return {
    label: 'Educational cost units, not a cloud vendor quote.',
    assumptions: EDUCATIONAL_RATES,
    scan,
    compute,
    storage,
    total: Number((scan + compute + storage).toFixed(3)),
  };
}

export function compareCostScenarios(left: CostScenario, right: CostScenario) {
  const a = estimateEducationalCost(left);
  const b = estimateEducationalCost(right);
  return { left: a, right: b, cheaper: a.total <= b.total ? left.name : right.name };
}

export function distributedChallenge(kind: 'worker_failure' | 'skew' | 'shuffle' | 'memory' | 'small_tasks') {
  const table = {
    worker_failure: { effect: 'The stage retries lost partitions. Checkpointed work is reused. Uncheckpointed work reruns.', timeImpact: 'high', costImpact: 'medium' },
    skew: { effect: 'One partition holds most keys. The stage waits for the straggler.', timeImpact: 'high', costImpact: 'medium' },
    shuffle: { effect: 'Wide transforms move records across the network before the next stage.', timeImpact: 'high', costImpact: 'high' },
    memory: { effect: 'Insufficient executor memory spills or fails the task.', timeImpact: 'high', costImpact: 'medium' },
    small_tasks: { effect: 'Thousands of tiny tasks spend more time scheduling than computing.', timeImpact: 'medium', costImpact: 'medium' },
  } as const;
  return { label: SIMULATION_LABEL, kind, ...table[kind] };
}

export function lakehouseMove(layer: 'raw' | 'cleaned' | 'analytical', rows: number, badRows: number) {
  if (layer === 'raw') return { layer, kept: rows, dropped: 0, note: 'Raw keeps the landed bytes for replay.' };
  if (layer === 'cleaned') return { layer, kept: rows - badRows, dropped: badRows, note: 'Cleaned drops invalid rows and standardizes types.' };
  return { layer, kept: Math.max(0, rows - badRows), dropped: badRows, note: 'Analytical publishes modeled tables for dashboards.' };
}

export const WAREHOUSE_TABLES = {
  dim_customer: [
    { customer_key: 1, customer_id: 1, name: 'Ada', city: 'London' },
    { customer_key: 2, customer_id: 2, name: 'Ben', city: 'Paris' },
    { customer_key: 3, customer_id: 3, name: 'Cy', city: 'London' },
  ],
  dim_product: [
    { product_key: 10, product_id: 10, name: 'Notebook', category: 'office' },
    { product_key: 11, product_id: 11, name: 'Pen', category: 'office' },
    { product_key: 12, product_id: 12, name: 'Desk', category: 'furniture' },
  ],
  dim_date: [
    { date_key: 20260102, day: '2026-01-02', month: '2026-01' },
    { date_key: 20260103, day: '2026-01-03', month: '2026-01' },
    { date_key: 20260201, day: '2026-02-01', month: '2026-02' },
  ],
  fact_orders: [
    { order_id: 100, customer_key: 1, product_key: 10, date_key: 20260102, qty: 2, amount: 10 },
    { order_id: 100, customer_key: 1, product_key: 11, date_key: 20260102, qty: 4, amount: 6 },
    { order_id: 101, customer_key: 2, product_key: 12, date_key: 20260103, qty: 1, amount: 80 },
    { order_id: 103, customer_key: 3, product_key: 11, date_key: 20260201, qty: 2, amount: 3 },
  ],
  payments: [
    { payment_id: 1, order_id: 100, amount: 16, paid_at: '2026-01-02' },
    { payment_id: 2, order_id: 101, amount: 80, paid_at: '2026-01-03' },
    { payment_id: 3, order_id: 103, amount: 3, paid_at: '2026-02-01' },
  ],
  transactions: [
    { transaction_id: 't1', payment_id: 1, kind: 'capture', amount: 16 },
    { transaction_id: 't2', payment_id: 2, kind: 'capture', amount: 80 },
    { transaction_id: 't3', payment_id: 3, kind: 'capture', amount: 3 },
  ],
};

export function warehouseRevenueByMonth() {
  const totals = new Map<string, number>();
  for (const fact of WAREHOUSE_TABLES.fact_orders) {
    const date = WAREHOUSE_TABLES.dim_date.find((row) => row.date_key === fact.date_key);
    if (!date) continue;
    totals.set(date.month, (totals.get(date.month) ?? 0) + fact.amount);
  }
  return [...totals.entries()].map(([month, revenue]) => ({ month, revenue }));
}

export const QUALITY_DATASET: QualityRow[] = [
  { id: 'r1', email: 'ada@example.test', amount: 16, currency: 'USD', eventTime: '2026-01-02T09:00:00Z', customerId: 1 },
  { id: 'r2', email: null, amount: 80, currency: 'USD', eventTime: '2026-01-03T10:00:00Z', customerId: 2 },
  { id: 'r1', email: 'ada@example.test', amount: 16, currency: 'USD', eventTime: '2026-01-02T09:00:00Z', customerId: 1 },
  { id: 'r3', email: 'cy@example.test', amount: -3, currency: 'USD', eventTime: 'not-a-time', customerId: 3 },
  { id: 'r4', email: 'dee@example.test', amount: 5, currency: 'BTC', eventTime: '2026-02-02T10:00:00Z', customerId: 99 },
];

export const GOVERNANCE_FIELDS = [
  { field: 'customer_email', classification: 'pii', recommended: 'mask or tokenize for analysts' },
  { field: 'order_amount', classification: 'internal', recommended: 'finance and warehouse roles' },
  { field: 'product_category', classification: 'public', recommended: 'broad analyst access' },
  { field: 'card_token', classification: 'restricted', recommended: 'least privilege, never raw PAN' },
];

export function maskEmail(email: string) {
  const [name, domain] = email.split('@');
  if (!domain) return '***';
  return `${name.slice(0, 1)}***@${domain}`;
}

export const BROKEN_PIPELINE = {
  label: 'Synthetic educational telemetry. This is not live infrastructure monitoring.',
  status: 'degraded',
  jobMinutes: 47,
  throughput: 120,
  consumerLag: 8400,
  freshnessMinutes: 95,
  failedRecords: 36,
  qualityScore: 62,
  storageGb: 180,
  educationalCostUnits: 14.2,
  symptoms: [
    'Consumer lag is rising while producer throughput stays flat.',
    'Freshness is 95 minutes against a 15 minute contract.',
    'Quality score fell after a schema change added a required currency field.',
  ],
};

export function investigateBrokenPipeline(selected: string[]) {
  const needed = ['lag', 'schema', 'freshness'];
  const found = needed.filter((item) => selected.includes(item));
  return {
    complete: found.length === needed.length,
    found,
    missing: needed.filter((item) => !selected.includes(item)),
    rootCause: 'A consumer stalled after a schema change. Lag and freshness moved before the job itself crashed.',
  };
}
