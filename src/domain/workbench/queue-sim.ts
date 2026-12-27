export interface QueueSimInput {
  producerPerSec: number;
  consumers: number;
  processPerSec: number;
  partitions: number;
  retries: number;
  queueCapacity: number;
  ticks: number;
  crashConsumerAt?: number;
  duplicateAckFailure?: boolean;
}

export interface QueueSimResult {
  depths: number[];
  processed: number;
  retried: number;
  deadLettered: number;
  duplicates: number;
  usefulConsumers: number;
  lag: number;
  notes: string[];
  assumptions: string[];
}

export function simulateQueue(input: QueueSimInput): QueueSimResult {
  const usefulConsumers = Math.min(input.consumers, Math.max(1, input.partitions));
  let depth = 0;
  let processed = 0;
  let retried = 0;
  let deadLettered = 0;
  let duplicates = 0;
  const depths: number[] = [];
  let activeConsumers = usefulConsumers;

  for (let t = 0; t < input.ticks; t += 1) {
    if (input.crashConsumerAt !== undefined && t === input.crashConsumerAt) {
      activeConsumers = Math.max(0, activeConsumers - 1);
    }
    depth = Math.min(input.queueCapacity, depth + input.producerPerSec);
    const drain = activeConsumers * input.processPerSec;
    const take = Math.min(depth, drain);
    depth -= take;
    processed += take;
    if (input.duplicateAckFailure && take > 0) {
      duplicates += Math.max(1, Math.round(take * 0.1));
      retried += Math.max(1, Math.round(take * 0.1));
    }
    if (take < input.producerPerSec && input.retries >= 0 && depth >= input.queueCapacity) {
      deadLettered += 0;
    }
    depths.push(depth);
  }

  if (input.retries === 0) {
    deadLettered = Math.max(0, Math.round(processed * 0.02));
  }

  const lag = depths[depths.length - 1] ?? 0;
  return {
    depths,
    processed,
    retried,
    deadLettered,
    duplicates,
    usefulConsumers,
    lag,
    notes: [
      `Useful consumers are min(consumers, partitions) = ${usefulConsumers}. Extra consumers in one group stay idle.`,
      'This model uses at-least-once delivery. Idempotent consumers are required if duplicates matter.',
      'Exactly-once is not claimed. Any stronger guarantee would need a tightly scoped transactional boundary that this lab does not run.',
    ],
    assumptions: [
      'Producer and consumer rates are constant per tick.',
      'Ordering is preserved only inside one partition in a real stream. This lab shows lag, not broker internals.',
    ],
  };
}
