export const ALGORITHM_MODEL_NAME = 'dfs-algo-v1';

export const ALGORITHM_SIMULATION_LABEL =
  'Educational dfs-algo-v1 model. This is not a host compiler, a production index, or a measured benchmark.';

export const ALGORITHM_LIMITS = {
  maxArrayLength: 24,
  maxValue: 99,
  maxGraphNodes: 10,
  maxStringLength: 48,
  maxHashCapacity: 16,
  maxTreeKeys: 16,
  maxDpDimension: 12,
  maxTraceSteps: 400,
} as const;

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

export function parseIntList(raw: string, maxLength: number = ALGORITHM_LIMITS.maxArrayLength): number[] {
  const values = raw
    .split(/[,\s]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => Number(part));
  if (values.some((value) => !Number.isInteger(value))) {
    throw new Error('Enter integers separated by commas.');
  }
  if (values.length > maxLength) {
    throw new Error(`Use at most ${maxLength} values so the laboratory stays responsive.`);
  }
  return values;
}
