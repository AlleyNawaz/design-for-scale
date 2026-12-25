import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const NOSQL_STORAGE_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-065',
    domainId: 'DOM-09',
    courseId: 'CRS-15',
    moduleId: 'MOD-15-01',
    lessonType: 'database',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-056', 'LES-061'],
    relatedLessonIds: ['LES-066', 'LES-088', 'LES-090'],
    prevLessonId: 'LES-064',
    nextLessonId: 'LES-066',
    tags: ['nosql', 'redis', 'mongodb', 'cassandra', 'dynamodb', 'key-value', 'document', 'wide-column'],
    title: 'Key-Value, Document and Wide-Column Stores (Redis, MongoDB, Cassandra)',
    summary: 'Model data correctly across key-value (Redis), document (MongoDB), and wide-column/partitioned stores (Cassandra, DynamoDB) without repeating relational anti-patterns or assuming all NoSQL shares identical consistency.',
    outcomePreview: 'You will pick between embedding vs referencing in MongoDB, design query-first partition+clustering keys in Cassandra/DynamoDB, and configure Redis TTL/eviction safely.',
    whyItMatters: 'NoSQL is not a single database type or a license to ignore data modeling. Designing MongoDB like SQL tables or Cassandra without knowing query shapes causes severe read amplification, hot partitions, and outages.',
    learningObjectives: [
      'Compare Key-Value (Redis), Document (MongoDB), and Wide-Column (Cassandra / DynamoDB) storage models, indexing, transactions, and scaling.',
      'Decide between embedding and referencing documents based on read cohesion, update frequency, and document size limits (e.g., MongoDB 16 MB BSON cap).',
      'Design Cassandra/DynamoDB partition + clustering keys preventing unbounded partitions and hot-key skew.',
    ],
    prerequisiteReview: [
      { concept: 'LSM Trees & Compaction', recap: 'Cassandra and RocksDB-backed KV stores use sequential append logs and background compaction.', lessonId: 'LES-061' },
    ],
    coreExplanation: {
      intuition: 'Relational databases model data once around normalized entities and support ad-hoc JOINs later. Wide-column and KV stores flip the script: you design tables around the exact queries your app will run, duplicating data deliberately to keep every lookup on a single partition.',
      definition: 'Key-Value stores map opaque keys to values/structures (Redis: strings, hashes, sorted sets, streams in RAM with optional RDB/AOF persistence). Document stores hold nested JSON/BSON records (MongoDB supports secondary indexes and multi-document ACID transactions, though single-document writes are cheapest). Wide-column / partitioned stores (Cassandra, DynamoDB) distribute rows by partition key and sort within each partition by clustering/sort key.',
      keyTerms: [
        { term: 'Embedding vs Referencing', meaning: 'Embed bounded sub-items always read together (order line items); reference unbounded or independently updated collections (user comments, followers).' },
        { term: 'Partition Key vs Clustering Key', meaning: 'Partition key decides WHICH node stores the row; clustering/sort key decides the physical sorted order INSIDE that partition.' },
        { term: 'Consistency Myth', meaning: 'Not all NoSQL databases are "eventually consistent": DynamoDB offers strongly consistent reads per request, MongoDB supports majority write/read concern, and Cassandra tunes CL per query (ONE, QUORUM, ALL).' },
      ],
      mechanics: [
        'Redis runs commands mostly single-threaded over an event loop in RAM: O(N) commands like KEYS * on millions of keys block every other client! Use SCAN, explicit TTLs, and bounded maxmemory eviction policies (e.g., allkeys-lru for cache; noeviction for durable queues).',
        'MongoDB 16 MB document limit: NEVER push unbounded logs or comments into an embedded array on a User document; use a separate referenced collection or bucket pattern.',
        'Cassandra data modeling: query-first (one table per access pattern), keep partition sizes bounded (bucket by day/week for time-series), and avoid ALLOW FILTERING scans in production.',
      ],
      internalSteps: [
        'List the top read/write queries and expected cardinality before picking a NoSQL engine.',
        'If queries require arbitrary ad-hoc JOINs and complex ACID invariants, stick with PostgreSQL/MySQL.',
        'When choosing NoSQL, design keys directly around single-partition reads and bounded item sizes.',
        'Configure explicit TTLs, persistence mode, and consistency levels matching business risk.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les065-cmp',
        kind: 'comparison',
        title: 'Honest comparison of three major NoSQL categories',
        caption: 'Consistency and transactions vary sharply by engine and query setting.',
        explanation: 'Choose the data model whose primary access path matches your bottleneck.',
        table: {
          headers: ['Store', 'Data Model', 'Strength', 'Key Pitfall'],
          rows: [
            ['Redis', 'In-memory KV + structures', 'Sub-ms cache, rate limits, sorted sets, locks', 'RAM cap, blocking KEYS *, eviction policy mistakes'],
            ['MongoDB', 'BSON Document', 'Flexible nested records, rich secondary indexes', '16 MB unbounded array growth, slow cross-shard txns'],
            ['Cassandra / DynamoDB', 'Partition + Sort Key', 'Massive horizontal write scale, predictable key reads', 'Hot partition keys, tombstones, no ad-hoc JOINs'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Avoiding an unbounded MongoDB document and Cassandra hot partition',
        scenario: 'An IoT fleet emits 1,000 sensor readings/sec per device. Naive design embeds all readings in one Device document (MongoDB) or uses device_id alone as Cassandra partition key.',
        steps: [
          'MongoDB breaks at the 16 MB BSON limit; switch to a bucket collection keyed by (device_id, hour_bucket) storing ~3,600 readings per document.',
          'Cassandra partition grows unboundedly; change PRIMARY KEY to ((device_id, day_bucket), recorded_at) so old days stay bounded and expire cleanly.',
        ],
        conclusion: 'Time-bucketing keeps both document sizes and partition sizes predictable forever.',
      },
    ],
    codeExamples: [
      {
        title: 'Query-first wide-column bucket key simulator in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function bucketKey(deviceId, isoTimestamp) {
  const day = isoTimestamp.slice(0, 10);
  return \`\${deviceId}#\${day}\`;
}

const partitions = new Map();
function writeReading(deviceId, ts, tempC) {
  const pk = bucketKey(deviceId, ts);
  const rows = partitions.get(pk) ?? [];
  rows.push({ ts, tempC });
  rows.sort((a, b) => a.ts.localeCompare(b.ts));
  partitions.set(pk, rows);
}

writeReading('dev-9', '2026-12-26T10:05:00Z', 42);
writeReading('dev-9', '2026-12-26T10:01:00Z', 40);
writeReading('dev-9', '2026-12-27T00:02:00Z', 39);

console.log('partition count:', partitions.size);
console.log('2026-12-26 ordered:', JSON.stringify(partitions.get('dev-9#2026-12-26')));`,
        explanation: [
          'Splitting by (device_id, day) prevents a single sensor partition from growing infinitely across years.',
          'Sorting inside each partition by recorded timestamp mirrors Cassandra clustering keys for fast range slices.',
        ],
        expectedOutput: `partition count: 2
2026-12-26 ordered: [{"ts":"2026-12-26T10:01:00Z","tempC":40},{"ts":"2026-12-26T10:05:00Z","tempC":42}]`,
        executionVerified: true,
        complexity: { time: 'O(k log k) simulated sort; O(log k) LSM insert', space: 'O(readings)' },
      },
    ],
    practicalApplication: {
      summary: 'Teams routinely pair PostgreSQL for system-of-record billing with Redis for fast ephemeral state.',
      realSystems: [
        { system: 'Redis Rate Limiters & Sessions', howUsed: 'Sub-millisecond atomic INCR/Lua scripts and TTL expiry keep hot metadata off the primary SQL database.' },
        { system: 'DynamoDB On-Demand / Cassandra', howUsed: 'Serves massive single-key lookup tables (cart state, inbox timelines) with predictable partition scaling.' },
      ],
    },
    tradeoffs: {
      benefits: ['Horizontal write scale and tailored data structures (sorted sets, embedded aggregates).'],
      costsAndLimits: ['Duplicated denormalized tables complicate updates; weak ad-hoc querying forces planning queries upfront.'],
      whenToUse: ['Pick Redis for ephemeral low-latency caches/counters; MongoDB for cohesive nested documents; Cassandra/DynamoDB for massive known-key write scale.'],
      whenNotToUse: ['Do not abandon PostgreSQL simply because a schema evolves occasionally; JSONB covers semi-structured metadata cleanly.'],
      alternatives: [
        { option: 'PostgreSQL + JSONB', strengths: 'Full ACID + relational JOINs + GIN index', weaknesses: 'Single primary write ceiling', bestFor: 'Most apps needing both structure and flexible attributes' },
      ],
    },
    commonMistakes: [
      { mistake: 'Running Redis KEYS * in production.', whyItHappens: 'Convenient in tiny local dev datasets.', howToAvoid: 'Always use iterative SCAN or maintain an explicit index Set.' },
      { mistake: 'Claiming all NoSQL databases sacrifice ACID and strong consistency.', whyItHappens: 'Outdated 2012 blog slogans.', howToAvoid: 'Check the exact engine mode (DynamoDB strongly consistent read, MongoDB w:majority txn, Cassandra LOCAL_QUORUM).' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'In Cassandra / DynamoDB modeling, what does the partition key determine?',
        options: ['JSON indentation', 'Which storage shard/node holds the rows and how traffic distributes across the cluster', 'SQL table color', 'Backup encryption algorithm'],
        correctIndex: 1,
        explanation: 'A skewed partition key funnels excessive traffic onto a single node even in a 50-node cluster.',
      },
      {
        id: 'q2',
        question: 'Why should an IoT MongoDB schema avoid pushing infinite sensor readings into one Device document array?',
        options: ['MongoDB forbids arrays', 'Unbounded arrays hit the 16 MB BSON limit and cause costly document reallocations', 'Redis deletes them', 'SQL rejects JSON'],
        correctIndex: 1,
        explanation: 'Use time-bucketed documents or separate referenced collections for unbounded streams.',
      },
    ],
    exercises: [
      {
        id: 'ex-les065-1',
        title: 'Choose embedding vs referencing',
        prompt: 'For an E-Commerce MongoDB model, decide whether to embed or reference: (a) 3 shipping addresses on a User, (b) 50,000 product reviews on a Product, (c) line items snapshot on an Order.',
        requirements: ['Justify bounded size + consistency on each.'],
        hints: ['Check whether items change independently or grow unboundedly.'],
        evaluationCriteria: ['(a) embed, (b) reference, (c) embed snapshot with clear rationale.'],
        solution: '(a) Embed addresses (tiny bounded array always read with user). (b) Reference reviews in own collection (unbounded growth, paginated). (c) Embed Order line-item snapshot (immutable historical price/title read with Order).',
      },
    ],
    interviewConnection: {
      summary: 'High-frequency interview topic comparing relational vs Redis/MongoDB/Cassandra/DynamoDB.',
      qbankSubjects: ['dbms-sql', 'high-level-design', 'distributed-systems'],
      commonPrompts: [
        'When do you pick PostgreSQL vs DynamoDB/Cassandra vs MongoDB vs Redis?',
        'How do you eliminate a hot partition key in DynamoDB or Cassandra?',
      ],
      followUps: ['How does Redis persist data (RDB vs AOF)?', 'What happens in Cassandra if you run SELECT * WHERE non_key = x?'],
    },
    furtherLearning: [
      { title: 'Graph, Time-Series, Object Storage and Distributed SQL (NewSQL)', reason: 'Explore search, analytics, vector, graph, and globally consistent SQL engines.', lessonId: 'LES-066' },
    ],
    references: [
      { title: 'Redis Documentation: Key Eviction & Persistence', url: 'https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/', kind: 'doc', note: 'Official comparison of RDB snapshots and AOF durability.' },
      { title: 'AWS DynamoDB Developer Guide: Best Practices for Partition Keys', url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html', kind: 'doc', note: 'Concrete strategies avoiding hot partitions.' },
    ],
  },
  {
    id: 'LES-066',
    domainId: 'DOM-09',
    courseId: 'CRS-15',
    moduleId: 'MOD-15-01',
    lessonType: 'database',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-061', 'LES-065'],
    relatedLessonIds: ['LES-122', 'LES-124', 'LES-129'],
    prevLessonId: 'LES-065',
    nextLessonId: 'LES-067',
    tags: ['neo4j', 'graph-db', 'time-series', 'clickhouse', 'elasticsearch', 'vector-db', 'hnsw', 'newsql'],
    title: 'Graph, Time-Series, Object Storage and Distributed SQL (NewSQL)',
    summary: 'Differentiate graph DBs (Neo4j), time-series downsampling, search engines (Elasticsearch/OpenSearch), columnar OLAP (ClickHouse), vector search (HNSW/IVF/pgvector), object storage, and NewSQL.',
    outcomePreview: 'You will avoid misusing search/analytics engines as primary transactional DBs and choose honestly between dedicated vector DBs and Postgres + pgvector.',
    whyItMatters: 'Modern platforms combine specialized storage engines behind one system-of-record database. Using Elasticsearch as your primary bank ledger or PostgreSQL for 100 TB raw log scans both fail predictably.',
    learningObjectives: [
      'Explain why search engines (Elasticsearch/OpenSearch) and columnar OLAP (ClickHouse) are NOT general-purpose transactional OLTP databases.',
      'Compare Graph DBs (Neo4j index-free adjacency), Time-Series retention/downsampling, and Object Storage (S3/GCS immutable blobs).',
      'Compare approximate nearest-neighbor Vector search (HNSW vs IVF), hybrid BM25+vector retrieval, and NewSQL (CockroachDB/Spanner).',
    ],
    prerequisiteReview: [
      { concept: 'Columnar Storage & LSM', recap: 'Grouping values by column enables vectorized scans and aggressive compression.', lessonId: 'LES-061' },
    ],
    coreExplanation: {
      intuition: 'A toolbox holds a wrench, a saw, and a multimeter. You store authoritative money rows in a transactional vault (PostgreSQL/NewSQL), search text with an inverted index (Elasticsearch/OpenSearch), scan billions of analytics events in columns (ClickHouse), and put videos/backups in cheap blob warehouses (S3).',
      definition: 'Specialized storage systems optimize specific query patterns: Graph DBs accelerate multi-hop edge traversals; Time-Series DBs optimize append-only timestamps + downsampling; Search engines use inverted indexes for full-text ranking (BM25); OLAP columnar stores run vectorized aggregations; Vector indexes (HNSW/IVF) perform approximate nearest-neighbor similarity search; NewSQL distributes ACID transactions via Raft/Paxos consensus.',
      keyTerms: [
        { term: 'HNSW vs IVF (Vector Indexes)', meaning: 'HNSW builds multi-layer proximity graphs (fast high recall, RAM-heavy); IVF clusters vectors into buckets (smaller RAM, tune nprobe for recall vs speed).' },
        { term: 'Hybrid Search', meaning: 'Combining exact keyword/BM25 lexical scoring with semantic vector similarity (often merged via Reciprocal Rank Fusion) so exact IDs and concepts both rank well.' },
        { term: 'Object Storage (S3/GCS)', meaning: 'Flat immutable key->blob store for images, videos, Parquet files, and DB backups (high durability, high TTFB vs local SSD).' },
        { term: 'NewSQL (CockroachDB / Spanner)', meaning: 'Relational SQL + distributed ACID transactions across regions using Raft/Paxos replication, trading higher commit latency for global consistency.' },
      ],
      mechanics: [
        'Elasticsearch/OpenSearch warning: near-real-time segment refreshes (default ~1s) and lack of general multi-document ACID transactions mean it should serve as a derived search index rebuilt from PostgreSQL/Kafka, never the sole source of truth.',
        'ClickHouse warning: excels at batch-inserted billions-of-rows GROUP BY aggregations; terrible for single-row random UPDATE/DELETE OLTP workloads.',
        'Vector choice: up to a few million vectors alongside SQL filters, PostgreSQL + pgvector avoids operating an extra database. Dedicated vector engines (Qdrant, Milvus, Pinecone) earn their ops cost at huge scale or specialized multi-tenant filtering.',
      ],
      internalSteps: [
        'Keep one authoritative OLTP source of truth (PostgreSQL, MySQL, or NewSQL).',
        'Derive specialized read stores (search, OLAP, vector) asynchronously via CDC/outbox.',
        'Store large media blobs and Parquet exports in object storage, keeping only URLs/hashes in SQL.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les066-spec',
        kind: 'comparison',
        title: 'Specialized storage systems matched honestly to workloads',
        caption: 'Never misuse a search or columnar OLAP engine as a primary transactional bank ledger.',
        explanation: 'Use CDC or Outbox workers to feed derived indexes safely from your primary OLTP store.',
        table: {
          headers: ['Category / Example', 'Core Strength', 'Do NOT Use As'],
          rows: [
            ['Graph (Neo4j)', '3+ hop social/fraud traversals', 'Bulk billing ledger or large blob store'],
            ['Time-Series (Timescale/Influx)', 'High-ingest metrics + downsampling', 'Arbitrary multi-table OLTP joins'],
            ['Search (Elasticsearch/OpenSearch)', 'Full-text BM25, typo facets', 'Primary ACID system of record'],
            ['Columnar OLAP (ClickHouse)', 'Billions-row GROUP BY analytics', 'Row-by-row frequent UPDATE/DELETE'],
            ['Vector (pgvector / Qdrant)', 'Semantic ANN similarity (HNSW/IVF)', 'Exact SQL accounting'],
            ['NewSQL (CockroachDB/Spanner)', 'Geo-distributed ACID SQL', 'Tiny single-region app needing sub-ms local writes'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Designing cosine similarity ranking for hybrid search',
        scenario: 'User queries "error 429 retry backoff". Pure vectors capture semantic backoff docs but may miss exact error code 429; pure keyword misses synonym guides.',
        steps: [
          'Run BM25 lexical lookup for exact code "429".',
          'Run cosine similarity over HNSW embeddings for semantic concept.',
          'Merge both ranked lists cleanly using Reciprocal Rank Fusion: score = sum(1 / (60 + rank)).',
        ],
        conclusion: 'Hybrid search consistently outperforms either vector-only or keyword-only retrieval on technical docs.',
      },
    ],
    codeExamples: [
      {
        title: 'Cosine similarity + Reciprocal Rank Fusion (RRF) in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function rrf(rankings, k = 60) {
  const scores = new Map();
  for (const list of rankings) {
    list.forEach((docId, idx) => scores.set(docId, (scores.get(docId) ?? 0) + 1 / (k + idx + 1)));
  }
  return [...scores.entries()].sort((a, b) => b[1] - a[1]);
}

const sim = cosine([1, 1, 0], [1, 0.8, 0]).toFixed(3);
const fused = rrf([['doc-429', 'doc-retry', 'doc-tls'], ['doc-retry', 'doc-429', 'doc-cache']]);
console.log('cosine:', sim);
console.log('top RRF:', fused[0][0], fused[0][1].toFixed(4), '| second:', fused[1][0]);`,
        explanation: [
          'cosine() measures directional closeness between embedding vectors regardless of magnitude.',
          'RRF merges exact keyword ranks and semantic vector ranks cleanly without fragile raw-score normalization.',
        ],
        expectedOutput: `cosine: 0.994
top RRF: doc-429 0.0325 | second: doc-retry`,
        executionVerified: true,
        complexity: { time: 'O(d) cosine, O(R log R) RRF', space: 'O(R)' },
      },
    ],
    practicalApplication: {
      summary: 'Modern polyglot architectures stay clean by keeping one authoritative primary DB and deriving specialized views.',
      realSystems: [
        { system: 'PostgreSQL + pgvector + S3', howUsed: 'Keeps operational simplicity high for early AI/RAG products before needing separate clusters.' },
        { system: 'ClickHouse + Kafka', howUsed: 'Absorbs massive streaming telemetry for sub-second dashboard rollups.' },
      ],
    },
    tradeoffs: {
      benefits: ['Orders-of-magnitude speedup on analytics, text search, graph hops, and semantic retrieval.'],
      costsAndLimits: ['Every extra database adds sync lag, backup pipelines, IAM policies, and on-call complexity.'],
      whenToUse: ['Add a specialized store only after measuring real bottlenecks in PostgreSQL/MySQL.'],
      whenNotToUse: ['Never store authoritative financial balances exclusively in Elasticsearch or ClickHouse.'],
      alternatives: [
        { option: 'PostgreSQL Extensions (pgvector, TimescaleDB, tsvector)', strengths: 'Zero extra network/sync pipeline', weaknesses: 'Ceiling at massive analytical/vector scale', bestFor: 'Small to mid-scale products' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using Elasticsearch as primary database with zero backup source of truth.', whyItHappens: 'Skipping PostgreSQL to move fast early.', howToAvoid: 'Write authoritative state to SQL and treat search indexes as rebuildable projections.' },
      { mistake: 'Expecting 100% exact recall from HNSW/IVF approximate search.', whyItHappens: 'Ignoring the "A" in ANN.', howToAvoid: 'Measure Recall@K against exact scan on a labeled evaluation set.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why should Elasticsearch/OpenSearch generally NOT be used as the sole authoritative database for financial orders?',
        options: ['It cannot store JSON', 'It is optimized as a near-real-time inverted search index rather than a multi-document ACID system of record', 'It forbids HTTPS', 'It deletes rows daily'],
        correctIndex: 1,
        explanation: 'Treat search engines as derived read indexes fed from an ACID primary store.',
      },
      {
        id: 'q2',
        question: 'What is the main operational advantage of pgvector over adding a standalone vector database early on?',
        options: ['Infinite RAM', 'Reuses existing ACID transactions, SQL metadata joins, backups, and access controls with zero sync lag', 'Eliminates embeddings', 'Replaces GPUs'],
        correctIndex: 1,
        explanation: 'Starting with pgvector removes an entire extra database cluster until scale genuinely requires separation.',
      },
    ],
    exercises: [
      {
        id: 'ex-les066-1',
        title: 'Pick the right polyglot stack for 3 features',
        prompt: 'Assign storage engines to: (1) 50 MB user-uploaded PDFs, (2) customer invoices requiring strict transactions, (3) 20B event rows queried for daily revenue rollups.',
        requirements: ['State why each alternative is a poor fit.'],
        hints: ['Object storage, OLTP SQL, columnar OLAP.'],
        evaluationCriteria: ['Accurate pairing and clear separation of source-of-truth vs analytics.'],
        solution: '(1) Object storage (S3/GCS) with metadata pointer in SQL (avoid bloating DB backups). (2) PostgreSQL/MySQL ACID primary (avoid ClickHouse/ES). (3) ClickHouse/Parquet OLAP fed via CDC/ETL.',
      },
    ],
    interviewConnection: {
      summary: 'Directly tests architectural judgment across AI/RAG, search, analytics, and global SQL interviews.',
      qbankSubjects: ['dbms-sql', 'data-engineering', 'ai-ml-systems'],
      commonPrompts: [
        'Compare Elasticsearch, ClickHouse, and PostgreSQL: why do teams run all three?',
        'When do you use PostgreSQL + pgvector vs a dedicated vector database?',
      ],
      followUps: ['How does HNSW trade memory for query speed?', 'What latency cost does global NewSQL pay on cross-region writes?'],
    },
    furtherLearning: [
      { title: 'Fallacies of Distributed Computing, Partial Failures and Timeouts', reason: 'Move from storage engines into multi-node distributed reliability.', lessonId: 'LES-087' },
    ],
    references: [
      { title: 'ClickHouse Documentation: MergeTree Engine', url: 'https://clickhouse.com/docs/en/engines/table-engines/mergetree-family/mergetree', kind: 'doc', note: 'How immutable columnar parts drive vectorized OLAP scans.' },
      { title: 'pgvector Documentation (GitHub)', url: 'https://github.com/pgvector/pgvector', kind: 'doc', note: 'HNSW and IVFFlat vector indexing options inside PostgreSQL.' },
    ],
  },
];
