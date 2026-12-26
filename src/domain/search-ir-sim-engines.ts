// Deterministic pure simulation engines for Step 17: Search, IR, Vector & Geospatial labs.
// All functions are pure, side-effect-free, and strictly bounded for safe browser execution.

export interface TextDoc {
  id: number;
  title: string;
  body: string;
}

const DEFAULT_STOPWORDS = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'into', 'our']);

export function tokenizeText(
  text: string,
  opts: { lowercase?: boolean; removeStopwords?: boolean; stem?: boolean } = {},
): string[] {
  const { lowercase = true, removeStopwords = false, stem = false } = opts;
  const cleaned = (lowercase ? text.toLowerCase() : text).replace(/[^a-zA-Z0-9]+/g, ' ').trim();
  if (!cleaned) return [];
  return cleaned
    .split(/\s+/)
    .filter((t) => (!removeStopwords || !DEFAULT_STOPWORDS.has(t.toLowerCase())))
    .map((t) => {
      if (!stem) return t;
      if (t.length > 5 && t.endsWith('ing')) return t.slice(0, -3);
      if (t.length > 4 && t.endsWith('ed')) return t.slice(0, -2);
      if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
      return t;
    });
}

export function buildInvertedIndex(docs: TextDoc[], stem = false): Record<string, number[]> {
  const map = new Map<string, Set<number>>();
  for (const d of docs) {
    const tokens = tokenizeText(`${d.title} ${d.body}`, { lowercase: true, removeStopwords: true, stem });
    for (const tok of tokens) {
      if (!map.has(tok)) map.set(tok, new Set());
      map.get(tok)!.add(d.id);
    }
  }
  const out: Record<string, number[]> = {};
  for (const k of [...map.keys()].sort()) {
    out[k] = [...map.get(k)!].sort((a, b) => a - b);
  }
  return out;
}

export function booleanSearch(
  index: Record<string, number[]>,
  allDocIds: number[],
  termA: string,
  termB: string,
  op: 'AND' | 'OR' | 'AND_NOT',
): number[] {
  const a = index[termA.toLowerCase().trim()] ?? [];
  const b = new Set(index[termB.toLowerCase().trim()] ?? []);
  if (op === 'AND') return a.filter((id) => b.has(id));
  if (op === 'OR') return [...new Set([...a, ...b])].sort((x, y) => x - y);
  return allDocIds.filter((id) => a.includes(id) && !b.has(id)).sort((x, y) => x - y);
}

export function computeTfIdf(tf: number, docCount: number, docFreq: number): { tf: number; idf: number; score: number } {
  const safeN = Math.max(1, docCount);
  const safeDf = Math.max(0, Math.min(safeN, docFreq));
  const idf = Math.log((safeN + 1) / (safeDf + 1)) + 1;
  return {
    tf: Math.max(0, tf),
    idf: Number(idf.toFixed(4)),
    score: Number((Math.max(0, tf) * idf).toFixed(4)),
  };
}

export function computeBm25(params: {
  tf: number;
  docLen: number;
  avgDocLen: number;
  docCount: number;
  docFreq: number;
  k1?: number;
  b?: number;
}): { idf: number; tfNorm: number; score: number } {
  const { tf, docLen, avgDocLen, docCount, docFreq, k1 = 1.2, b = 0.75 } = params;
  const N = Math.max(1, docCount);
  const df = Math.max(0, Math.min(N, docFreq));
  const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
  const safeAvg = Math.max(1, avgDocLen);
  const denom = tf + k1 * (1 - b + b * (Math.max(1, docLen) / safeAvg));
  const tfNorm = denom > 0 ? (tf * (k1 + 1)) / denom : 0;
  return {
    idf: Number(idf.toFixed(4)),
    tfNorm: Number(tfNorm.toFixed(4)),
    score: Number((idf * tfNorm).toFixed(4)),
  };
}

export function computeClassificationMetrics(tp: number, fp: number, fn: number): {
  precision: number;
  recall: number;
  f1: number;
} {
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  return {
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    f1: Number(f1.toFixed(4)),
  };
}

export function computeRankingMetrics(relevances: number[]): {
  mrr: number;
  dcg: number;
  idcg: number;
  ndcg: number;
  map: number;
} {
  const firstRelIdx = relevances.findIndex((r) => r > 0);
  const mrr = firstRelIdx >= 0 ? 1 / (firstRelIdx + 1) : 0;
  const dcgAt = (arr: number[]) =>
    arr.reduce((sum, rel, i) => sum + (Math.pow(2, rel) - 1) / Math.log2(i + 2), 0);
  const dcg = dcgAt(relevances);
  const ideal = [...relevances].sort((a, b) => b - a);
  const idcg = dcgAt(ideal);
  let relCount = 0;
  let apSum = 0;
  for (let i = 0; i < relevances.length; i++) {
    if (relevances[i] > 0) {
      relCount += 1;
      apSum += relCount / (i + 1);
    }
  }
  const map = relCount > 0 ? apSum / relCount : 0;
  return {
    mrr: Number(mrr.toFixed(4)),
    dcg: Number(dcg.toFixed(4)),
    idcg: Number(idcg.toFixed(4)),
    ndcg: Number((idcg > 0 ? dcg / idcg : 0).toFixed(4)),
    map: Number(map.toFixed(4)),
  };
}

export function simulateSegmentMerge(segments: Array<{ name: string; docs: number; deleted: number }>): {
  totalDocsBefore: number;
  totalDeleted: number;
  liveDocsAfter: number;
  reclaimedPct: number;
  segmentsAfter: number;
} {
  const totalDocsBefore = segments.reduce((s, x) => s + x.docs, 0);
  const totalDeleted = segments.reduce((s, x) => s + Math.min(x.docs, x.deleted), 0);
  const liveDocsAfter = Math.max(0, totalDocsBefore - totalDeleted);
  const reclaimedPct = totalDocsBefore > 0 ? (totalDeleted / totalDocsBefore) * 100 : 0;
  return {
    totalDocsBefore,
    totalDeleted,
    liveDocsAfter,
    reclaimedPct: Number(reclaimedPct.toFixed(1)),
    segmentsAfter: Math.max(1, Math.ceil(segments.length / 2)),
  };
}

export function comparePagination(page: number, pageSize: number, shards: number): {
  offset: number;
  deepFetchedPerShard: number;
  deepTotalSortedDocs: number;
  searchAfterFetchedPerShard: number;
  searchAfterTotalSortedDocs: number;
} {
  const p = Math.max(1, Math.floor(page));
  const sz = Math.max(1, Math.floor(pageSize));
  const sh = Math.max(1, Math.floor(shards));
  const offset = (p - 1) * sz;
  const deepFetchedPerShard = offset + sz;
  return {
    offset,
    deepFetchedPerShard,
    deepTotalSortedDocs: deepFetchedPerShard * sh,
    searchAfterFetchedPerShard: sz,
    searchAfterTotalSortedDocs: sz * sh,
  };
}

export function routeDocumentToShard(docId: string, shardCount: number): number {
  const n = Math.max(1, Math.floor(shardCount));
  let hash = 0;
  for (let i = 0; i < docId.length; i++) {
    hash = (hash * 31 + docId.charCodeAt(i)) >>> 0;
  }
  return hash % n;
}

export function simulateScatterGather(shardTopScores: number[][], k: number): {
  mergedTop: number[];
  shardsContacted: number;
  totalCandidatesMerged: number;
} {
  const merged = shardTopScores.flat().sort((a, b) => b - a);
  return {
    mergedTop: merged.slice(0, Math.max(1, k)),
    shardsContacted: shardTopScores.length,
    totalCandidatesMerged: merged.length,
  };
}

export function levenshteinDistance(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  const dp: number[] = Array.from({ length: t.length + 1 }, (_, j) => j);
  for (let i = 1; i <= s.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const temp = dp[j];
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[t.length];
}

export function fuzzySuggest(query: string, vocab: string[], maxEdit = 2): Array<{ term: string; distance: number }> {
  return vocab
    .map((term) => ({ term, distance: levenshteinDistance(query, term) }))
    .filter((x) => x.distance <= maxEdit)
    .sort((a, b) => a.distance - b.distance || a.term.localeCompare(b.term));
}

export function scoreFieldBoost(titleHits: number, bodyHits: number, titleBoost: number, bodyBoost: number): number {
  return Number((titleHits * titleBoost + bodyHits * bodyBoost).toFixed(2));
}

export function profileSearchLatency(params: {
  queryMs: number;
  fetchMs: number;
  networkMs: number;
  gcPauseMs: number;
}): { totalMs: number; bottleneck: string; sharePct: number } {
  const parts: Array<[string, number]> = [
    ['query_phase', params.queryMs],
    ['fetch_phase', params.fetchMs],
    ['network_fanout', params.networkMs],
    ['jvm_gc_pause', params.gcPauseMs],
  ];
  const totalMs = parts.reduce((s, [, v]) => s + Math.max(0, v), 0);
  const top = [...parts].sort((a, b) => b[1] - a[1])[0];
  return {
    totalMs: Number(totalMs.toFixed(1)),
    bottleneck: top[0],
    sharePct: totalMs > 0 ? Number(((top[1] / totalMs) * 100).toFixed(1)) : 0,
  };
}

// Vector math and ANN engines
export function computeVectorSimilarities(a: number[], b: number[]): {
  dot: number;
  cosine: number;
  euclidean: number;
  manhattan: number;
} {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  let sqDist = 0;
  let absDist = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
    const diff = a[i] - b[i];
    sqDist += diff * diff;
    absDist += Math.abs(diff);
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return {
    dot: Number(dot.toFixed(4)),
    cosine: Number((denom > 0 ? dot / denom : 0).toFixed(4)),
    euclidean: Number(Math.sqrt(sqDist).toFixed(4)),
    manhattan: Number(absDist.toFixed(4)),
  };
}

export function simulateAnnRecallLatency(efSearch: number, nProbe: number, algo: 'HNSW' | 'IVF'): {
  recallAt10: number;
  p95LatencyMs: number;
  memoryFootprintRatio: number;
} {
  if (algo === 'HNSW') {
    const ef = Math.max(10, Math.min(400, efSearch));
    const recall = Math.min(0.995, 0.72 + 0.275 * (1 - Math.exp(-ef / 55)));
    const latency = 1.8 + ef * 0.085;
    return {
      recallAt10: Number(recall.toFixed(3)),
      p95LatencyMs: Number(latency.toFixed(1)),
      memoryFootprintRatio: 1.45,
    };
  }
  const np = Math.max(1, Math.min(64, nProbe));
  const recall = Math.min(0.985, 0.52 + 0.465 * (1 - Math.exp(-np / 12)));
  const latency = 0.9 + np * 0.42;
  return {
    recallAt10: Number(recall.toFixed(3)),
    p95LatencyMs: Number(latency.toFixed(1)),
    memoryFootprintRatio: 1.05,
  };
}

export function reciprocalRankFusion(
  lexicalRank: string[],
  vectorRank: string[],
  k = 60,
): Array<{ id: string; score: number; lexPos: number | null; vecPos: number | null }> {
  const ids = new Set([...lexicalRank, ...vectorRank]);
  const rows = [...ids].map((id) => {
    const li = lexicalRank.indexOf(id);
    const vi = vectorRank.indexOf(id);
    const lexScore = li >= 0 ? 1 / (k + li + 1) : 0;
    const vecScore = vi >= 0 ? 1 / (k + vi + 1) : 0;
    return {
      id,
      score: Number((lexScore + vecScore).toFixed(5)),
      lexPos: li >= 0 ? li + 1 : null,
      vecPos: vi >= 0 ? vi + 1 : null,
    };
  });
  return rows.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}

export function simulateMetadataFiltering(
  selectivityPct: number,
  strategy: 'pre_filter' | 'post_filter',
  topK = 10,
): { returnedCount: number; risk: string } {
  const sel = Math.max(1, Math.min(100, selectivityPct));
  if (strategy === 'pre_filter') {
    return { returnedCount: topK, risk: sel < 5 ? 'Check iterative scan / filtered graph connectivity' : 'Optimal exact ACL compliance' };
  }
  const expected = Math.max(0, Math.round((topK * 3 * sel) / 100));
  return {
    returnedCount: Math.min(topK, expected),
    risk: expected < topK ? 'Under-filled results! Sensitive to selective tenant ACLs' : 'Acceptable only for broad filters',
  };
}

export function chunkTextForRag(text: string, chunkWords: number, overlapWords: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const size = Math.max(2, chunkWords);
  const overlap = Math.max(0, Math.min(size - 1, overlapWords));
  const step = size - overlap;
  const out: string[] = [];
  for (let i = 0; i < words.length; i += step) {
    out.push(words.slice(i, i + size).join(' '));
    if (i + size >= words.length) break;
  }
  return out;
}

// Geospatial engines
export function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((2 * R * Math.asin(Math.sqrt(Math.min(1, a)))).toFixed(3));
}

export function webMercatorProject(lat: number, lon: number): {
  xMeters: number;
  yMeters: number;
  areaDistortionFactor: number;
} {
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const R = 6378137;
  const rad = (d: number) => (d * Math.PI) / 180;
  const x = R * rad(lon);
  const y = R * Math.log(Math.tan(Math.PI / 4 + rad(clampedLat) / 2));
  const scale = 1 / Math.cos(rad(clampedLat));
  return {
    xMeters: Math.round(x),
    yMeters: Math.round(y),
    areaDistortionFactor: Number((scale * scale).toFixed(2)),
  };
}

const GEOHASH_BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

export function encodeGeohash(lat: number, lon: number, precision = 5): string {
  let minLat = -90;
  let maxLat = 90;
  let minLon = -180;
  let maxLon = 180;
  let isEven = true;
  let bit = 0;
  let ch = 0;
  let hash = '';
  const target = Math.max(1, Math.min(9, precision));
  while (hash.length < target) {
    if (isEven) {
      const mid = (minLon + maxLon) / 2;
      if (lon >= mid) {
        ch |= 1 << (4 - bit);
        minLon = mid;
      } else {
        maxLon = mid;
      }
    } else {
      const mid = (minLat + maxLat) / 2;
      if (lat >= mid) {
        ch |= 1 << (4 - bit);
        minLat = mid;
      } else {
        maxLat = mid;
      }
    }
    isEven = !isEven;
    if (bit < 4) {
      bit += 1;
    } else {
      hash += GEOHASH_BASE32[ch];
      bit = 0;
      ch = 0;
    }
  }
  return hash;
}

export function pointInPolygon(
  point: { x: number; y: number },
  polygon: Array<{ x: number; y: number }>,
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersect = yi > point.y !== yj > point.y && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export interface BBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function bboxesOverlap(a: BBox, b: BBox): boolean {
  return a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY;
}

export function recommendSearchArchitecture(workload: {
  monthlyDocsM: number;
  needsSemantic: boolean;
  needsGeoPolygon: boolean;
  needsMultiTenantAcl: boolean;
}): { engine: string; notes: string[] } {
  const notes: string[] = [];
  let engine = 'PostgreSQL tsvector + pgvector + PostGIS';
  if (workload.monthlyDocsM > 20 && !workload.needsGeoPolygon) {
    engine = 'Elasticsearch 9.6 / OpenSearch 3.10 + HNSW';
    notes.push('Dedicated distributed shards scale BM25 + ANN beyond single-node RAM.');
  } else if (workload.needsGeoPolygon && workload.monthlyDocsM <= 20) {
    engine = 'PostGIS 3.7 (GiST R-Tree) + pgvector 0.8 + tsvector';
    notes.push('Keeps relational ACID guarantees, polygons, and text in one operational DB.');
  } else if (workload.monthlyDocsM > 20 && workload.needsGeoPolygon) {
    engine = 'OpenSearch/Elasticsearch (geo_shape + BM25) paired with PostGIS source of truth';
    notes.push('Sync exact polygons from PostGIS via CDC for global read scaling.');
  }
  if (workload.needsSemantic) notes.push('Pair BM25 with embeddings via Reciprocal Rank Fusion (RRF) + reranker.');
  if (workload.needsMultiTenantAcl) notes.push('Enforce tenant_id pre-filtering (never post-filter unauthorized rows).');
  return { engine, notes };
}
