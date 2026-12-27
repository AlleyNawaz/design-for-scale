/** Shared labels for Step 51 educational distributed-systems models. */

export const DISTRIBUTED_SIMULATION_LABEL =
  'Educational simulation. This model runs in one browser process. It is not a real multi-node cluster, consensus service, or production network.';

export const DISTRIBUTED_REFERENCES_VERIFIED_ON = '2026-12-27';

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

export function majorityOf(count: number): number {
  return Math.floor(Math.max(1, count) / 2) + 1;
}
