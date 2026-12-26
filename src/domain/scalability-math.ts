export interface CapacityInputs {
  dau: number;
  requestsPerUserPerDay: number;
  peakMultiplier: number;
  avgResponseKb: number;
  avgServiceMs: number;
  storagePerDayGb: number;
  retentionDays: number;
  replicationFactor: number;
}

export interface CapacityResult {
  avgRps: number;
  peakRps: number;
  peakConcurrency: number;
  peakEgressMbps: number;
  retainedStorageGb: number;
}

export function estimateCapacity(input: CapacityInputs): CapacityResult {
  const avgRps = (Math.max(0, input.dau) * Math.max(0, input.requestsPerUserPerDay)) / 86_400;
  const peakRps = avgRps * Math.max(1, input.peakMultiplier);
  const serviceSec = Math.max(0, input.avgServiceMs) / 1000;
  const peakConcurrency = peakRps * serviceSec; // Little's Law: L = lambda * W
  const peakEgressMbps = (peakRps * Math.max(0, input.avgResponseKb) * 8) / 1000; // decimal Mbps
  const retainedStorageGb =
    Math.max(0, input.storagePerDayGb) *
    Math.max(1, input.retentionDays) *
    Math.max(1, input.replicationFactor);
  return { avgRps, peakRps, peakConcurrency, peakEgressMbps, retainedStorageGb };
}

export function amdahlSpeedup(parallelFraction: number, cores: number): number {
  const p = Math.min(1, Math.max(0, parallelFraction));
  const n = Math.max(1, cores);
  return 1 / ((1 - p) + p / n);
}

export function fanOutTailProb(singleCallSlowProb: number, parallelCalls: number): number {
  const t = Math.min(1, Math.max(0, singleCallSlowProb));
  const k = Math.max(1, Math.floor(parallelCalls));
  return 1 - (1 - t) ** k;
}

export function computePercentiles(samples: number[]) {
  if (!samples.length) return { mean: 0, p50: 0, p90: 0, p95: 0, p99: 0, p999: 0 };
  const sorted = [...samples].sort((a, b) => a - b);
  const pick = (p: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))];
  const mean = sorted.reduce((s, v) => s + v, 0) / sorted.length;
  return { mean, p50: pick(50), p90: pick(90), p95: pick(95), p99: pick(99), p999: pick(99.9) };
}

export function simulateQueue(arrivalRps: number, serviceRps: number, maxQueue: number, ticks: number) {
  let queue = 0;
  let shed = 0;
  let served = 0;
  for (let i = 0; i < ticks; i++) {
    queue += Math.max(0, arrivalRps);
    const processed = Math.min(queue, Math.max(0, serviceRps));
    queue -= processed;
    served += processed;
    if (queue > maxQueue) {
      shed += queue - maxQueue;
      queue = maxQueue;
    }
  }
  return { finalQueue: queue, served, shed };
}
