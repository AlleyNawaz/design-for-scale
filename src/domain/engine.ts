import { NODE_CATALOG } from './catalog';
import {
  formatBandwidthMbps,
  formatCount,
  formatLatency,
  formatPercent,
  formatRps,
  formatSlaPercent,
  formatStorageGb,
} from './format';
import type { Blueprint, CapacityInputs, TopologyNode } from './schema';

const SECONDS_PER_DAY = 86_400;
const DAYS_PER_YEAR = 365;
const BYTES_PER_KB = 1_000;
const GB_IN_KB = 1_000_000;

export interface FormulaBreakdown {
  id: string;
  label: string;
  expression: string;
  result: string;
  detail: string;
}

export interface YearlyStoragePoint {
  year: string;
  rawGb: number;
  replicatedGb: number;
  cacheGb: number;
}

export interface CostBreakdownItem {
  category: string;
  monthlyUsd: number;
  detail: string;
}

export interface CapacityResult {
  totalDailyRequests: number;
  avgRps: number;
  readRps: number;
  writeRps: number;
  peakRps: number;
  peakReadRps: number;
  peakWriteRps: number;
  originReadRps: number;
  ingressMbps: number;
  egressMbps: number;
  dailyWriteGb: number;
  annualStorageGb: number;
  totalStorageGb: number;
  cacheRamGb: number;
  formulas: FormulaBreakdown[];
  yearlyProjection: YearlyStoragePoint[];
  costBreakdown: CostBreakdownItem[];
  totalMonthlyCost: number;
  annualDowntimeMinutes: number;
}

export function computeCapacity(
  inputs: CapacityInputs,
  targetSla = 99.95,
  nodes: TopologyNode[] = [],
): CapacityResult {
  const totalDailyRequests = inputs.dau * inputs.requestsPerUserPerDay;
  const avgRps = totalDailyRequests / SECONDS_PER_DAY;
  const readFraction = inputs.readPercent / 100;
  const writeFraction = 1 - readFraction;

  const readRps = avgRps * readFraction;
  const writeRps = avgRps * writeFraction;
  const peakRps = avgRps * inputs.peakMultiplier;
  const peakReadRps = peakRps * readFraction;
  const peakWriteRps = peakRps * writeFraction;

  // Reads that miss the cache layer and hit origin storage/replicas
  const cacheMissFraction = 1 - inputs.cacheHitPercent / 100;
  const originReadRps = peakReadRps * cacheMissFraction;

  // Network throughput at peak traffic (KB/s -> Mbps using 8 bits/byte)
  const ingressMbps = (peakRps * inputs.avgRequestKb * BYTES_PER_KB * 8) / 1_000_000;
  const egressMbps = (peakRps * inputs.avgResponseKb * BYTES_PER_KB * 8) / 1_000_000;

  // Storage math: daily writes * compressed record size * replication factor
  const dailyWrites = totalDailyRequests * writeFraction;
  const rawDailyWriteGb = (dailyWrites * inputs.writeRecordKb * inputs.compressionRatio) / GB_IN_KB;
  const dailyWriteGb = rawDailyWriteGb * inputs.replicationFactor;
  const annualStorageGb = dailyWriteGb * DAYS_PER_YEAR;
  const totalStorageGb = annualStorageGb * inputs.retentionYears;

  // Working set cache estimate: daily read payload * workingSetPercent
  const dailyReadGb = (totalDailyRequests * readFraction * inputs.avgResponseKb) / GB_IN_KB;
  const cacheRamGb = Math.max(
    inputs.dau > 0 ? 0.5 : 0,
    dailyReadGb * (inputs.workingSetPercent / 100),
  );

  const horizonYears = Math.max(1, Math.ceil(inputs.retentionYears));
  const projectionSteps = Math.min(horizonYears, 10);
  const yearlyProjection: YearlyStoragePoint[] = Array.from({ length: projectionSteps }, (_, i) => {
    const yearIndex = i + 1;
    const rawGb = rawDailyWriteGb * DAYS_PER_YEAR * yearIndex;
    return {
      year: `Y${yearIndex}`,
      rawGb: Number(rawGb.toFixed(2)),
      replicatedGb: Number((rawGb * inputs.replicationFactor).toFixed(2)),
      cacheGb: Number(cacheRamGb.toFixed(2)),
    };
  });

  // Transparent monthly infrastructure estimate derived from topology + capacity
  const computeCost = nodes.reduce((sum, n) => {
    const entry = NODE_CATALOG[n.kind];
    return sum + n.replicas * entry.monthlyCostPerReplica * (n.multiAz ? 1.15 : 1);
  }, 0);

  const storageCost = totalStorageGb * 0.095; // blended SSD + backup GB-month
  const cacheCost = cacheRamGb * 3.8; // managed in-memory RAM GB-month
  const egressMonthlyGb = ((egressMbps / 8) * SECONDS_PER_DAY * 30 * 0.35) / 1000;
  const networkCost = egressMonthlyGb * 0.06;

  const costBreakdown: CostBreakdownItem[] = [
    {
      category: 'Compute & Nodes',
      monthlyUsd: Math.round(computeCost),
      detail: `${formatCount(nodes.length, 'node')} (includes 1.15× multi-AZ overhead where enabled)`,
    },
    {
      category: 'Persistent Storage',
      monthlyUsd: Math.round(storageCost),
      detail: `${formatStorageGb(totalStorageGb)} @ $0.095 / GB-month blended`,
    },
    {
      category: 'Cache Memory',
      monthlyUsd: Math.round(cacheCost),
      detail: `${formatStorageGb(cacheRamGb)} RAM @ $3.80 / GB-month`,
    },
    {
      category: 'Network Egress',
      monthlyUsd: Math.round(networkCost),
      detail: `${formatStorageGb(egressMonthlyGb)}/mo @ $0.06 / GB (35% peak duty cycle)`,
    },
  ];

  const totalMonthlyCost = costBreakdown.reduce((sum, item) => sum + item.monthlyUsd, 0);

  const annualMinutes = 365 * 24 * 60;
  const annualDowntimeMinutes = annualMinutes * ((100 - targetSla) / 100);

  const formulas: FormulaBreakdown[] = [
    {
      id: 'avg-rps',
      label: 'Average RPS',
      expression: `(${formatCount(inputs.dau, 'user')} × ${inputs.requestsPerUserPerDay}) ÷ 86,400s`,
      result: formatRps(avgRps),
      detail: 'Sustained baseline request rate spread evenly across 24 hours.',
    },
    {
      id: 'peak-rps',
      label: 'Peak RPS',
      expression: `${formatRps(avgRps)} × ${inputs.peakMultiplier}× spike`,
      result: formatRps(peakRps),
      detail: `Split into ${formatRps(peakReadRps)} reads and ${formatRps(peakWriteRps)} writes.`,
    },
    {
      id: 'origin-reads',
      label: 'Origin Read Load',
      expression: `${formatRps(peakReadRps)} × (1 − ${formatPercent(inputs.cacheHitPercent)})`,
      result: formatRps(originReadRps),
      detail: 'Reads bypassing cache that must be served by databases or replicas.',
    },
    {
      id: 'bandwidth',
      label: 'Peak Bandwidth',
      expression: `${formatRps(peakRps)} × (${inputs.avgRequestKb} / ${inputs.avgResponseKb} KB) × 8`,
      result: `${formatBandwidthMbps(ingressMbps)} in / ${formatBandwidthMbps(egressMbps)} out`,
      detail: 'Wire-level throughput assuming uniform average payload sizes.',
    },
    {
      id: 'storage',
      label: `${inputs.retentionYears}-Year Storage`,
      expression: `${formatStorageGb(rawDailyWriteGb)}/day × 365 × ${inputs.retentionYears}y × ${inputs.replicationFactor}×`,
      result: formatStorageGb(totalStorageGb),
      detail: `Includes ${formatPercent(inputs.compressionRatio * 100, 0)} compression ratio and ${inputs.replicationFactor}× replication.`,
    },
    {
      id: 'cache',
      label: 'Cache Working Set',
      expression: `${formatStorageGb(dailyReadGb)}/day reads × ${formatPercent(inputs.workingSetPercent, 0)}`,
      result: formatStorageGb(cacheRamGb),
      detail: 'Memory target to hold the hot working set without evictions.',
    },
  ];

  return {
    totalDailyRequests,
    avgRps,
    readRps,
    writeRps,
    peakRps,
    peakReadRps,
    peakWriteRps,
    originReadRps,
    ingressMbps,
    egressMbps,
    dailyWriteGb,
    annualStorageGb,
    totalStorageGb,
    cacheRamGb,
    formulas,
    yearlyProjection,
    costBreakdown,
    totalMonthlyCost,
    annualDowntimeMinutes,
  };
}

export type HealthStatus = 'ok' | 'warn' | 'danger';

export interface NodeMetrics {
  nodeId: string;
  loadRps: number;
  effectiveCapacityRps: number;
  utilization: number;
  status: HealthStatus;
  isSpof: boolean;
  isOrphan: boolean;
  onCriticalPath: boolean;
}

export interface DiagnosticFinding {
  id: string;
  severity: 'danger' | 'warn' | 'info';
  title: string;
  description: string;
  remediation: string;
  nodeId?: string;
}

export interface TopologyAnalysis {
  nodeMetrics: Record<string, NodeMetrics>;
  edgeLoads: Record<string, number>;
  criticalPathNodeIds: string[];
  criticalPathLatencyMs: number;
  compositeAvailabilityPct: number;
  overloadedCount: number;
  spofCount: number;
  orphanCount: number;
  findings: DiagnosticFinding[];
}

export function analyzeTopology(
  blueprint: Blueprint,
  capacity: CapacityResult,
): TopologyAnalysis {
  const nodeMap = new Map(blueprint.nodes.map((n) => [n.id, n]));
  const outgoing = new Map<string, typeof blueprint.edges>();
  const incomingCount = new Map<string, number>();

  for (const node of blueprint.nodes) {
    outgoing.set(node.id, []);
    incomingCount.set(node.id, 0);
  }

  for (const edge of blueprint.edges) {
    if (!nodeMap.has(edge.sourceId) || !nodeMap.has(edge.targetId)) continue;
    outgoing.get(edge.sourceId)?.push(edge);
    incomingCount.set(edge.targetId, (incomingCount.get(edge.targetId) ?? 0) + 1);
  }

  // Entry nodes: prefer explicit 'client', otherwise nodes with no incoming edges
  const explicitClients = blueprint.nodes.filter((n) => n.kind === 'client');
  const rootNodes =
    explicitClients.length > 0
      ? explicitClients
      : blueprint.nodes.filter((n) => (incomingCount.get(n.id) ?? 0) === 0);

  const nodeLoads = new Map<string, number>();
  const edgeLoads: Record<string, number> = {};
  const reachable = new Set<string>();

  // Propagate peak RPS through DAG with bounded cycle protection
  const queue: Array<{ id: string; rps: number; depth: number }> = [];
  const loadPerRoot = rootNodes.length > 0 ? capacity.peakRps / rootNodes.length : 0;

  for (const root of rootNodes) {
    reachable.add(root.id);
    nodeLoads.set(root.id, loadPerRoot);
    queue.push({ id: root.id, rps: loadPerRoot, depth: 0 });
  }

  const MAX_DEPTH = 24;
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.depth >= MAX_DEPTH) continue;

    const currentNode = nodeMap.get(current.id);
    if (!currentNode) continue;

    const edges = outgoing.get(current.id) ?? [];
    for (const edge of edges) {
      let forwarded = current.rps * edge.trafficShare;
      // Cache nodes absorb hit% for read-facing downstream stores
      const targetNode = nodeMap.get(edge.targetId);
      if (
        currentNode.kind === 'cache' &&
        targetNode &&
        (targetNode.kind === 'database' || targetNode.kind === 'replica')
      ) {
        forwarded = forwarded * (1 - blueprint.capacity.cacheHitPercent / 100);
      }

      edgeLoads[edge.id] = (edgeLoads[edge.id] ?? 0) + forwarded;
      nodeLoads.set(edge.targetId, (nodeLoads.get(edge.targetId) ?? 0) + forwarded);

      if (!reachable.has(edge.targetId) || current.depth < 6) {
        reachable.add(edge.targetId);
        // Propagate only once per depth step if no cycles; skip self-loops
        if (edge.targetId !== current.id && current.depth < 12) {
          queue.push({ id: edge.targetId, rps: forwarded, depth: current.depth + 1 });
        }
      }
    }
  }

  // Compute longest synchronous latency path (critical path) with memoized DFS + cycle set
  const visiting = new Set<string>();
  const memo = new Map<string, { latency: number; path: string[] }>();

  function longestSyncPath(nodeId: string): { latency: number; path: string[] } {
    if (memo.has(nodeId)) return memo.get(nodeId)!;
    if (visiting.has(nodeId)) return { latency: 0, path: [] };

    const node = nodeMap.get(nodeId);
    if (!node) return { latency: 0, path: [] };

    visiting.add(nodeId);
    let bestChild = { latency: 0, path: [] as string[] };
    for (const edge of outgoing.get(nodeId) ?? []) {
      if (!edge.sync) continue;
      const candidate = longestSyncPath(edge.targetId);
      if (candidate.latency > bestChild.latency) {
        bestChild = candidate;
      }
    }
    visiting.delete(nodeId);

    const result = {
      latency: node.latencyMs + bestChild.latency,
      path: [nodeId, ...bestChild.path],
    };
    memo.set(nodeId, result);
    return result;
  }

  let bestPath = { latency: 0, path: [] as string[] };
  for (const root of rootNodes) {
    const candidate = longestSyncPath(root.id);
    if (candidate.latency > bestPath.latency) {
      bestPath = candidate;
    }
  }
  const criticalPathSet = new Set(bestPath.path);

  // Composite availability along critical path accounting for replica redundancy
  let compositeAvailability = 1;
  for (const nodeId of bestPath.path) {
    const node = nodeMap.get(nodeId);
    if (!node || node.kind === 'client') continue;
    const singleFailure = 1 - node.availability;
    // Active-active replicas cut node outage probability, capped by AZ correlation if single-AZ
    const effectiveNodeAvail = node.multiAz
      ? 1 - Math.pow(singleFailure, Math.min(node.replicas, 3))
      : 1 - Math.max(singleFailure * 0.85, 0.0005);
    compositeAvailability *= effectiveNodeAvail;
  }
  const compositeAvailabilityPct = Math.min(99.999, compositeAvailability * 100);

  const nodeMetrics: Record<string, NodeMetrics> = {};
  const findings: DiagnosticFinding[] = [];
  let overloadedCount = 0;
  let spofCount = 0;
  let orphanCount = 0;

  for (const node of blueprint.nodes) {
    const loadRps = nodeLoads.get(node.id) ?? 0;
    const effectiveCapacityRps = node.replicas * node.maxRpsPerReplica;
    const utilization =
      node.kind === 'client' || effectiveCapacityRps === 0 ? 0 : loadRps / effectiveCapacityRps;
    const isOrphan = rootNodes.length > 0 && !reachable.has(node.id);
    const isSpof =
      node.kind !== 'client' &&
      criticalPathSet.has(node.id) &&
      (node.replicas < 2 || !node.multiAz);

    let status: HealthStatus = 'ok';
    if (utilization >= 0.9 || isSpof) {
      status = 'danger';
    } else if (utilization >= 0.7 || isOrphan) {
      status = 'warn';
    }

    if (utilization >= 0.9) overloadedCount += 1;
    if (isSpof) spofCount += 1;
    if (isOrphan) orphanCount += 1;

    nodeMetrics[node.id] = {
      nodeId: node.id,
      loadRps,
      effectiveCapacityRps,
      utilization,
      status,
      isSpof,
      isOrphan,
      onCriticalPath: criticalPathSet.has(node.id),
    };

    if (utilization >= 0.9) {
      const neededReplicas = Math.ceil(loadRps / (node.maxRpsPerReplica * 0.65));
      findings.push({
        id: `overload-${node.id}`,
        severity: 'danger',
        title: `${node.label} exceeds safe capacity`,
        description: `Projected peak load is ${formatRps(loadRps)} against ${formatRps(effectiveCapacityRps)} total capacity (${formatPercent(utilization * 100, 0)} utilized).`,
        remediation: `Scale ${node.label} from ${node.replicas} to at least ${neededReplicas} replicas or shed read traffic with caching.`,
        nodeId: node.id,
      });
    } else if (utilization >= 0.7) {
      findings.push({
        id: `headroom-${node.id}`,
        severity: 'warn',
        title: `${node.label} headroom is tight`,
        description: `Running at ${formatPercent(utilization * 100, 0)} utilization at peak (${formatRps(loadRps)} / ${formatRps(effectiveCapacityRps)}).`,
        remediation: `Add a buffer replica before traffic spikes or regional failover pushes utilization past 90%.`,
        nodeId: node.id,
      });
    }

    if (isSpof) {
      const reasons: string[] = [];
      if (node.replicas < 2) reasons.push('single instance');
      if (!node.multiAz) reasons.push('single availability zone');
      findings.push({
        id: `spof-${node.id}`,
        severity: 'danger',
        title: `Single point of failure: ${node.label}`,
        description: `On the synchronous critical path with ${reasons.join(' and ')}.`,
        remediation: `Enable multi-AZ deployment and run at least 2 active replicas to eliminate a single-host outage.`,
        nodeId: node.id,
      });
    }

    if (isOrphan) {
      findings.push({
        id: `orphan-${node.id}`,
        severity: 'info',
        title: `${node.label} has no incoming traffic`,
        description: `No path connects an entry node to ${node.label}, so peak load is not reaching it.`,
        remediation: `Connect an upstream edge or remove the node if it is no longer part of this architecture.`,
        nodeId: node.id,
      });
    }
  }

  if (blueprint.nodes.length > 0 && bestPath.latency > blueprint.targetP95Ms) {
    findings.push({
      id: 'latency-budget',
      severity: 'warn',
      title: 'Critical path exceeds latency budget',
      description: `Synchronous chain totals ${formatLatency(bestPath.latency)}, above the ${formatLatency(blueprint.targetP95Ms)} target.`,
      remediation: `Move non-essential steps behind an async queue or serve hot reads from an edge CDN/cache.`,
    });
  }

  if (blueprint.nodes.length > 0 && compositeAvailabilityPct < blueprint.targetSla) {
    findings.push({
      id: 'sla-risk',
      severity: 'danger',
      title: 'Availability below target SLA',
      description: `Compounded critical-path availability is ${formatSlaPercent(compositeAvailabilityPct)}, below the ${formatSlaPercent(blueprint.targetSla)} target.`,
      remediation: `Eliminate single points of failure and increase redundancy across critical synchronous dependencies.`,
    });
  }

  const hasCache = blueprint.nodes.some((n) => n.kind === 'cache');
  if (blueprint.nodes.length > 0 && !hasCache && blueprint.capacity.readPercent >= 75) {
    findings.push({
      id: 'missing-cache',
      severity: 'info',
      title: 'Read-heavy workload without cache tier',
      description: `${formatPercent(blueprint.capacity.readPercent, 0)} of requests are reads, but no in-memory cache node exists in the topology.`,
      remediation: `Add a Redis/Valkey cache node ahead of primary storage to absorb repeated read keys.`,
    });
  }

  // Sort: danger -> warn -> info
  const order = { danger: 0, warn: 1, info: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    nodeMetrics,
    edgeLoads,
    criticalPathNodeIds: bestPath.path,
    criticalPathLatencyMs: bestPath.latency,
    compositeAvailabilityPct,
    overloadedCount,
    spofCount,
    orphanCount,
    findings,
  };
}
