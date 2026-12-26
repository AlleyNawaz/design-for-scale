/**
 * Pure deterministic simulation engines for Step 16 Data Engineering,
 * Warehousing, Lakehouse, Spark, Streaming, Orchestration, Quality & Cost labs.
 * Synthetic data only (zero live cloud charges or external DB connections).
 */

/* 1-3. ETL vs ELT Pipeline */
export function runSamplePipeline(mode: 'ETL' | 'ELT', rows: Array<{ id: number; amount: number; valid: boolean }>) {
  const cleaned = rows.filter((r) => r.valid && r.amount >= 0);
  const dedup = [...new Map(cleaned.map((r) => [r.id, r])).values()];
  return {
    mode,
    landedRows: mode === 'ELT' ? rows.length : dedup.length,
    publishedRows: dedup.length,
    droppedBadRows: rows.length - dedup.length,
  };
}

/* 4-5. Star vs Snowflake Schema */
export function compareSchemaJoins(schema: 'star' | 'snowflake') {
  return schema === 'star'
    ? { schema, avgJoins: 1, normalization: 'Denormalized dimensions', bestFor: 'Fast BI queries' }
    : { schema, avgJoins: 3, normalization: 'Normalized sub-dimensions', bestFor: 'Strict dimension storage reuse' };
}

/* 6. Slowly Changing Dimensions (SCD Types 0, 1, 2, 3) */
export interface ScdRow {
  surrogateKey: number;
  businessKey: string;
  city: string;
  prevCity?: string;
  active: boolean;
}

export function applyScdUpdate(rows: ScdRow[], type: 0 | 1 | 2 | 3, businessKey: string, newCity: string): ScdRow[] {
  const curIdx = rows.findIndex((r) => r.businessKey === businessKey && r.active);
  if (curIdx === -1) return [...rows, { surrogateKey: rows.length + 1, businessKey, city: newCity, active: true }];
  const cur = rows[curIdx];
  if (cur.city === newCity || type === 0) return rows;
  if (type === 1) {
    return rows.map((r, i) => (i === curIdx ? { ...r, city: newCity } : r));
  }
  if (type === 3) {
    return rows.map((r, i) => (i === curIdx ? { ...r, prevCity: cur.city, city: newCity } : r));
  }
  return [
    ...rows.map((r, i) => (i === curIdx ? { ...r, active: false } : r)),
    { surrogateKey: rows.length + 1, businessKey, city: newCity, active: true },
  ];
}

/* 7. Warehouse Loading */
export function simulateWarehouseLoad(mode: 'full' | 'incremental', existing: number, newDelta: number) {
  return {
    mode,
    rowsProcessed: mode === 'full' ? existing + newDelta : newDelta,
    finalRowCount: existing + newDelta,
  };
}

/* 8. OLAP Operations */
export function aggregateOlap(
  data: Array<{ region: string; category: string; revenue: number }>,
  groupBy: 'region' | 'category' | 'all',
) {
  const out = new Map<string, number>();
  for (const row of data) {
    const key = groupBy === 'all' ? 'ALL' : row[groupBy];
    out.set(key, (out.get(key) ?? 0) + row.revenue);
  }
  return [...out.entries()].map(([key, total]) => ({ key, total }));
}

/* 9-11. File Formats, Partitioning & Small-File Problem */
export function compareFileFormats(format: 'csv' | 'json' | 'avro' | 'parquet' | 'orc') {
  const table = {
    csv: { orientation: 'row', schemaEmbedded: false, compression: 'Low', bestFor: 'Simple interchange' },
    json: { orientation: 'row', schemaEmbedded: false, compression: 'Low', bestFor: 'APIs/logs' },
    avro: { orientation: 'row', schemaEmbedded: true, compression: 'Medium', bestFor: 'Kafka/CDC transport' },
    parquet: { orientation: 'columnar', schemaEmbedded: true, compression: 'High', bestFor: 'Lakehouse/Spark/BI scans' },
    orc: { orientation: 'columnar', schemaEmbedded: true, compression: 'High', bestFor: 'Hive/Trino analytics' },
  };
  return { format, ...table[format] };
}

export function evaluateFileLayout(totalDataMb: number, fileCount: number) {
  const avgFileMb = fileCount > 0 ? Number((totalDataMb / fileCount).toFixed(2)) : 0;
  const status = avgFileMb < 8 ? 'Small-file problem (compact to 128-512 MB)' : avgFileMb > 1024 ? 'Oversized files (split for parallelism)' : 'Healthy';
  return { avgFileMb, status };
}

/* 12-13. Lakehouse Snapshot Time Travel & Schema Evolution */
export function commitSnapshot(snapshots: Array<{ id: number; rows: number }>, newRows: number) {
  return [...snapshots, { id: snapshots.length + 1, rows: newRows }];
}

export function checkSchemaEvolution(mode: 'add_optional' | 'rename_in_place' | 'widen_int_to_long') {
  if (mode === 'rename_in_place') return { compatible: false, note: 'Breaks downstream readers; add new column and migrate.' };
  return { compatible: true, note: mode === 'add_optional' ? 'Safe additive change.' : 'Safe type widening in Delta 4.0 / Iceberg v3.' };
}

/* 14-15. CDC & Deduplication */
export function applyCdcEvents(initial: Record<string, { val: string }>, events: Array<{ op: 'c' | 'u' | 'd'; id: string; val?: string }>) {
  const state = { ...initial };
  for (const e of events) {
    if (e.op === 'd') delete state[e.id];
    else state[e.id] = { val: e.val ?? '' };
  }
  return state;
}

export function deduplicateByKey<T extends { id: string; ts: number }>(rows: T[]): T[] {
  const best = new Map<string, T>();
  for (const r of rows) {
    const prev = best.get(r.id);
    if (!prev || r.ts >= prev.ts) best.set(r.id, r);
  }
  return [...best.values()];
}

/* 16-21. Distributed, MapReduce, Spark DAG, Shuffle, Joins & Skew */
export function runWordCountMapReduce(lines: string[]) {
  const counts = new Map<string, number>();
  for (const line of lines) {
    for (const word of line.toLowerCase().split(/\s+/).filter(Boolean)) {
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }
  return Object.fromEntries([...counts.entries()].sort());
}

export function chooseSparkJoinStrategy(smallSideMb: number, broadcastThresholdMb = 10) {
  return smallSideMb <= broadcastThresholdMb
    ? { strategy: 'BroadcastHashJoin', shuffleRequired: false, note: 'Small table broadcast to executors avoids shuffle.' }
    : { strategy: 'SortMergeJoin', shuffleRequired: true, note: 'Large sides shuffle and sort by join key.' };
}

export function detectDataSkew(partitionSizes: number[]) {
  if (!partitionSizes.length) return { ratio: 1, skewed: false };
  const max = Math.max(...partitionSizes);
  const avg = partitionSizes.reduce((s, n) => s + n, 0) / partitionSizes.length;
  const ratio = avg > 0 ? Number((max / avg).toFixed(2)) : 1;
  return { ratio, skewed: ratio >= 3 };
}

/* 22-23. Streaming Event-Time, Windows & Watermarks */
export function evaluateEventTimeWatermark(eventTsSec: number, maxSeenTsSec: number, allowedLatenessSec: number) {
  const watermark = maxSeenTsSec - allowedLatenessSec;
  return {
    watermark,
    late: eventTsSec < watermark,
    action: eventTsSec < watermark ? 'LATE: drop or route to side-output' : 'ON_TIME: include in window',
  };
}

/* 24-25. Orchestration DAG & Retry Idempotency */
export function topologicalOrder(nodes: string[], edges: Array<[string, string]>): { order: string[]; hasCycle: boolean } {
  const indeg = new Map(nodes.map((n) => [n, 0]));
  const adj = new Map<string, string[]>(nodes.map((n) => [n, []]));
  for (const [u, v] of edges) {
    adj.get(u)?.push(v);
    indeg.set(v, (indeg.get(v) ?? 0) + 1);
  }
  const q = nodes.filter((n) => (indeg.get(n) ?? 0) === 0);
  const order: string[] = [];
  while (q.length) {
    const u = q.shift()!;
    order.push(u);
    for (const v of adj.get(u) ?? []) {
      indeg.set(v, (indeg.get(v) ?? 1) - 1);
      if (indeg.get(v) === 0) q.push(v);
    }
  }
  return { order, hasCycle: order.length !== nodes.length };
}

/* 26-29. Data Quality, Lineage, Governance & Cost Calculator */
export function runQualityChecks(rows: Array<{ id: string | null; amount: number }>, ageMinutes: number, maxFreshnessMin: number) {
  const ids = rows.map((r) => r.id).filter(Boolean);
  const issues: string[] = [];
  if (rows.some((r) => r.id === null)) issues.push('Null primary key detected.');
  if (new Set(ids).size !== ids.length) issues.push('Duplicate primary keys detected.');
  if (rows.some((r) => r.amount < 0)) issues.push('Negative amount range violation.');
  if (ageMinutes > maxFreshnessMin) issues.push(`Freshness SLA missed (${ageMinutes}m > ${maxFreshnessMin}m).`);
  return { passed: issues.length === 0, issues };
}

export function estimatePipelineCost(tbScannedPerQuery: number, queriesPerDay: number, usdPerTb = 5, prunedFraction = 0) {
  const effectiveTb = tbScannedPerQuery * (1 - Math.max(0, Math.min(0.99, prunedFraction)));
  const monthlyUsd = effectiveTb * queriesPerDay * 30 * usdPerTb;
  return {
    effectiveTbPerQuery: Number(effectiveTb.toFixed(3)),
    monthlyUsd: Number(monthlyUsd.toFixed(2)),
    note: 'Illustrative rate model only (not a live vendor invoice).',
  };
}
