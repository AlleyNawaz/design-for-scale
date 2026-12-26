/**
 * Pure, deterministic simulation engines for Step 11 Messaging, Kafka,
 * Event Sourcing, CQRS, Stream Windowing, and Outbox labs.
 * Separated strictly from React UI so invariants are unit-tested deterministically.
 */

/* -------------------------------------------------------------------------- */
/* 1. RabbitMQ-style Exchange Routing & Pub/Sub Fan-Out                       */
/* -------------------------------------------------------------------------- */

export interface BindingRule {
  queue: string;
  pattern: string;
}

export function matchTopicPattern(pattern: string, routingKey: string): boolean {
  const pParts = pattern.split('.');
  const kParts = routingKey.split('.');
  const memo = new Map<string, boolean>();
  function dfs(pi: number, ki: number): boolean {
    const key = `${pi}:${ki}`;
    if (memo.has(key)) return memo.get(key)!;
    let res = false;
    if (pi === pParts.length && ki === kParts.length) res = true;
    else if (pParts[pi] === '#') {
      res = dfs(pi + 1, ki) || (ki < kParts.length && dfs(pi, ki + 1));
    } else if (pi < pParts.length && ki < kParts.length && (pParts[pi] === '*' || pParts[pi] === kParts[ki])) {
      res = dfs(pi + 1, ki + 1);
    }
    memo.set(key, res);
    return res;
  }
  return dfs(0, 0);
}

export function routeExchange(
  exchangeType: 'direct' | 'fanout' | 'topic',
  bindings: BindingRule[],
  routingKey: string,
): string[] {
  const matched = new Set<string>();
  for (const b of bindings) {
    if (exchangeType === 'fanout') matched.add(b.queue);
    else if (exchangeType === 'direct' && b.pattern === routingKey) matched.add(b.queue);
    else if (exchangeType === 'topic' && matchTopicPattern(b.pattern, routingKey)) matched.add(b.queue);
  }
  return Array.from(matched).sort();
}

/* -------------------------------------------------------------------------- */
/* 2. Kafka Partition Assignment & Consumer Group Scaling                     */
/* -------------------------------------------------------------------------- */

export function assignPartitions(
  numPartitions: number,
  consumers: string[],
  strategy: 'range' | 'round-robin' = 'round-robin',
): Record<string, number[]> {
  const result: Record<string, number[]> = {};
  for (const c of consumers) result[c] = [];
  if (consumers.length === 0 || numPartitions <= 0) return result;

  if (strategy === 'round-robin') {
    for (let p = 0; p < numPartitions; p++) {
      result[consumers[p % consumers.length]].push(p);
    }
    return result;
  }

  const base = Math.floor(numPartitions / consumers.length);
  const rem = numPartitions % consumers.length;
  let nextP = 0;
  for (let i = 0; i < consumers.length; i++) {
    const count = base + (i < rem ? 1 : 0);
    for (let j = 0; j < count; j++) {
      result[consumers[i]].push(nextP++);
    }
  }
  return result;
}

export function computeConsumerLag(logEndOffsets: number[], committedOffsets: number[]): number {
  let lag = 0;
  for (let i = 0; i < logEndOffsets.length; i++) {
    lag += Math.max(0, logEndOffsets[i] - (committedOffsets[i] ?? 0));
  }
  return lag;
}

/* -------------------------------------------------------------------------- */
/* 3. Kafka Producer Heuristic Model (EXPLICITLY SIMULATED, NOT BENCHMARK)    */
/* -------------------------------------------------------------------------- */

export interface ProducerConfig {
  batchSizeKb: number;
  lingerMs: number;
  acks: '0' | '1' | 'all';
  compression: 'none' | 'lz4' | 'zstd';
  idempotent: boolean;
}

export function simulateProducerProfile(cfg: ProducerConfig): {
  estBatchLatencyMs: number;
  estThroughputScore: number;
  durabilityNote: string;
  duplicateSafety: string;
} {
  const ackPenalty = cfg.acks === 'all' ? 12 : cfg.acks === '1' ? 4 : 1;
  const compBonus = cfg.compression === 'zstd' ? 1.5 : cfg.compression === 'lz4' ? 1.3 : 1.0;
  const batchFactor = Math.min(2.5, Math.max(0.5, cfg.batchSizeKb / 32));
  const lingerBoost = Math.min(2.0, 1 + cfg.lingerMs / 40);
  const estBatchLatencyMs = Math.round(cfg.lingerMs + ackPenalty + (cfg.compression === 'zstd' ? 3 : 1));
  const estThroughputScore = Math.round(100 * compBonus * Math.sqrt(batchFactor) * lingerBoost / (cfg.acks === 'all' ? 1.15 : 1));
  const durabilityNote =
    cfg.acks === 'all'
      ? 'Highest durability: waits for all In-Sync Replicas (pair with min.insync.replicas >= 2).'
      : cfg.acks === '1'
        ? 'Leader-only ACK: data loss possible if leader crashes before follower replication.'
        : 'Fire-and-forget: zero delivery durability guarantee.';
  const duplicateSafety = cfg.idempotent
    ? 'Producer sequence numbers deduplicate retries inside the same session/partition.'
    : 'Network retries can append duplicate records into the partition.';
  return { estBatchLatencyMs, estThroughputScore, durabilityNote, duplicateSafety };
}

/* -------------------------------------------------------------------------- */
/* 4. Kafka ISR Replication Simulator                                         */
/* -------------------------------------------------------------------------- */

export interface IsrResult {
  accepted: boolean;
  isrCount: number;
  highWatermarkAdvanced: boolean;
  note: string;
}

export function checkIsrWrite(
  acks: '0' | '1' | 'all',
  minInsyncReplicas: number,
  aliveInSyncReplicas: number,
): IsrResult {
  if (aliveInSyncReplicas <= 0) {
    return { accepted: false, isrCount: 0, highWatermarkAdvanced: false, note: 'Leader offline: partition unavailable.' };
  }
  if (acks === 'all' && aliveInSyncReplicas < minInsyncReplicas) {
    return {
      accepted: false,
      isrCount: aliveInSyncReplicas,
      highWatermarkAdvanced: false,
      note: `NotEnoughReplicas: ISR=${aliveInSyncReplicas} < min.insync.replicas=${minInsyncReplicas}. Write rejected to preserve durability.`,
    };
  }
  return {
    accepted: true,
    isrCount: aliveInSyncReplicas,
    highWatermarkAdvanced: aliveInSyncReplicas >= 1,
    note: `Write accepted (acks=${acks}, ISR=${aliveInSyncReplicas}).`,
  };
}

/* -------------------------------------------------------------------------- */
/* 5. Event Sourcing Replay & Snapshots + CQRS Projection Lag                 */
/* -------------------------------------------------------------------------- */

export type AccountEvent =
  | { seq: number; type: 'deposit'; amount: number }
  | { seq: number; type: 'withdraw'; amount: number };

export function replayAccountEvents(
  events: AccountEvent[],
  snapshot?: { uptoSeq: number; balance: number },
): { balance: number; eventsApplied: number } {
  let balance = snapshot?.balance ?? 0;
  const startSeq = snapshot?.uptoSeq ?? 0;
  let applied = 0;
  for (const e of events) {
    if (e.seq <= startSeq) continue;
    balance += e.type === 'deposit' ? e.amount : -e.amount;
    applied += 1;
  }
  return { balance, eventsApplied: applied };
}

/* -------------------------------------------------------------------------- */
/* 6. Stream Processing Windows & Event-Time Watermarks                       */
/* -------------------------------------------------------------------------- */

export interface TimedEvent {
  id: string;
  eventTimeSec: number;
  value: number;
}

export function tumbleAggregate(
  events: TimedEvent[],
  windowSizeSec: number,
  watermarkSec: number,
  allowedLatenessSec = 0,
): {
  windows: Record<string, number>;
  droppedLate: TimedEvent[];
} {
  const windows: Record<string, number> = {};
  const droppedLate: TimedEvent[] = [];
  for (const e of events) {
    if (e.eventTimeSec < watermarkSec - allowedLatenessSec) {
      droppedLate.push(e);
      continue;
    }
    const start = Math.floor(e.eventTimeSec / windowSizeSec) * windowSizeSec;
    const label = `[${start}s,${start + windowSizeSec}s)`;
    windows[label] = (windows[label] ?? 0) + e.value;
  }
  return { windows, droppedLate };
}

export function buildSessionWindows(events: TimedEvent[], gapSec: number): Array<{ start: number; end: number; total: number }> {
  if (events.length === 0) return [];
  const sorted = [...events].sort((a, b) => a.eventTimeSec - b.eventTimeSec);
  const sessions: Array<{ start: number; end: number; total: number }> = [
    { start: sorted[0].eventTimeSec, end: sorted[0].eventTimeSec, total: sorted[0].value },
  ];
  for (let i = 1; i < sorted.length; i++) {
    const cur = sessions[sessions.length - 1];
    const e = sorted[i];
    if (e.eventTimeSec - cur.end <= gapSec) {
      cur.end = e.eventTimeSec;
      cur.total += e.value;
    } else {
      sessions.push({ start: e.eventTimeSec, end: e.eventTimeSec, total: e.value });
    }
  }
  return sessions;
}

/* -------------------------------------------------------------------------- */
/* 7. Backpressure Backlog Projection                                         */
/* -------------------------------------------------------------------------- */

export function simulateBackpressure(
  producerRatePerSec: number,
  consumerRatePerWorker: number,
  workers: number,
  seconds: number,
  maxQueueCap: number,
): { finalBacklog: number; dropped: number; totalDrainRate: number; saturated: boolean } {
  const drain = consumerRatePerWorker * workers;
  let backlog = 0;
  let dropped = 0;
  for (let t = 0; t < seconds; t++) {
    backlog += producerRatePerSec;
    const processed = Math.min(backlog, drain);
    backlog -= processed;
    if (backlog > maxQueueCap) {
      dropped += backlog - maxQueueCap;
      backlog = maxQueueCap;
    }
  }
  return { finalBacklog: backlog, dropped, totalDrainRate: drain, saturated: producerRatePerSec > drain };
}
