/** Labeled memory-hierarchy cost model. Latencies are educational assumptions. */

import { HARDWARE_LATENCY_LABEL } from './model';

export interface HierarchyLatencies {
  register: number;
  l1: number;
  l2: number;
  l3: number;
  ram: number;
  storage: number;
}

export const DEFAULT_HIERARCHY_LATENCIES: HierarchyLatencies = {
  register: 1,
  l1: 4,
  l2: 12,
  l3: 40,
  ram: 200,
  storage: 100000,
};

export interface HierarchyAccess {
  address: number;
  level: keyof HierarchyLatencies;
  cost: number;
}

export interface HierarchyResult {
  ok: boolean;
  error: string | null;
  label: string;
  pattern: 'sequential' | 'random';
  accesses: HierarchyAccess[];
  totalCost: number;
  averageCost: number;
}

export function estimateHierarchy(
  pattern: 'sequential' | 'random',
  count: number,
  latencies: HierarchyLatencies = DEFAULT_HIERARCHY_LATENCIES,
): HierarchyResult {
  if (!Number.isInteger(count) || count < 1 || count > 32) {
    return { ok: false, error: 'Use 1 to 32 accesses.', label: HARDWARE_LATENCY_LABEL, pattern, accesses: [], totalCost: 0, averageCost: 0 };
  }
  const values = Object.values(latencies);
  if (values.some((value) => !Number.isFinite(value) || value <= 0)) {
    return { ok: false, error: 'Every latency must be a positive number.', label: HARDWARE_LATENCY_LABEL, pattern, accesses: [], totalCost: 0, averageCost: 0 };
  }
  const accesses: HierarchyAccess[] = [];
  for (let i = 0; i < count; i += 1) {
    const address = pattern === 'sequential' ? i * 8 : (i * 97) % 256;
    let level: keyof HierarchyLatencies = 'ram';
    if (pattern === 'sequential') {
      if (i === 0) level = 'l1';
      else if (i < 4) level = 'l1';
      else if (i < 8) level = 'l2';
      else level = 'l3';
    } else {
      level = i % 5 === 0 ? 'ram' : i % 3 === 0 ? 'l3' : 'l2';
    }
    accesses.push({ address, level, cost: latencies[level] });
  }
  const totalCost = accesses.reduce((sum, item) => sum + item.cost, 0);
  return {
    ok: true,
    error: null,
    label: HARDWARE_LATENCY_LABEL,
    pattern,
    accesses,
    totalCost,
    averageCost: Number((totalCost / count).toFixed(2)),
  };
}
