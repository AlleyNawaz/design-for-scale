import { clampInt } from './model';

export interface FanOutInput {
  downstream: number;
  perCallSuccess: number;
  perCallLatencyMs: number[];
}

export interface FanOutResult {
  successProbability: number;
  tailLatencyMs: number;
  amplification: number;
  note: string;
}

export function simulateFanOut(input: FanOutInput): FanOutResult {
  const downstream = clampInt(input.downstream, 1, 20);
  const p = Math.min(1, Math.max(0, input.perCallSuccess));
  const latencies = input.perCallLatencyMs.slice(0, downstream);
  while (latencies.length < downstream) latencies.push(latencies[latencies.length - 1] ?? 20);
  const successProbability = p ** downstream;
  const tailLatencyMs = Math.max(...latencies);
  return {
    successProbability: Number(successProbability.toFixed(4)),
    tailLatencyMs,
    amplification: downstream,
    note: 'Assumptions are educational. Success multiplies across independent calls. Tail latency follows the slowest required downstream call.',
  };
}

export function quorumLatency(replicaLatenciesMs: number[], quorum: number): number {
  const sorted = [...replicaLatenciesMs].sort((a, b) => a - b);
  const index = clampInt(quorum, 1, sorted.length) - 1;
  return sorted[index] ?? 0;
}

export function queueDelayMs(arrivalRate: number, serviceRate: number): number {
  if (serviceRate <= arrivalRate) return Number.POSITIVE_INFINITY;
  const utilization = arrivalRate / serviceRate;
  return Number(((utilization / (1 - utilization)) * (1000 / serviceRate)).toFixed(2));
}

export function replicationOverhead(replicas: number, payloadBytes: number): number {
  return Math.max(1, replicas) * Math.max(0, payloadBytes);
}
