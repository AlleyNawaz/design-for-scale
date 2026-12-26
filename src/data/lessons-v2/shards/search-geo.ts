import type { LessonV2 } from '@/domain/lesson-v2-schema';

export const SEARCH_GEO_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-124',
    domainId: 'DOM-20',
    courseId: 'CRS-33',
    moduleId: 'MOD-33-01',
    lessonType: 'database',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-031', 'LES-063'],
    relatedLessonIds: ['LES-123', 'LES-125'],
    prevLessonId: 'LES-123',
    nextLessonId: 'LES-125',
    tags: ['search', 'inverted-index', 'tokenization', 'bm25', 'lucene', 'elasticsearch', 'opensearch', 'scatter-gather'],
    title: 'Inverted Indexes, Tokenization, BM25 Ranking and Search Sharding',
    summary: 'Trace how text documents pass through analyzers into inverted index postings lists, how TF-IDF and BM25 rank relevance, why Elasticsearch/OpenSearch rely on immutable Apache Lucene segments, and how scatter-gather sharding scales queries.',
    outcomePreview: 'You will build an inverted index, compute BM25 scores, and explain why near-real-time segment refresh causes brief stale reads.',
    whyItMatters: 'Running SQL `LIKE "%term%"` forces full table scans and has no concept of relevance ranking or typo tolerance. Inverted indexes turn keyword queries across millions of documents into millisecond postings-list intersections.',
    learningObjectives: [
      'Trace lowercasing, stopword removal, stemming, and sorted postings-list intersection.',
      'Explain TF-IDF and BM25 saturation/length normalization and why immutable Lucene segments enable fast reads.',
      'Trace distributed scatter-gather query execution, refresh visibility, and fuzzy edit distance trade-offs.',
    ],
    prerequisiteReview: [
      { concept: 'Tries & Hash Maps', recap: 'Lexicons map normalized terms quickly to postings lists.', lessonId: 'LES-031' },
      { concept: 'Sharding Fundamentals', recap: 'Routing keys distribute documents across shards.', lessonId: 'LES-063' },
    ],
    coreExplanation: {
      intuition: 'A book index at the back lets you jump straight to every page mentioning "sharding" without reading all 500 pages. An inverted index builds that exact map from normalized words to sorted document ID lists.',
      definition: 'An inverted index maps each analyzed term in a vocabulary (term dictionary) to a postings list containing document IDs, term frequencies, and optional word positions for phrase queries.',
      keyTerms: [
        { term: 'Inverted Index', meaning: 'Mapping from normalized term to sorted list of document IDs containing that term (plus term frequencies and positions).' },
        { term: 'BM25', meaning: 'Probabilistic ranking formula that weights rare terms higher (IDF), saturates repeated term frequency (k1), and normalizes by document length (b).' },
        { term: 'Scatter-Gather', meaning: 'Coordinator sends the query to every target shard in parallel, collects top-K local hits from each shard, and merges them into one global ranked page.' },
      ],
      mechanics: [
        'Analyzers normalize raw text via character filters, tokenizers, and token filters (lowercasing, stopwords, stemming) identically or compatibly at index time and query time.',
        'Apache Lucene (10.5.2 in Elasticsearch 9.6.0) writes immutable segments containing inverted indexes and doc values. Updates write a new document and set a deletion tombstone bitset; background merges reclaim space.',
        'Documents enter an in-memory buffer and transaction log (translog) for durability, becoming searchable only after a refresh (default 1 second) creates a new searchable segment.',
      ],
      internalSteps: [
        'Tokenize and normalize incoming text fields into terms.',
        'Append postings into an in-memory buffer and record durability in translog.',
        'Periodically refresh the buffer into an immutable Lucene segment and merge small segments.',
        'At query time, intersect/union postings lists across shards, score with BM25, and merge top-K on the coordinating node.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les124-inverted',
        kind: 'flowchart',
        title: 'Documents -> Analyzer -> Term -> DocID Postings List',
        caption: 'Analyzers turn raw prose into sorted postings lists for fast boolean and ranked lookups.',
        explanation: 'Every document undergoes identical normalization so queries match case-insensitively and across word stems.',
        items: [
          { label: 'Raw Documents', detail: 'doc1, doc2, doc3 prose', tone: 'default' },
          { label: 'Analyzer Pipeline', detail: 'Lowercase, stopword, stem', tone: 'accent' },
          { label: 'Term Dictionary', detail: 'search -> [1, 3], index -> [1, 2]', tone: 'ok' },
          { label: 'BM25 Scorer', detail: 'IDF + TF sat + length norm', tone: 'warn' },
        ],
      },
      {
        id: 'diag-les124-scatter',
        kind: 'comparison',
        title: 'SQL LIKE Scan vs Sharded Inverted Index',
        caption: 'Why search engines avoid full-table scans on unstructured text.',
        explanation: 'Sorted postings lists let search engines skip non-matching documents completely using skip lists and block max WAND.',
        table: {
          headers: ['Property', 'SQL LIKE "%term%"', 'Inverted Index (Lucene/ES/OS)'],
          rows: [
            ['Lookup cost', 'O(total bytes scanned)', 'O(sum of postings list lengths)'],
            ['Ranking quality', 'None (arbitrary order)', 'BM25 relevance + field boosts'],
            ['Update visibility', 'Immediate (ACID)', 'Near-real-time (refresh interval)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Boolean AND postings intersection',
        scenario: 'Query "fast search" on docs: d1="Fast inverted search index", d2="Fast SQL scan", d3="Search engines scale".',
        steps: [
          'Tokenize and lowercase -> fast: [1, 2], search: [1, 3].',
          'Two-pointer sorted intersection returns [1].',
        ],
        conclusion: 'Two-pointer merge intersects sorted postings in O(|A| + |B|) time, or faster with skip pointers when one list is much shorter.',
      },
    ],
    codeExamples: [
      {
        title: 'Mini inverted index builder and boolean AND postings merge',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const docs = [
  { id: 1, text: 'Fast inverted search index' },
  { id: 2, text: 'Fast SQL table scan' },
  { id: 3, text: 'Search engines use inverted segments' },
];
const stop = new Set(['use', 'the', 'and']);
const idx = new Map();
for (const doc of docs) {
  const terms = doc.text.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t && !stop.has(t));
  for (const t of new Set(terms)) {
    if (!idx.has(t)) idx.set(t, []);
    idx.get(t).push(doc.id);
  }
}
function intersect(a, b) {
  const out = [];
  let i = 0; let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { out.push(a[i]); i++; j++; }
    else if (a[i] < b[j]) i++;
    else j++;
  }
  return out;
}
console.log('inverted:', intersect(idx.get('inverted') || [], idx.get('search') || []));
console.log('fastAndSearch:', intersect(idx.get('fast') || [], idx.get('search') || []));`,
        explanation: [
          'Builds an in-memory inverted index mapping lowercase non-stopword terms to sorted document ID postings lists.',
          'Uses a two-pointer merge to intersect postings lists for boolean AND queries without scanning document text.',
        ],
        expectedOutput: `inverted: [ 1, 3 ]
fastAndSearch: [ 1 ]`,
        executionVerified: true,
        complexity: { time: 'O(|A| + |B|)', space: 'O(total postings)' },
      },
    ],
    practicalApplication: {
      summary: 'Powers e-commerce catalog search, log analytics, documentation search, and hybrid lexical+vector RAG retrieval.',
      realSystems: [
        { system: 'Elasticsearch 9.6.0 (Lucene 10.5.2)', howUsed: 'Distributed search and analytics engine with primary/replica shards, BM25, and dense vector HNSW segments.' },
        { system: 'OpenSearch 3.10.1', howUsed: 'Apache-2.0 licensed distributed search and observability engine supporting lexical, hybrid, and neural search pipelines.' },
      ],
    },
    tradeoffs: {
      benefits: ['Sub-50ms ranked keyword queries across massive corpora with typo tolerance and faceted aggregations.'],
      costsAndLimits: ['Higher storage overhead, eventual visibility after refresh, and expensive deep pagination (`from` + `size`).'],
      whenToUse: ['Unstructured text search, faceted filtering, log exploration, and hybrid RAG keyword retrieval.'],
      whenNotToUse: ['Primary source-of-truth financial ledgers requiring strict ACID multi-row transactions.'],
      alternatives: [
        { option: 'PostgreSQL tsvector + GIN', strengths: 'Zero extra infrastructure & ACID consistency', weaknesses: 'Less elastic shard scaling & advanced analytics', bestFor: 'Small to mid-scale app search' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using Elasticsearch/OpenSearch as the primary source of truth database.', whyItHappens: 'Convenient document JSON API.', howToAvoid: 'Keep durable source of truth in Postgres/DB and reindex asynchronously via CDC or outbox.' },
      { mistake: 'Paginating to page 1,000 using `from=10000&size=10`.', whyItHappens: 'Simple REST parameter.', howToAvoid: 'Use `search_after` with a deterministic tie-breaker sort key (for example timestamp + doc ID).' },
    ],
    quiz: [
      { id: 'q1', question: 'Why does Lucene write immutable segments instead of editing postings lists in place?', options: ['Disables search', 'Avoids lock contention on concurrent reads and improves OS page-cache caching', 'Stops compression', 'Removes BM25'], correctIndex: 1, explanation: 'Immutable segments allow lock-free reads, strong caching, and sequential merges.' },
      { id: 'q2', question: 'What does BM25 add over plain term frequency?', options: ['No IDF', 'Saturation on repeated terms plus document-length normalization', 'Random sorting', 'Mandatory regexes'], correctIndex: 1, explanation: 'BM25 prevents keyword stuffing and fairly weights short vs long documents.' },
    ],
    exercises: [
      { id: 'ex-les124-1', title: 'Build a 3-document inverted index by hand', prompt: 'Given d1="search engine index", d2="database index tree", d3="fast search tree", list postings for every term and solve "search AND tree".', requirements: ['Show sorted postings lists.'], hints: ['Check which doc ID appears in both lists.'], evaluationCriteria: ['Exact postings and intersection'], solution: 'database:[2], engine:[1], fast:[3], index:[1,2], search:[1,3], tree:[2,3]. Intersecting search:[1,3] and tree:[2,3] yields [3].' },
    ],
    interviewConnection: {
      summary: 'Frequently tested in backend and system design interviews covering search architecture and relevance.',
      qbankSubjects: ['high-level-design', 'dbms-sql', 'data-engineering'],
      commonPrompts: ['How does Elasticsearch work internally across shards?', 'Explain BM25 vs exact match and when to pair it with vector search.'],
      followUps: ['Why do newly indexed documents briefly not show up in search?', 'Why is deep pagination expensive in distributed search?'],
    },
    furtherLearning: [{ title: 'Geospatial Indexing: Geohash, Quadtrees, R-Trees and H3 Grids', reason: 'Combine keyword search with radius and polygon location filters.', lessonId: 'LES-125' }],
    references: [
      { title: 'Apache Lucene Documentation', url: 'https://lucene.apache.org/core/', kind: 'doc', note: 'Core inverted index and segment architecture.' },
      { title: 'Elasticsearch 9.6 Reference', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html', kind: 'doc', note: 'BM25, sharding, refresh, and Query DSL.' },
    ],
  },
  {
    id: 'LES-125',
    domainId: 'DOM-20',
    courseId: 'CRS-33',
    moduleId: 'MOD-33-01',
    lessonType: 'algorithm',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-030', 'LES-124'],
    relatedLessonIds: ['LES-124'],
    prevLessonId: 'LES-124',
    nextLessonId: 'LES-126',
    tags: ['geospatial', 'geohash', 'quadtree', 'rtree', 'h3', 's2', 'postgis', 'haversine'],
    title: 'Geospatial Indexing: Geohash, Quadtrees, R-Trees and H3 Grids',
    summary: 'Understand why plain SQL latitude/longitude range scans stall, how Geohash, Quadtrees, R-Trees (GiST), Google S2, and Uber H3 index 2D/spherical coordinates, and how neighbor-cell checks prevent boundary-edge misses.',
    outcomePreview: 'You will select the right spatial index for static POIs vs moving fleets and fix geohash edge-boundary misses with Haversine filtering.',
    whyItMatters: 'Two shops sitting 100 meters apart across a grid seam share completely different Geohash prefixes. Missing neighbor lookup silently hides the closest restaurant, hospital, or driver.',
    learningObjectives: [
      'Explain why two separate B+Tree indexes on latitude and longitude perform poorly for 2D radius queries.',
      'Handle geohash boundary-edge lookups by querying the target cell plus surrounding neighbor cells, then filtering by Haversine distance.',
      'Compare Geohash, Quadtree, R-Tree (PostGIS GiST), S2, and H3 hexagonal grids for real location workloads.',
    ],
    prerequisiteReview: [
      { concept: 'Trees & Spatial Partitioning', recap: 'Hierarchical splits narrow billions of candidates down to a small bounding box.', lessonId: 'LES-030' },
      { concept: 'Inverted Indexes', recap: 'Search systems combine text postings with geo-filters in one query plan.', lessonId: 'LES-124' },
    ],
    coreExplanation: {
      intuition: 'B+Trees sort along a single 1D line. A map is 2D on a curved sphere. Spatial indexes either fold 2D coordinates into sortable cell IDs (Geohash, S2, H3) or store nested bounding boxes in a tree (R-Tree, Quadtree).',
      definition: 'Spatial indexing organizes points, lines, and polygons into hierarchical regions so radius, bounding-box, and point-in-polygon queries prune irrelevant areas early, followed by exact spherical distance or geometry checks.',
      keyTerms: [
        { term: 'Geohash', meaning: 'Base32 Z-order curve string encoding interleaved latitude and longitude bits; longer shared prefixes imply closer cells except across grid seams.' },
        { term: 'Quadtree', meaning: 'In-memory adaptive tree splitting dense 2D boxes into 4 quadrants so dense cities get fine cells and empty oceans stay coarse.' },
        { term: 'H3', meaning: 'Hierarchical hexagonal global grid where every hexagon has 6 equidistant neighbors, avoiding diagonal distance skew present in square grids.' },
      ],
      mechanics: [
        'Geohash suffers a classic boundary-edge bug: two points 50 meters apart on opposite sides of the prime meridian or cell boundary can differ at their very first character. Query the center cell plus all 8 neighbors.',
        'R-Trees (PostgreSQL PostGIS 3.7.0 GiST indexes) group arbitrary geometries (points, lines, polygons) into minimum bounding rectangles (MBRs). Filter fast by MBR, then recheck exact shape/distance.',
        'H3 assigns a fixed 64-bit integer cell ID at resolutions 0 through 15, making moving-fleet lookups fast key-value reads with uniform k-ring neighbor expansion.',
      ],
      internalSteps: [
        'Choose cell resolution or tree depth matching target search radius.',
        'Candidate phase: fetch items from target cell plus neighbor cells (or overlapping R-Tree MBRs).',
        'Refine phase: compute exact Haversine or PostGIS geography distance and sort/filter by true radius.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les125-spatial',
        kind: 'comparison',
        title: 'Geohash vs Quadtree vs R-Tree vs H3 Hexagons',
        caption: 'Trade-offs between grid cell encodings and hierarchical bounding-box trees.',
        explanation: 'Static polygon joins fit PostGIS R-Trees; high-write moving vehicles fit H3 or Geohash in memory.',
        table: {
          headers: ['Index', 'Shape / Structure', 'Update Cost', 'Best For'],
          rows: [
            ['Geohash (Base32)', 'Rectangles (Z-order)', 'O(1) key swap', 'Prefix caches & simple KV lookups (check 9 cells)'],
            ['Quadtree', 'Adaptive 4-way split', 'Moderate (rebalance)', 'Skewed static POIs (dense city vs sparse rural)'],
            ['R-Tree (PostGIS GiST)', 'Nested MBR boxes', 'Higher on heavy writes', 'Polygons, lines, geofences & complex SQL joins'],
            ['H3 Hexagons', 'Uniform 6-neighbor hex', 'O(1) cell ID swap', 'Equidistant radius rings & live dispatch/analytics'],
          ],
        },
      },
      {
        id: 'diag-les125-pipeline',
        kind: 'flowchart',
        title: 'Two-Stage Spatial Query (Filter -> Refine)',
        caption: 'Avoid running trigonometry across millions of rows.',
        explanation: 'Coarse index lookup cuts candidates by >99%; exact Haversine distance runs only on the tiny shortlist.',
        items: [
          { label: 'User (lat, lon, r)', detail: 'Target cell + ring', tone: 'default' },
          { label: 'Index Lookup', detail: 'Geohash 9 cells / H3 k-ring / MBR', tone: 'accent' },
          { label: 'Exact Haversine', detail: 'Drop corner false positives', tone: 'ok' },
          { label: 'Sort + Optional ETA', detail: 'Return top-K closest', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Spotting the Geohash boundary-edge bug',
        scenario: 'Two coffee shops sit 120 meters apart across a Geohash precision-5 boundary (`u4pru` vs `u4prv`).',
        steps: [
          'Prefix-only query for `u4pru` misses the closer shop inside `u4prv`.',
          'Expand lookup to target cell plus all 8 neighbors, then filter results using Haversine distance <= 1 km.',
        ],
        conclusion: 'Always combine neighbor-cell expansion with an exact distance refinement step.',
      },
    ],
    codeExamples: [
      {
        title: 'Neighbor-cell check and Haversine spherical distance filter',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
const places = [
  { name: 'Cafe A (same cell)', cell: 'c0_0', lat: 37.775, lon: -122.419 },
  { name: 'Cafe B (neighbor cell)', cell: 'c0_1', lat: 37.776, lon: -122.417 },
  { name: 'Cafe C (far)', cell: 'c5_9', lat: 37.82, lon: -122.49 },
];
const neighborCells = new Set(['c0_0', 'c0_1']);
const hits = places
  .filter((p) => neighborCells.has(p.cell))
  .map((p) => ({ name: p.name, km: Number(haversineKm(37.775, -122.418, p.lat, p.lon).toFixed(3)) }))
  .filter((p) => p.km <= 1.0);
console.log(JSON.stringify(hits));`,
        explanation: [
          'Prunes distant points via a neighbor cell set lookup before running exact spherical Haversine distance on survivors.',
        ],
        expectedOutput: `[{"name":"Cafe A (same cell)","km":0.088},{"name":"Cafe B (neighbor cell)","km":0.142}]`,
        executionVerified: true,
        complexity: { time: 'O(candidates in ring)', space: 'O(1) extra' },
      },
    ],
    practicalApplication: {
      summary: 'Drives nearby discovery, geofencing alerts, delivery dispatch, and spatial analytics across cities and fleets.',
      realSystems: [
        { system: 'PostGIS 3.7.0', howUsed: 'PostgreSQL extension supporting GiST/SP-GiST R-Tree indexes, geography/geometry types, and exact ST_DWithin joins.' },
        { system: 'Uber H3', howUsed: 'Open-source hexagonal discrete global grid powering spatial bucketing, surge zones, and uniform k-ring dispatch.' },
      ],
    },
    tradeoffs: {
      benefits: ['Sub-10ms proximity queries without scanning full coordinate tables.'],
      costsAndLimits: ['Fixed-resolution grids suffer skew in dense cities; R-Trees cost more on high-frequency moving writes.'],
      whenToUse: ['Any nearby search, geofence check, polygon join, or location-ranked discovery API.'],
      whenNotToUse: ['Pure country/city string lookups where a standard B+Tree index on city_id suffices.'],
      alternatives: [
        { option: 'Google S2 Geometry', strengths: 'Hilbert curve preserves locality on a sphere', weaknesses: 'Slightly steeper API than Geohash', bestFor: 'Global spherical region coverings' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using Euclidean planar distance directly on raw latitude/longitude degrees.', whyItHappens: 'Simple Pythagorean formula.', howToAvoid: 'Longitude degrees shrink toward poles; use Haversine, Vincenty, or PostGIS geography (EPSG:4326).' },
      { mistake: 'Mixing Web Mercator (EPSG:3857) coordinates for area or distance measurement.', whyItHappens: 'Web maps render in EPSG:3857.', howToAvoid: 'Web Mercator distorts polar sizes severely; compute distances/areas on ellipsoidal geography or equal-area projections.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why must a Geohash proximity search check the 8 neighboring cells?', options: ['Geohash prefixes are always unique worldwide', 'Two very close points across a cell seam can have completely different prefixes', 'Neighbor cells store a second copy of every point', 'Proximity queries cannot use indexes'], correctIndex: 1, explanation: 'Points near a cell edge can sit in adjacent cells with unrelated prefixes. Searching only the home cell misses those neighbors.' },
      { id: 'q2', question: 'Why do H3 hexagons simplify k-ring proximity expansion compared to square grids?', options: ['Hexagons ignore latitude distortion entirely', 'All 6 neighbor cells are equidistant from the center cell', 'Hexagons cannot share edges', 'Square grids have no diagonal neighbors'], correctIndex: 1, explanation: 'A hexagon has six neighbors at equal center-to-center distance. Square grids mix edge and farther diagonal neighbors, which complicates radius expansion.' },
    ],
    exercises: [
      { id: 'ex-les125-1', title: 'Spot the boundary-edge bug', prompt: 'A user at 0.0001 lon searches for a pharmacy at -0.0001 lon using Geohash prefix matching only. Why does the query return zero results?', requirements: ['Explain prefix divergence and fix.'], hints: ['Think about the prime meridian seam.'], evaluationCriteria: ['Identifies seam and 9-cell + distance fix'], solution: 'Points straddling the prime meridian (or any cell seam) diverge in the very first/early Geohash characters. Fix by querying the center cell plus all 8 neighbors and filtering by Haversine distance.' },
    ],
    interviewConnection: {
      summary: 'Classic system design question for proximity services, ride-hailing dispatch, and map search.',
      qbankSubjects: ['high-level-design', 'dbms-sql', 'dsa'],
      commonPrompts: ['Compare Geohash vs Quadtree vs R-Tree vs H3 for nearby search.', 'Why do two B+Tree indexes fail for 2D radius queries?'],
      followUps: ['How would you handle static POIs vs moving delivery drivers differently?', 'What CRS pitfalls break distance queries?'],
    },
    furtherLearning: [{ title: 'Hybrid Search & Retrieval Engineering', reason: 'Combine BM25 text ranking, vector embeddings, and geo filters.', lessonId: 'LES-124' }],
    references: [
      { title: 'PostGIS 3.7 Documentation', url: 'https://postgis.net/documentation/', kind: 'doc', note: 'Spatial indexing, GiST R-Trees, and geography distance.' },
      { title: 'Uber H3 Hexagonal Grid Docs', url: 'https://h3geo.org/docs/', kind: 'doc', note: 'Discrete global hexagonal spatial index.' },
    ],
  },
];
