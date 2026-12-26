import { describe, expect, it } from 'vitest';
import {
  bboxesOverlap,
  booleanSearch,
  buildInvertedIndex,
  chunkTextForRag,
  comparePagination,
  computeBm25,
  computeClassificationMetrics,
  computeRankingMetrics,
  computeTfIdf,
  computeVectorSimilarities,
  encodeGeohash,
  fuzzySuggest,
  haversineDistanceKm,
  levenshteinDistance,
  pointInPolygon,
  profileSearchLatency,
  reciprocalRankFusion,
  recommendSearchArchitecture,
  routeDocumentToShard,
  scoreFieldBoost,
  simulateAnnRecallLatency,
  simulateMetadataFiltering,
  simulateScatterGather,
  simulateSegmentMerge,
  tokenizeText,
  webMercatorProject,
} from '@/domain/search-ir-sim-engines';

describe('Search, IR, Vector & Geospatial simulation engines', () => {
  it('tokenizes, builds inverted index, and evaluates boolean queries', () => {
    expect(tokenizeText('Searching Indexes rapidly!', { stem: true })).toEqual(['search', 'indexe', 'rapidly']);
    const docs = [
      { id: 1, title: 'Search Engine', body: 'inverted index bm25' },
      { id: 2, title: 'Postgres DB', body: 'btree index mvcc' },
      { id: 3, title: 'Hybrid Search', body: 'vector bm25 rrf' },
    ];
    const idx = buildInvertedIndex(docs);
    expect(booleanSearch(idx, [1, 2, 3], 'search', 'bm25', 'AND')).toEqual([1, 3]);
    expect(booleanSearch(idx, [1, 2, 3], 'postgres', 'vector', 'OR')).toEqual([2, 3]);
    expect(booleanSearch(idx, [1, 2, 3], 'index', 'search', 'AND_NOT')).toEqual([2]);
  });

  it('computes TF-IDF, BM25 saturation, precision/recall/F1, and MRR/MAP/NDCG', () => {
    expect(computeTfIdf(3, 100, 10).score).toBeGreaterThan(computeTfIdf(3, 100, 80).score);
    const low = computeBm25({ tf: 1, docLen: 100, avgDocLen: 100, docCount: 1000, docFreq: 10 });
    const high = computeBm25({ tf: 10, docLen: 100, avgDocLen: 100, docCount: 1000, docFreq: 10 });
    expect(high.tfNorm).toBeLessThan(2.5);
    expect(high.score).toBeGreaterThan(low.score);
    const cls = computeClassificationMetrics(8, 2, 2);
    expect(cls.precision).toBe(0.8);
    expect(cls.recall).toBe(0.8);
    expect(cls.f1).toBe(0.8);
    const rank = computeRankingMetrics([0, 3, 1]);
    expect(rank.mrr).toBe(0.5);
    expect(rank.ndcg).toBeLessThan(1);
    expect(rank.map).toBeCloseTo(0.5833, 3);
  });

  it('simulates Lucene segment merges, pagination cost, shard routing, fuzzy search, and latency profiling', () => {
    const merge = simulateSegmentMerge([
      { name: 's1', docs: 1000, deleted: 200 },
      { name: 's2', docs: 1000, deleted: 300 },
    ]);
    expect(merge.liveDocsAfter).toBe(1500);
    expect(merge.reclaimedPct).toBe(25);
    const pg = comparePagination(100, 10, 5);
    expect(pg.deepTotalSortedDocs).toBe(5000);
    expect(pg.searchAfterTotalSortedDocs).toBe(50);
    expect(routeDocumentToShard('doc-42', 8)).toBe(routeDocumentToShard('doc-42', 8));
    expect(simulateScatterGather([[9, 4], [10, 2]], 3).mergedTop).toEqual([10, 9, 4]);
    expect(levenshteinDistance('serch', 'search')).toBe(1);
    expect(fuzzySuggest('serch', ['search', 'shark', 'table'], 1)[0].term).toBe('search');
    expect(scoreFieldBoost(2, 1, 3, 1)).toBe(7);
    expect(profileSearchLatency({ queryMs: 5, fetchMs: 12, networkMs: 3, gcPauseMs: 25 }).bottleneck).toBe('jvm_gc_pause');
  });

  it('computes vector similarities, ANN recall/latency curves, RRF fusion, metadata filtering, and RAG chunking', () => {
    const sim = computeVectorSimilarities([1, 0], [0, 1]);
    expect(sim.cosine).toBe(0);
    expect(sim.euclidean).toBeCloseTo(1.4142, 3);
    expect(sim.manhattan).toBe(2);
    const hnswFast = simulateAnnRecallLatency(16, 4, 'HNSW');
    const hnswAccurate = simulateAnnRecallLatency(200, 4, 'HNSW');
    expect(hnswAccurate.recallAt10).toBeGreaterThan(hnswFast.recallAt10);
    expect(hnswAccurate.p95LatencyMs).toBeGreaterThan(hnswFast.p95LatencyMs);
    const rrf = reciprocalRankFusion(['a', 'b', 'c'], ['b', 'd', 'a']);
    expect(rrf[0].id).toBe('b');
    expect(simulateMetadataFiltering(2, 'post_filter', 10).returnedCount).toBeLessThan(10);
    expect(simulateMetadataFiltering(2, 'pre_filter', 10).returnedCount).toBe(10);
    const chunks = chunkTextForRag('one two three four five six seven', 4, 1);
    expect(chunks).toEqual(['one two three four', 'four five six seven']);
  });

  it('computes geospatial Haversine, Web Mercator distortion, Geohash, point-in-polygon, BBox overlap, and architecture advice', () => {
    expect(haversineDistanceKm(37.7749, -122.4194, 37.7749, -122.4194)).toBe(0);
    const sfToOak = haversineDistanceKm(37.7749, -122.4194, 37.8044, -122.2712);
    expect(sfToOak).toBeGreaterThan(12);
    expect(sfToOak).toBeLessThan(15);
    expect(webMercatorProject(60, 0).areaDistortionFactor).toBeCloseTo(4, 1);
    expect(encodeGeohash(37.7749, -122.4194, 5)).toBe('9q8yy');
    const sq = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
    expect(pointInPolygon({ x: 5, y: 5 }, sq)).toBe(true);
    expect(pointInPolygon({ x: 15, y: 5 }, sq)).toBe(false);
    expect(bboxesOverlap({ minX: 0, minY: 0, maxX: 5, maxY: 5 }, { minX: 4, minY: 4, maxX: 8, maxY: 8 })).toBe(true);
    expect(bboxesOverlap({ minX: 0, minY: 0, maxX: 2, maxY: 2 }, { minX: 4, minY: 4, maxX: 8, maxY: 8 })).toBe(false);
    expect(recommendSearchArchitecture({ monthlyDocsM: 50, needsSemantic: true, needsGeoPolygon: false, needsMultiTenantAcl: true }).engine).toContain('Elasticsearch');
  });
});
