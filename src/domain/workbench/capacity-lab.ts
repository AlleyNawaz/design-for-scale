import type { Blueprint } from '../schema';
import { computeCapacity } from '../engine';
import { readNumber } from './config';

export interface CapacityLabResult {
  requestsPerSecond: number;
  averageServiceMs: number;
  concurrency: number;
  throughputRps: number;
  queueGrowthPerSec: number;
  bandwidthMbps: number;
  storageGrowthGbPerDay: number;
  bottleneck: string;
  littleLaw: string;
  assumptions: string[];
  theoretical: true;
}

export function simulateCapacity(
  blueprint: Blueprint,
  overrides: {
    rps?: number;
    processingMs?: number;
    workers?: number;
    cacheHitPercent?: number;
    readPercent?: number;
  } = {},
): CapacityLabResult {
  const capacity = computeCapacity(blueprint.capacity, blueprint.targetSla, blueprint.nodes);
  const rps = overrides.rps ?? capacity.peakRps;
  const processingMs =
    overrides.processingMs ??
    (blueprint.nodes.filter((node) => node.kind === 'service').reduce((sum, node) => sum + node.latencyMs, 0) || 20);
  const workers =
    overrides.workers ??
    (blueprint.nodes.filter((node) => node.kind === 'service' || node.kind === 'worker').reduce((sum, node) => sum + node.replicas, 0) || 1);
  const serviceRps = workers * (1000 / Math.max(1, processingMs));
  const concurrency = rps * (processingMs / 1000);
  const queueGrowthPerSec = Math.max(0, rps - serviceRps);
  const db = blueprint.nodes.find((node) => node.kind === 'database');
  const cacheHit = overrides.cacheHitPercent ?? blueprint.capacity.cacheHitPercent;
  const originRead = rps * ((overrides.readPercent ?? blueprint.capacity.readPercent) / 100) * (1 - cacheHit / 100);
  const dbCapacity = db ? db.replicas * db.maxRpsPerReplica : 0;
  const connectionLimit = db ? readNumber(db.config, 'connectionLimit', 200) : 0;

  let bottleneck = 'No single bottleneck is obvious at this load.';
  if (db && originRead > dbCapacity) bottleneck = `${db.label} read capacity`;
  else if (queueGrowthPerSec > 0) bottleneck = 'Application processing capacity';
  else if (db && connectionLimit > 0 && concurrency > connectionLimit) bottleneck = `${db.label} connection pool`;
  else if (capacity.originReadRps > dbCapacity && db) bottleneck = `${db.label} origin reads`;

  return {
    requestsPerSecond: Number(rps.toFixed(2)),
    averageServiceMs: processingMs,
    concurrency: Number(concurrency.toFixed(2)),
    throughputRps: Number(Math.min(rps, serviceRps).toFixed(2)),
    queueGrowthPerSec: Number(queueGrowthPerSec.toFixed(2)),
    bandwidthMbps: Number(capacity.egressMbps.toFixed(2)),
    storageGrowthGbPerDay: Number(capacity.dailyWriteGb.toFixed(3)),
    bottleneck,
    littleLaw: `L = λW = ${rps.toFixed(2)} × ${(processingMs / 1000).toFixed(3)}s = ${concurrency.toFixed(2)} in-flight requests.`,
    assumptions: [
      'Little\'s Law assumes a stable system: average concurrency equals arrival rate times average time in system.',
      'These figures are theoretical educational estimates, not measured production capacity.',
      'Cache hit ratio and processing time are inputs. Changing them changes origin load and concurrency.',
    ],
    theoretical: true,
  };
}
