export function estimateCapacityQuick(input: {
  dau: number;
  reqPerUser: number;
  readPct: number;
  peakFactor: number;
  recordKb: number;
  retentionYears: number;
  replicas: number;
  avgRespKb: number;
  cacheHitPct: number;
}) {
  const dailyReq = Math.max(0, input.dau) * Math.max(0, input.reqPerUser);
  const avgRps = dailyReq / 86_400;
  const peakRps = avgRps * Math.max(1, input.peakFactor);
  const readFrac = Math.min(100, Math.max(0, input.readPct)) / 100;
  const writeFrac = 1 - readFrac;
  const originReadRps = peakRps * readFrac * (1 - Math.min(99.9, Math.max(0, input.cacheHitPct)) / 100);
  const dailyWriteGb = (dailyReq * writeFrac * Math.max(0, input.recordKb)) / 1_000_000;
  const totalStorageTb = (dailyWriteGb * 365 * Math.max(0.25, input.retentionYears) * Math.max(1, input.replicas)) / 1000;
  const peakEgressMbps = (peakRps * Math.max(0, input.avgRespKb) * 8) / 1000;
  return {
    dailyReq: Math.round(dailyReq),
    avgRps: Number(avgRps.toFixed(1)),
    peakRps: Number(peakRps.toFixed(1)),
    originReadRps: Number(originReadRps.toFixed(1)),
    dailyWriteGb: Number(dailyWriteGb.toFixed(2)),
    totalStorageTb: Number(totalStorageTb.toFixed(3)),
    peakEgressMbps: Number(peakEgressMbps.toFixed(1)),
  };
}

export function evaluateQuorum(n: number, r: number, w: number) {
  const safeN = Math.max(1, Math.round(n));
  const safeR = Math.max(1, Math.min(safeN, Math.round(r)));
  const safeW = Math.max(1, Math.min(safeN, Math.round(w)));
  const strongOverlap = safeR + safeW > safeN;
  const writeTolerableFailures = safeN - safeW;
  const readTolerableFailures = safeN - safeR;
  return {
    n: safeN,
    r: safeR,
    w: safeW,
    strongOverlap,
    writeTolerableFailures,
    readTolerableFailures,
    summary: strongOverlap
      ? `Strong read/write overlap (R+W=${safeR + safeW} > N=${safeN}): tolerates ${writeTolerableFailures} down for writes and ${readTolerableFailures} for reads.`
      : `Eventual consistency risk (R+W=${safeR + safeW} <= N=${safeN}): stale reads possible without overlap.`,
  };
}

export function simulateTokenBucket(capacity: number, refillPerSec: number, incomingRps: number, seconds: number) {
  let tokens = Math.max(1, capacity);
  let allowed = 0;
  let throttled = 0;
  const steps = Math.max(1, Math.min(60, Math.round(seconds)));
  for (let s = 0; s < steps; s += 1) {
    tokens = Math.min(capacity, tokens + (s === 0 ? 0 : refillPerSec));
    const take = Math.min(tokens, incomingRps);
    allowed += take;
    throttled += Math.max(0, incomingRps - take);
    tokens -= take;
  }
  return {
    allowed: Math.round(allowed),
    throttled: Math.round(throttled),
    allowPct: Number(((allowed / Math.max(1, allowed + throttled)) * 100).toFixed(1)),
    remainingTokens: Number(tokens.toFixed(1)),
  };
}

export function simulateCacheStampede(concurrentMisses: number, dbLatencyMs: number, coalesced: boolean) {
  const safeMisses = Math.max(1, Math.round(concurrentMisses));
  const dbQueries = coalesced ? 1 : safeMisses;
  const estimatedDbQueueMs = coalesced ? dbLatencyMs : Math.round(dbLatencyMs * Math.max(1, safeMisses / 8));
  return {
    dbQueries,
    estimatedDbQueueMs,
    reductionPct: coalesced ? Number((((safeMisses - 1) / safeMisses) * 100).toFixed(1)) : 0,
  };
}

export function simulateFanoutCost(followers: number, postsPerDay: number, threshold: number) {
  const isCelebrity = followers >= threshold;
  const strategy = isCelebrity ? 'Fan-out on Read (Pull)' : 'Fan-out on Write (Push)';
  const writeFanoutOpsPerDay = isCelebrity ? postsPerDay : followers * postsPerDay;
  const readMergeSources = isCelebrity ? 1 : 0;
  return {
    strategy,
    writeFanoutOpsPerDay,
    readMergeSources,
    note: isCelebrity
      ? `Account exceeds threshold (${threshold.toLocaleString()}): skip push inbox writes and merge on read.`
      : 'Normal account: push post ID asynchronously into active follower timelines.',
  };
}

export function computeSerialAvailability(nodeAvailPcts: number[]) {
  const combined = nodeAvailPcts.reduce((acc, pct) => acc * (Math.min(100, Math.max(0, pct)) / 100), 1);
  const pct = combined * 100;
  const downtimeMinPerMonth = ((100 - pct) / 100) * 30 * 24 * 60;
  return {
    combinedPct: Number(pct.toFixed(4)),
    downtimeMinPerMonth: Number(downtimeMinPerMonth.toFixed(1)),
  };
}

export function computeConsistentHashDistribution(nodes: string[], virtualNodes: number, keys: number) {
  if (nodes.length === 0) return { minSharePct: 0, maxSharePct: 0, skewRatio: 0 };
  const ring: Array<{ hash: number; node: string }> = [];
  const fnv1a = (str: string) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  for (const node of nodes) {
    for (let v = 0; v < Math.max(1, virtualNodes); v += 1) {
      ring.push({ hash: fnv1a(`${node}#${v}`), node });
    }
  }
  ring.sort((a, b) => a.hash - b.hash);
  const counts = new Map<string, number>();
  for (const n of nodes) counts.set(n, 0);
  for (let k = 0; k < Math.max(1, keys); k += 1) {
    const kh = fnv1a(`key:${k}`);
    let chosen = ring[0].node;
    for (const slot of ring) {
      if (slot.hash >= kh) {
        chosen = slot.node;
        break;
      }
    }
    counts.set(chosen, (counts.get(chosen) ?? 0) + 1);
  }
  const shares = [...counts.values()].map((c) => (c / Math.max(1, keys)) * 100);
  const minSharePct = Number(Math.min(...shares).toFixed(1));
  const maxSharePct = Number(Math.max(...shares).toFixed(1));
  return {
    minSharePct,
    maxSharePct,
    skewRatio: minSharePct > 0 ? Number((maxSharePct / minSharePct).toFixed(2)) : 0,
  };
}

export function evaluateGeohashPrecision(precision: number) {
  const table: Record<number, { cellWidth: string; cellHeight: string; useCase: string }> = {
    3: { cellWidth: '156 km', cellHeight: '156 km', useCase: 'Country/state coarse sharding' },
    4: { cellWidth: '39.1 km', cellHeight: '19.5 km', useCase: 'Metropolitan dispatch region' },
    5: { cellWidth: '4.89 km', cellHeight: '4.89 km', useCase: 'Neighborhood nearby search' },
    6: { cellWidth: '1.22 km', cellHeight: '0.61 km', useCase: 'Delivery zone & rider clustering' },
    7: { cellWidth: '153 m', cellHeight: '153 m', useCase: 'Street block pickup geofence' },
    8: { cellWidth: '38.2 m', cellHeight: '19.1 m', useCase: 'Building entrance accuracy' },
  };
  const clamped = Math.min(8, Math.max(3, Math.round(precision)));
  return { precision: clamped, ...table[clamped] };
}

export function scoreInterviewRubric(scores: Record<string, number>) {
  const vals = Object.values(scores);
  const sum = vals.reduce((a, b) => a + b, 0);
  const max = vals.length * 4 || 1;
  const pct = Math.round((sum / max) * 100);
  let level = 'Needs practice';
  if (pct >= 85) level = 'Strong Senior / Staff signal';
  else if (pct >= 68) level = 'Solid Hire signal';
  else if (pct >= 50) level = 'Developing signal';
  return { sum, max, pct, level };
}

export function runGenericSdLab(labNumber: number, primary: number, secondary: number) {
  if (labNumber >= 5 && labNumber <= 10) {
    const cap = estimateCapacityQuick({
      dau: primary * 100_000,
      reqPerUser: Math.max(1, secondary),
      readPct: 85,
      peakFactor: 3,
      recordKb: 2,
      retentionYears: 3,
      replicas: 3,
      avgRespKb: 6,
      cacheHitPct: 80,
    });
    return {
      metric: `${cap.peakRps.toLocaleString()} peak RPS`,
      secondaryMetric: `${cap.totalStorageTb} TB (3yr, 3x)`,
      detail: `Daily req: ${cap.dailyReq.toLocaleString()} | Origin read RPS: ${cap.originReadRps.toLocaleString()} | Egress: ${cap.peakEgressMbps.toLocaleString()} Mbps.`,
    };
  }
  if (labNumber === 18) {
    const s = simulateCacheStampede(Math.max(10, primary * 10), Math.max(5, secondary), true);
    return {
      metric: `${s.dbQueries} DB query (coalesced)`,
      secondaryMetric: `${s.reductionPct}% DB load cut`,
      detail: `Request coalescing collapses ${Math.max(10, primary * 10)} concurrent misses into 1 origin read (${s.estimatedDbQueueMs} ms).`,
    };
  }
  if (labNumber === 20) {
    const tb = simulateTokenBucket(Math.max(10, primary * 5), Math.max(5, secondary), Math.max(10, primary * 8), 5);
    return {
      metric: `${tb.allowPct}% allowed`,
      secondaryMetric: `${tb.throttled} throttled`,
      detail: `Over 5s burst: ${tb.allowed} accepted, ${tb.throttled} rejected (HTTP 429), ${tb.remainingTokens} tokens left.`,
    };
  }
  if (labNumber === 24) {
    const n = Math.max(3, Math.min(7, Math.round(primary / 10) || 3));
    const r = Math.max(1, Math.min(n, Math.round(secondary / 10) || 2));
    const w = Math.max(1, Math.min(n, n - r + 1));
    const q = evaluateQuorum(n, r, w);
    return {
      metric: `N=${q.n} R=${q.r} W=${q.w}`,
      secondaryMetric: q.strongOverlap ? 'Strong overlap' : 'Eventual risk',
      detail: q.summary,
    };
  }
  if (labNumber === 26) {
    const ch = computeConsistentHashDistribution(['node-a', 'node-b', 'node-c', 'node-d'], Math.max(1, secondary * 10), 4000);
    return {
      metric: `${ch.skewRatio}x skew ratio`,
      secondaryMetric: `${ch.minSharePct}% - ${ch.maxSharePct}% share`,
      detail: `4 nodes with ${Math.max(1, secondary * 10)} vnodes each distribute 4,000 keys smoothly.`,
    };
  }
  if (labNumber === 37) {
    const f = simulateFanoutCost(primary * 10_000, Math.max(1, secondary), 50_000);
    return {
      metric: f.strategy,
      secondaryMetric: `${f.writeFanoutOpsPerDay.toLocaleString()} write ops/day`,
      detail: f.note,
    };
  }
  if (labNumber === 42) {
    const g = evaluateGeohashPrecision(Math.min(8, Math.max(3, Math.round(primary / 5) || 5)));
    return {
      metric: `Geohash p${g.precision}`,
      secondaryMetric: `${g.cellWidth} x ${g.cellHeight}`,
      detail: `Best suited for: ${g.useCase}.`,
    };
  }
  const avail = computeSerialAvailability([99.9, Math.min(99.99, Math.max(95, 98 + primary * 0.04)), Math.min(99.99, Math.max(95, 98.5 + secondary * 0.03))]);
  return {
    metric: `${avail.combinedPct}% composite avail`,
    secondaryMetric: `${avail.downtimeMinPerMonth} min/mo down`,
    detail: `Deterministic simulation combining load factor (${primary}) and safety margin (${secondary}) under illustrative assumptions.`,
  };
}
