/** Shared labels and bounds for the Step 50 teaching models. */

export const HARDWARE_SIMULATION_LABEL =
  'Educational simulation. This is not a real CPU, cache, GPU, DMA controller, or FPGA.';

export const HARDWARE_LATENCY_LABEL =
  'Latency and bandwidth numbers are configurable educational assumptions, not measurements from this machine.';

export const HARDWARE_ISA_NAME = 'dfs-cpu-v1';

export const HARDWARE_LIMITS = {
  maxRegisterIndex: 3,
  dataMemoryWords: 16,
  instructionSlots: 16,
  maxCacheCapacityBytes: 256,
  maxAccesses: 32,
  maxCores: 4,
  maxWarpThreads: 8,
} as const;

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

export function isPowerOfTwo(value: number): boolean {
  return Number.isInteger(value) && value > 0 && (value & (value - 1)) === 0;
}
