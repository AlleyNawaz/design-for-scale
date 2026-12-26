import type { LessonV2 } from '@/domain/lesson-v2-schema';

export const DATA_ENGINEERING_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-122',
    domainId: 'DOM-20',
    courseId: 'CRS-32',
    moduleId: 'MOD-32-01',
    lessonType: 'database',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-058', 'LES-066'],
    relatedLessonIds: ['LES-123', 'LES-121'],
    prevLessonId: 'LES-121',
    nextLessonId: 'LES-123',
    tags: ['olap', 'oltp', 'parquet', 'columnar', 'star-schema', 'data-modeling'],
    title: 'OLTP vs OLAP, Columnar Storage (Parquet) and Star Schema Modeling',
    summary: 'Compare row-oriented transactional stores against columnar analytical formats (Parquet/ORC) with zone-map pruning, dictionary/RLE encoding, and dimensional star schemas.',
    outcomePreview: 'You will model fact and dimension tables cleanly and quantify why columnar pruning slashes analytical bytes scanned.',
    whyItMatters: 'Running revenue aggregations over wide row-store tables wastes 90%+ of disk I/O reading untouched columns and stalls live checkout traffic.',
    learningObjectives: [
      'Quantify column pruning, dictionary/RLE encoding, and row-group min/max zone-map skipping in Parquet/ORC.',
      'Model star schemas separating numeric event facts from descriptive dimensions with explicit grain.',
    ],
    prerequisiteReview: [
      { concept: 'SQL Aggregations & Pages', recap: 'OLTP stores full rows inside 8 KB pages tuned for point reads/writes.', lessonId: 'LES-058' },
    ],
    coreExplanation: {
      intuition: 'Reading one row across 50 columns suits a receipt printer (row store). Summing one revenue column across 10M orders suits reading one vertical column strip (Parquet).',
      definition: 'Columnar formats store values of each column contiguously inside row groups accompanied by min/max statistics, enabling compression and skipping untouched columns and chunks.',
      keyTerms: [
        { term: 'Grain', meaning: 'Exact business meaning of one row in a fact table (for example, one order line item).' },
        { term: 'Predicate Pushdown', meaning: 'Skipping entire Parquet row groups using footer min/max statistics before decompressing data.' },
      ],
      mechanics: [
        'Dictionary encoding replaces repeated low-cardinality strings (country codes) with compact integers; RLE collapses repeated runs.',
        'Star schemas join one central fact table directly to denormalized dimensions for fast BI queries with fewer joins.',
      ],
      internalSteps: [
        'Declare explicit fact grain before picking columns.',
        'Store facts partitioned carefully (date/region) in 128 MB to 512 MB Parquet files.',
        'Join dimension attributes using surrogate keys handling SCD Type 2 history where needed.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les122-layout',
        kind: 'comparison',
        title: 'Row Store vs Columnar (Parquet) Scan for SUM(revenue)',
        caption: 'Columnar layouts read only the needed column strip plus lightweight stats.',
        explanation: 'Row pages pull unused text/JSON fields into RAM unnecessarily during wide aggregations.',
        table: {
          headers: ['Workload', 'Row Store (OLTP)', 'Columnar (Parquet/OLAP)'],
          rows: [
            ['Lookup single order_id', 'Fast (1 page read)', 'Poor (scatters across columns)'],
            ['SUM(revenue) over 10M rows', 'Reads all columns', 'Reads revenue column only'],
            ['Compression on country codes', 'Moderate', 'High (RLE / dictionary)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Designing a SaaS subscription star schema',
        scenario: 'Product needs MRR by plan tier, country, and month.',
        steps: [
          'Fact table: fact_subscription_events (grain: one billing event per tenant per day) with mrr_cents, seats.',
          'Dimensions: dim_date, dim_tenant (SCD2 plan/country history), dim_plan.',
        ],
        conclusion: 'Explicit grain prevents double-counting when joining monthly totals.',
      },
    ],
    codeExamples: [
      {
        title: 'Row vs column bytes-scanned comparison in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const rows = 1_000_000;
const rowBytes = 500; // 25 columns incl. text/JSON
const revenueColBytes = 8; // float64 / int64
const rleCompressedCol = 2.5; // illustrative avg compressed bytes/value
console.log('rowMB:', (rows * rowBytes) / 1e6, 'colMB:', (rows * revenueColBytes) / 1e6, 'compressedMB:', (rows * rleCompressedCol) / 1e6);`,
        explanation: [
          'Compares scanning full 500-byte OLTP rows against reading only an 8-byte revenue column strip.',
        ],
        expectedOutput: `rowMB: 500 colMB: 8 compressedMB: 2.5`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Backbone of Snowflake, BigQuery, ClickHouse, DuckDB, and Spark lakehouses.',
      realSystems: [
        { system: 'Apache Parquet', howUsed: 'Open columnar format with row-group stats used across Spark, Trino, and DuckDB.' },
        { system: 'Dimensional Star Schemas', howUsed: 'Simplifies BI dashboards and prevents accidental fan-out double counting.' },
      ],
    },
    tradeoffs: {
      benefits: ['10x to 100x fewer bytes read on wide analytical scans.'],
      costsAndLimits: ['Not built for high-QPS single-row OLTP updates or tiny 10 KB files.'],
      whenToUse: ['BI reporting, aggregations, and historical trend analytics.'],
      whenNotToUse: ['Interactive single-user CRUD checkout paths.'],
      alternatives: [
        { option: 'Apache Avro (row format)', strengths: 'Fast row serialization & schema evolution', weaknesses: 'Full row scans for BI', bestFor: 'Kafka event transport' },
      ],
    },
    commonMistakes: [
      { mistake: 'Running heavy dashboards directly against the primary OLTP checkout database.', whyItHappens: 'Avoids setting up a pipeline early.', howToAvoid: 'Replicate/CDC analytical copies into OLAP or lakehouse storage.' },
      { mistake: 'Writing millions of tiny 10 KB Parquet files.', whyItHappens: 'Streaming flush per event.', howToAvoid: 'Compact files into roughly 128 MB to 512 MB chunks.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why does Parquet accelerate SUM(revenue) across 100M rows?', options: ['It stores every row as uncompressed JSON', 'Reads only the revenue column and skips irrelevant row groups via min/max stats', 'It requires a full table scan for every aggregate', 'It disables compression to speed CPU decode'], correctIndex: 1, explanation: 'Columnar storage lets the engine read only the needed column, and row-group statistics skip blocks that cannot match the query.' },
      { id: 'q2', question: 'What is the grain of a fact table?', options: ['Disk size', 'Exact business meaning of one single row', 'Network RTT', 'SQL dialect'], correctIndex: 1, explanation: 'Clear grain prevents double-counting during joins.' },
    ],
    exercises: [
      { id: 'ex-les122-1', title: 'Define grain for e-commerce orders', prompt: 'Should fact_orders use order grain or order-line grain when analysts sum revenue by SKU?', requirements: ['Explain double-counting avoidance.'], hints: ['One order holds multiple SKUs.'], evaluationCriteria: ['Clear grain choice'], solution: 'Use order-line grain (one row per SKU per order) so revenue sums cleanly by product, category, or order without duplicating order totals.' },
    ],
    interviewConnection: {
      summary: 'Core data engineering interview question across Snowflake, Databricks, Meta, and Amazon.',
      qbankSubjects: ['data-engineering', 'dbms-sql'],
      commonPrompts: ['Explain OLTP vs OLAP and how Parquet cuts scan costs.', 'Design a star schema for subscription revenue analytics.'],
      followUps: ['What is predicate pushdown?', 'When prefer Avro over Parquet?'],
    },
    furtherLearning: [{ title: 'ETL vs ELT, Warehouses, Data Lakes, Lakehouses and Quality Checks', reason: 'Move from file layout into end-to-end reliable pipelines.', lessonId: 'LES-123' }],
    references: [
      { title: 'Apache Parquet Documentation', url: 'https://parquet.apache.org/docs/', kind: 'doc', note: 'Official columnar layout and encodings.' },
      { title: 'Kimball Dimensional Modeling', url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/', kind: 'guide', note: 'Canonical star schema and grain methodology.' },
    ],
  },
  {
    id: 'LES-123',
    domainId: 'DOM-20',
    courseId: 'CRS-32',
    moduleId: 'MOD-32-01',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-121', 'LES-122'],
    relatedLessonIds: ['LES-122', 'LES-120'],
    prevLessonId: 'LES-122',
    nextLessonId: 'LES-124',
    tags: ['etl', 'elt', 'lakehouse', 'iceberg', 'delta-lake', 'hudi', 'data-quality'],
    title: 'ETL vs ELT, Warehouses, Data Lakes, Lakehouses and Quality Checks',
    summary: 'Contrast ETL vs ELT pipelines, raw object lakes vs warehouses vs ACID open table formats (Apache Iceberg v3, Delta Lake 4.0, Apache Hudi 1.0), idempotent partition overwrites, lineage, and data quality gates.',
    outcomePreview: 'You will pick the right lakehouse table format and build backfill-safe idempotent pipelines.',
    whyItMatters: 'Non-idempotent retries silently double revenue totals while unmanaged raw lakes decay into unreliable data swamps.',
    learningObjectives: [
      'Compare ETL (transform before load) vs ELT (load raw then transform in SQL/Spark/dbt).',
      'Distinguish Apache Iceberg, Delta Lake, and Apache Hudi architectural capabilities.',
      'Ensure idempotent partition overwrites alongside freshness, uniqueness, and range checks.',
    ],
    prerequisiteReview: [
      { concept: 'Columnar Parquet', recap: 'Open table formats wrap Parquet files in transactional metadata logs.', lessonId: 'LES-122' },
    ],
    coreExplanation: {
      intuition: 'A raw data lake is a folder of Parquet files with no undo button. A lakehouse adds a Git-like transaction log on top, giving ACID commits, time travel, and safe concurrent writers.',
      definition: 'Open table formats (Apache Iceberg v3, Delta Lake 4.0, Apache Hudi 1.0) maintain snapshot metadata logs over object storage, enabling ACID transactions, schema evolution, partition evolution, and snapshot reads.',
      keyTerms: [
        { term: 'Medallion Architecture', meaning: 'Bronze (raw landed data), Silver (cleaned/deduped/conformed), Gold (business-ready marts).' },
        { term: 'Idempotent Backfill', meaning: 'Re-running a date partition replaces that partition atomically with identical output rather than appending duplicates.' },
      ],
      mechanics: [
        'ETL transforms sensitive/heavy data prior to loading; ELT loads raw into cheap storage and iterates transformations cleanly via SQL/dbt.',
        'Monitor data quality explicitly: freshness SLA, row-count anomaly, primary-key uniqueness, non-null, range, and schema drift checks.',
      ],
      internalSteps: [
        'Land raw immutable events in Bronze with ingest timestamp.',
        'Deduplicate and validate schemas cleanly into Silver.',
        'Overwrite target date partition atomically to publish Gold metrics.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les123-medallion',
        kind: 'flowchart',
        title: 'Medallion Lakehouse Pipeline (Bronze -> Silver -> Gold)',
        caption: 'Separate raw replayability from cleaned entities and BI-ready marts.',
        explanation: 'Bronze keeps immutable source records so bugs in Silver/Gold can be backfilled deterministically.',
        items: [
          { label: 'Bronze (Raw)', detail: 'Append immutable source', tone: 'default' },
          { label: 'Silver (Cleaned)', detail: 'Deduped, typed, schema checks', tone: 'accent' },
          { label: 'Gold (Marts)', detail: 'Star schema aggregates', tone: 'ok' },
          { label: 'Quality & Lineage', detail: 'Freshness, unique, drift', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Fixing a duplicate revenue incident during backfill',
        scenario: 'Retrying a failed 2026-12-01 job appended a second copy of every order.',
        steps: [
          'Replace APPEND writes with atomic INSERT OVERWRITE / MERGE scoped to partition dt = 2026-12-01.',
          'Add uniqueness test on order_id before promoting Gold tables.',
        ],
        conclusion: 'Idempotent partition overwrites make retries and historical backfills safe.',
      },
    ],
    codeExamples: [
      {
        title: 'Idempotent daily partition overwrite simulation in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const table = new Map(); // partition -> rows
function writePartition(dt, rows) {
  const dedup = [...new Map(rows.map((r) => [r.id, r])).values()];
  table.set(dt, dedup); // atomic replace, NEVER blind append
}
writePartition('2026-12-01', [{ id: 1, amt: 50 }, { id: 1, amt: 50 }]);
writePartition('2026-12-01', [{ id: 1, amt: 50 }, { id: 2, amt: 75 }]);
console.log('rows:', table.get('2026-12-01').length, 'total:', table.get('2026-12-01').reduce((s, r) => s + r.amt, 0));`,
        explanation: [
          'Deduplicates by primary key and replaces the entire target partition atomically so retries never double-count totals.',
        ],
        expectedOutput: `rows: 2 total: 125`,
        executionVerified: true,
        complexity: { time: 'O(n)', space: 'O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'Core architecture of modern analytical data platforms.',
      realSystems: [
        { system: 'Apache Iceberg v3', howUsed: 'Adds Puffin deletion vectors, row lineage, and VARIANT types across Trino/Spark/Snowflake.' },
        { system: 'Delta Lake 4.0 / Apache Hudi 1.0', howUsed: 'Provide ACID snapshots, type widening / UniForm (Delta), and multi-modal indexing for CDC upserts (Hudi).' },
      ],
    },
    tradeoffs: {
      benefits: ['ACID safety, time travel, replayable Bronze layer, and open multi-engine reads.'],
      costsAndLimits: ['Requires compaction jobs, metadata vacuuming, and strong governance to avoid cost sprawl.'],
      whenToUse: ['Large multi-engine analytics, CDC upserts, and historical ML training datasets.'],
      whenNotToUse: ['Small single-app reporting under a few gigabytes where PostgreSQL read replicas suffice.'],
      alternatives: [
        { option: 'Cloud Warehouse only (Snowflake/BigQuery)', strengths: 'Low ops management', weaknesses: 'Vendor storage lock-in at huge scale', bestFor: 'Lean analytics teams' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using blind APPEND on retries or backfills.', whyItHappens: 'Simplest SQL write.', howToAvoid: 'Use atomic partition overwrite or keyed MERGE.' },
      { mistake: 'Treating a green DAG exit status as proof of correct data.', whyItHappens: 'Pipeline ran with 0 rows or stale source.', howToAvoid: 'Enforce freshness, volume, uniqueness, and range data quality gates.' },
    ],
    quiz: [
      { id: 'q1', question: 'What makes a daily pipeline backfill idempotent?', options: ['Runs in parallel', 'Re-running the same date replaces the partition identically without duplicating rows', 'Skips logging', 'Deletes backups'], correctIndex: 1, explanation: 'Idempotency guarantees identical final state on retries.' },
      { id: 'q2', question: 'What does an open table format add on top of raw Parquet files?', options: ['Automatic CDN caching of every file', 'ACID transaction log, snapshots/time travel, and schema evolution', 'Replacement of object storage with a local disk', 'Removal of the need for partition keys'], correctIndex: 1, explanation: 'Formats such as Iceberg or Delta keep a transaction log and snapshots so concurrent readers and writers can commit safely and query earlier versions.' },
    ],
    exercises: [
      { id: 'ex-les123-1', title: 'Design 3 pipeline quality gates', prompt: 'List freshness, uniqueness, and range checks for a daily payments Gold table.', requirements: ['Specify failing threshold action.'], hints: ['Block dashboard promotion on fail.'], evaluationCriteria: ['All 3 concrete checks present'], solution: '1) Freshness: max(event_ts) within 2h of run. 2) Uniqueness: count(*) == count(distinct payment_id). 3) Range: amount_cents >= 0 and currency in ISO allowlist. Halt Gold promotion on failure.' },
    ],
    interviewConnection: {
      summary: 'High-frequency Databricks, Snowflake, Netflix, and LinkedIn question.',
      qbankSubjects: ['data-engineering', 'distributed-systems'],
      commonPrompts: ['Compare Data Lake vs Warehouse vs Lakehouse.', 'How do you guarantee idempotent backfills when jobs fail halfway?'],
      followUps: ['Compare Iceberg, Delta Lake, and Hudi.', 'What causes the small-file problem?'],
    },
    furtherLearning: [{ title: 'Inverted Indexes, Tokenization, BM25 Ranking and Search Sharding', reason: 'Continue into search and geospatial indexing.', lessonId: 'LES-124' }],
    references: [
      { title: 'Apache Iceberg Table Format Specification', url: 'https://iceberg.apache.org/spec/', kind: 'standard', note: 'Open table metadata and v3 features.' },
      { title: 'Delta Lake Documentation', url: 'https://docs.delta.io/', kind: 'doc', note: 'ACID logs, Delta 4.0, and UniForm.' },
    ],
  },
];
