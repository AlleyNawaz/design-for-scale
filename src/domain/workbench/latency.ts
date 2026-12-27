export interface LatencyBreakdown {
  networkMs: number;
  connectionMs: number;
  serializationMs: number;
  queueWaitMs: number;
  processingMs: number;
  cacheMs: number;
  databaseMs: number;
  retryDelayMs: number;
  totalMs: number;
}

export function emptyLatency(): LatencyBreakdown {
  return {
    networkMs: 0,
    connectionMs: 0,
    serializationMs: 0,
    queueWaitMs: 0,
    processingMs: 0,
    cacheMs: 0,
    databaseMs: 0,
    retryDelayMs: 0,
    totalMs: 0,
  };
}

export function sumLatency(parts: Omit<LatencyBreakdown, 'totalMs'>): LatencyBreakdown {
  const totalMs =
    parts.networkMs +
    parts.connectionMs +
    parts.serializationMs +
    parts.queueWaitMs +
    parts.processingMs +
    parts.cacheMs +
    parts.databaseMs +
    parts.retryDelayMs;
  return { ...parts, totalMs: Number(totalMs.toFixed(2)) };
}

export function addLatency(a: LatencyBreakdown, b: LatencyBreakdown): LatencyBreakdown {
  return sumLatency({
    networkMs: a.networkMs + b.networkMs,
    connectionMs: a.connectionMs + b.connectionMs,
    serializationMs: a.serializationMs + b.serializationMs,
    queueWaitMs: a.queueWaitMs + b.queueWaitMs,
    processingMs: a.processingMs + b.processingMs,
    cacheMs: a.cacheMs + b.cacheMs,
    databaseMs: a.databaseMs + b.databaseMs,
    retryDelayMs: a.retryDelayMs + b.retryDelayMs,
  });
}

/** Parallel branches wait for the slowest branch, not the sum of every branch. */
export function criticalPathLatency(branches: LatencyBreakdown[]): LatencyBreakdown {
  if (branches.length === 0) return emptyLatency();
  return branches.reduce((slowest, current) => (current.totalMs > slowest.totalMs ? current : slowest));
}

export function sequentialLatency(hops: LatencyBreakdown[]): LatencyBreakdown {
  return hops.reduce((acc, hop) => addLatency(acc, hop), emptyLatency());
}

export function retryDelayMs(attempt: number, baseMs: number, jitterMs: number, seed: number): number {
  const exp = baseMs * 2 ** Math.max(0, attempt - 1);
  const jitter = ((seed * 17 + attempt * 13) % Math.max(1, jitterMs + 1));
  return exp + jitter;
}

export const LATENCY_ASSUMPTIONS = [
  'Simulated latency values are teaching assumptions, not production measurements.',
  'Sequential hops add. Parallel hops wait for the slowest branch on the critical path.',
  'Retry delay is added only when a hop fails and a retry is attempted.',
];
