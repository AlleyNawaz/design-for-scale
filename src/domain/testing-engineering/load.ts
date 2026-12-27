import { latencyPercentiles, modelLoadRps } from '@/domain/testing-sim-engines';
import { clampInt, mulberry32 } from './model';

export interface LoadConfig {
  concurrentUsers: number;
  requestRate: number;
  responseLatencyMs: number;
  errorProbability: number;
  resourceCapacity: number;
  durationSec: number;
  seed: number;
}

export function simulateEducationalLoad(config: LoadConfig) {
  const users = clampInt(config.concurrentUsers, 1, 500);
  const rate = clampInt(config.requestRate, 1, 400);
  const latency = clampInt(config.responseLatencyMs, 10, 5000);
  const capacity = clampInt(config.resourceCapacity, 1, 400);
  const duration = clampInt(config.durationSec, 1, 60);
  const errorProbability = Math.min(1, Math.max(0, config.errorProbability));
  const random = mulberry32(config.seed || 1);
  const modeled = modelLoadRps(users, latency, 0);
  const offered = Math.min(rate, modeled.rps);
  const samples: number[] = [];
  let errors = 0;
  let completed = 0;
  const ticks = duration * 4;
  for (let tick = 0; tick < ticks; tick += 1) {
    const arrivals = Math.max(1, Math.round(offered / 4));
    for (let i = 0; i < arrivals; i += 1) {
      const queued = completed + errors > capacity * duration;
      const failed = queued || random() < errorProbability;
      const sample = latency + (queued ? latency : 0) + Math.round(random() * 20);
      samples.push(sample);
      if (failed) errors += 1;
      else completed += 1;
    }
  }
  const percentiles = latencyPercentiles(samples);
  const total = completed + errors;
  return {
    simulated: true as const,
    label: 'Simulated educational load. These numbers are not a benchmark.',
    offeredRps: Number(offered.toFixed(2)),
    completed,
    errors,
    errorRatePct: total === 0 ? 0 : Number(((errors / total) * 100).toFixed(1)),
    throughputRps: Number((completed / duration).toFixed(2)),
    percentiles,
    averageMs: samples.length === 0 ? 0 : Number((samples.reduce((sum, item) => sum + item, 0) / samples.length).toFixed(1)),
    saturated: offered > capacity,
  };
}
