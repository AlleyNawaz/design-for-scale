/** Simplified GPU execution model. Not a real GPU or benchmark. */

export interface GpuThread {
  id: number;
  path: 'A' | 'B';
  active: boolean;
}

export interface GpuResult {
  ok: boolean;
  error: string | null;
  warpSize: number;
  threads: GpuThread[];
  divergent: boolean;
  cycles: number;
  transferCost: number;
  computeCost: number;
  note: string;
}

export function simulateGpu(threadCount: number, splitAt: number, transferUnits = 20, computeUnits = 4): GpuResult {
  if (!Number.isInteger(threadCount) || threadCount < 2 || threadCount > 8) {
    return { ok: false, error: 'Use 2 to 8 teaching threads.', warpSize: 0, threads: [], divergent: false, cycles: 0, transferCost: 0, computeCost: 0, note: '' };
  }
  if (!Number.isInteger(splitAt) || splitAt < 0 || splitAt > threadCount) {
    return { ok: false, error: 'Split point must be inside the thread group.', warpSize: 0, threads: [], divergent: false, cycles: 0, transferCost: 0, computeCost: 0, note: '' };
  }
  const threads = Array.from({ length: threadCount }, (_, id) => ({
    id,
    path: id < splitAt ? ('A' as const) : ('B' as const),
    active: true,
  }));
  const divergent = splitAt > 0 && splitAt < threadCount;
  const cycles = divergent ? computeUnits * 2 : computeUnits;
  return {
    ok: true,
    error: null,
    warpSize: threadCount,
    threads,
    divergent,
    cycles,
    transferCost: transferUnits,
    computeCost: cycles,
    note: divergent
      ? 'The warp diverged. Path A and path B run in separate serialized steps. Transfer cost is an educational assumption.'
      : 'Every thread took the same path. Transfer cost is an educational assumption, not a measured PCIe timing.',
  };
}
