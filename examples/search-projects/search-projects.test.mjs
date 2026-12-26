import assert from 'node:assert/strict';
import test from 'node:test';
import { buildInvertedIndex } from './01-inverted-index.mjs';
import { booleanMerge } from './02-boolean-search.mjs';
import { bm25Score } from './03-bm25-ranker.mjs';
import { analyzeText } from './04-analyzer-pipeline.mjs';
import { computeIrMetrics } from './05-ir-eval-metrics.mjs';
import { mergeSegments } from './06-segment-merge.mjs';
import { searchAfterPage } from './07-search-after.mjs';
import { routeShard, scatterGatherTopK } from './08-scatter-gather.mjs';
import { editDistance } from './09-fuzzy-autocomplete.mjs';
import { scrubQueryPii } from './10-query-log-scrubber.mjs';
import { vectorMetrics } from './11-vector-similarity.mjs';
import { routeToCentroids } from './12-ivf-router.mjs';
import { hybridRrf } from './13-hybrid-rrf.mjs';
import { chunkAndFilter } from './14-rag-chunker-acl.mjs';
import { encodeGeohash } from './15-geohash-encoder.mjs';
import { findNearby } from './16-haversine-nearby.mjs';
import { isInsidePolygon } from './17-geofence-pip.mjs';
import { spatialJoinCandidates } from './18-mbr-spatial-join.mjs';

test('search & IR projects 01-09', () => {
  const idx = buildInvertedIndex([{ id: 1, text: 'Fast search engine' }, { id: 2, text: 'Search index BM25' }]);
  assert.deepEqual(booleanMerge(idx.get('search'), idx.get('bm25'), 'AND'), [2]);
  assert.ok(bm25Score(5, 100, 100, 100, 5) > bm25Score(1, 100, 100, 100, 5));
  assert.deepEqual(analyzeText('Searching the index!'), ['search', 'index']);
  assert.equal(computeIrMetrics([0, 3, 1]).mrr, 0.5);
  assert.equal(mergeSegments([{ docs: [{ id: 1 }, { id: 2 }], deleted: new Set([1]) }]).docs.length, 1);
  const p1 = searchAfterPage([{ id: 'a', score: 9 }, { id: 'b', score: 9 }, { id: 'c', score: 4 }], null, 2);
  assert.deepEqual(searchAfterPage([{ id: 'a', score: 9 }, { id: 'b', score: 9 }, { id: 'c', score: 4 }], p1.nextCursor, 2).page.map((x) => x.id), ['c']);
  assert.equal(routeShard('doc-1', 4), routeShard('doc-1', 4));
  assert.deepEqual(scatterGatherTopK([[5, 2], [9, 1]], 2), [9, 5]);
  assert.equal(editDistance('serch', 'search'), 1);
});

test('vector, RAG & geospatial projects 10-18', () => {
  assert.equal(scrubQueryPii('contact alice@example.com or 415-555-0199'), 'contact [EMAIL] or [PHONE]');
  assert.equal(vectorMetrics([1, 0], [0, 1]).cosine, 0);
  assert.deepEqual(routeToCentroids([0, 0], [[10, 10], [0.5, 0.5], [1, 1]], 2), [1, 2]);
  assert.equal(hybridRrf(['a', 'b'], ['b', 'c'])[0].id, 'b');
  const chunks = chunkAndFilter([{ id: 'd1', tenantId: 't1', text: 'one two three four five six' }, { id: 'd2', tenantId: 't2', text: 'secret' }], 't1', 4, 1);
  assert.equal(chunks.length, 2);
  assert.equal(encodeGeohash(37.7749, -122.4194, 5), '9q8yy');
  assert.equal(findNearby({ lat: 37.7749, lon: -122.4194 }, [{ id: 'oak', lat: 37.8044, lon: -122.2712 }, { id: 'far', lat: 34.05, lon: -118.24 }], 20).length, 1);
  assert.equal(isInsidePolygon({ x: 5, y: 5 }, [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }]), true);
  assert.deepEqual(spatialJoinCandidates([{ id: 'p1', bbox: { minX: 0, minY: 0, maxX: 2, maxY: 2 } }], [{ id: 'z1', bbox: { minX: 1, minY: 1, maxX: 5, maxY: 5 } }, { id: 'z2', bbox: { minX: 8, minY: 8, maxX: 9, maxY: 9 } }]), [['p1', 'z1']]);
});
