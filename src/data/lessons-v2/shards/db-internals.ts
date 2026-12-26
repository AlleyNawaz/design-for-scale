import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const DB_INTERNALS_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-059',
    domainId: 'DOM-09',
    courseId: 'CRS-14',
    moduleId: 'MOD-14-01',
    lessonType: 'database',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-057', 'LES-058', 'LES-040'],
    relatedLessonIds: ['LES-060', 'LES-061', 'LES-062'],
    prevLessonId: 'LES-058',
    nextLessonId: 'LES-060',
    tags: ['postgresql', 'mysql', 'innodb', 'query-planner', 'buffer-pool', 'explain', 'sql-execution'],
    title: 'How a Relational Database Executes a SQL Query and Uses Buffer Pools',
    summary: 'Trace a SQL query from parser and cost-based optimizer to physical join operators and buffer-pool pages, comparing PostgreSQL shared_buffers and MySQL InnoDB buffer pool honestly.',
    outcomePreview: 'You will read real query plans, distinguish nested-loop/hash/merge joins, and diagnose memory spills and full-table scans.',
    whyItMatters: 'Two SQL queries returning the exact same rows can differ dramatically in disk reads and latency. Knowing how the planner estimates cost and reads memory pages turns query tuning from guesswork into engineering.',
    learningObjectives: [
      'Trace SQL through parsing, AST rewriting, logical plan, cost-based physical plan, and executor execution.',
      'Compare PostgreSQL (process-per-connection, shared_buffers, work_mem, maintenance_work_mem) against MySQL InnoDB (thread-per-connection, innodb_buffer_pool_size, redo/doublewrite buffer).',
      'Choose among Nested Loop, Hash Join, and Merge Join and read EXPLAIN / EXPLAIN QUERY PLAN output accurately.',
    ],
    prerequisiteReview: [
      { concept: 'SQL Joins and CTEs', recap: 'Logical evaluation order differs from the physical execution plan chosen by the optimizer.', lessonId: 'LES-057' },
      { concept: 'Virtual Memory & Pages', recap: 'Databases manage fixed-size memory pages (8 KB in PostgreSQL, 16 KB in InnoDB) to minimize random disk I/O.', lessonId: 'LES-040' },
    ],
    coreExplanation: {
      intuition: 'SQL tells the database WHAT answer you want. The query planner acts like a route finder comparing traffic estimates (table statistics) to decide whether to hop via a highway (index), sort two lists side-by-side (merge join), or read every street (sequential scan).',
      definition: 'A relational database compiles SQL into a physical operator tree executed over a buffer pool of fixed-size pages cached in RAM. PostgreSQL (v16/17 defaults) uses 8 KB pages, process-per-connection backends, shared_buffers plus OS page cache, and per-operation work_mem. MySQL InnoDB (v8.0/8.4) uses 16 KB pages, thread-per-connection workers, a unified innodb_buffer_pool, and direct I/O bypassing double OS buffering.',
      keyTerms: [
        { term: 'Buffer Pool / shared_buffers', meaning: 'Fixed-size RAM frame cache holding hot table and index pages so repeated queries avoid disk reads.' },
        { term: 'Cardinality & Selectivity', meaning: 'Estimated row count matching a predicate divided by total rows. Low selectivity (matching 50% of rows) often favors a sequential scan over random index hops.' },
        { term: 'Hash Join vs Nested Loop vs Merge Join', meaning: 'Nested Loop shines for tiny outer sets + indexed inner key; Hash Join handles large unsorted equi-joins; Merge Join shines when both sides are already sorted.' },
        { term: 'Memory Spill (temp files)', meaning: 'When a sort or hash table exceeds work_mem (PostgreSQL) or sort_buffer_size (MySQL), the engine spills intermediate runs to disk, slowing queries sharply.' },
      ],
      mechanics: [
        'PostgreSQL query lifecycle: client -> backend process -> parser (AST) -> rewriter (views/rules) -> cost-based planner using pg_statistic histograms -> executor pulling tuples via volcano iterator model.',
        'MySQL InnoDB writes dirty pages through a doublewrite buffer before flushing to tablespaces to prevent torn 16 KB pages during power loss. PostgreSQL guards torn pages using full_page_writes inside WAL after checkpoints.',
        'Always remember: EXPLAIN shows planner ESTIMATES; EXPLAIN ANALYZE (PostgreSQL, MySQL 8.0.18+) actually executes the query (careful on INSERT/UPDATE/DELETE unless wrapped in ROLLBACK!).',
      ],
      internalSteps: [
        'Parse SQL text into a syntax tree and resolve table/column types.',
        'Rewrite views and apply algebraic optimizations (predicate pushdown, projection pruning).',
        'Use column statistics to estimate selectivity and pick scan + join operators with lowest estimated cost.',
        'Fetch needed pages from the buffer pool (or disk on cache miss) and stream result rows.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les059-exec',
        kind: 'flowchart',
        title: 'SQL query execution pipeline',
        caption: 'Logical rules run before physical I/O operators touch buffer-pool pages.',
        explanation: 'Bad table statistics (stale ANALYZE) cause the planner to pick the wrong join strategy.',
        items: [
          { label: 'SQL Text', detail: 'Client query', tone: 'default' },
          { label: 'Parser & Rewriter', detail: 'AST + views', tone: 'accent' },
          { label: 'Cost Planner', detail: 'Stats -> join order', tone: 'warn' },
          { label: 'Executor', detail: 'Scan / Join / Sort', tone: 'accent' },
          { label: 'Buffer Pool', detail: '8 KB / 16 KB pages', tone: 'ok' },
        ],
      },
      {
        id: 'diag-les059-pg-my',
        kind: 'comparison',
        title: 'PostgreSQL vs MySQL (InnoDB) architecture comparison',
        caption: 'Different internal defaults trade simplicity, memory layout, and concurrency mechanics.',
        explanation: 'Neither engine is universally faster; match operational strengths to workload needs.',
        table: {
          headers: ['Aspect', 'PostgreSQL (16/17)', 'MySQL InnoDB (8.0/8.4)'],
          rows: [
            ['Page size (default)', '8 KB', '16 KB'],
            ['Connection model', 'Process per backend (use PgBouncer)', 'Thread per connection (+ pool options)'],
            ['Memory caching', 'shared_buffers + OS page cache', 'Unified innodb_buffer_pool (O_DIRECT)'],
            ['Torn-page safety', 'full_page_writes in WAL', 'Doublewrite buffer'],
            ['Table storage', 'Heap table (secondary indexes point to CTID)', 'Clustered index on PK (secondary holds PK)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why stale stats cause a slow Nested Loop join',
        scenario: 'After bulk-inserting 100,000 rows without running ANALYZE, the planner still thinks a table holds 20 rows and chooses a Nested Loop instead of a Hash Join.',
        steps: [
          'EXPLAIN ANALYZE reveals estimated rows = 20 vs actual rows = 100,000.',
          'The executor repeats an inner probe 100,000 times instead of building one hash table.',
          'Running ANALYZE updates histograms so the planner switches cleanly to a Hash Join.',
        ],
        conclusion: 'Always compare estimated rows against actual rows first when diagnosing slow plans.',
      },
    ],
    codeExamples: [
      {
        title: 'Inspecting real BEFORE vs AFTER index plan in SQLite 3.54',
        language: 'sql',
        runtimeVersion: 'SQLite 3.54.0',
        dependencies: 'None (sqlite3 CLI)',
        runCommand: 'sqlite3 :memory: < query.sql',
        code: `CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, total_cents INTEGER);
INSERT INTO orders VALUES (1, 10, 500), (2, 20, 700), (3, 10, 900);
EXPLAIN QUERY PLAN SELECT id, total_cents FROM orders WHERE user_id = 10;
CREATE INDEX idx_orders_user ON orders(user_id);
EXPLAIN QUERY PLAN SELECT id, total_cents FROM orders WHERE user_id = 10;`,
        explanation: [
          'Without an index on user_id, SQLite executes SCAN orders (reads every row).',
          'After CREATE INDEX idx_orders_user ON orders(user_id), SQLite switches to SEARCH orders USING INDEX idx_orders_user (user_id=?).',
          'EXPLAIN QUERY PLAN is read-only and safe to inspect before running heavy mutations.',
        ],
        expectedOutput: `QUERY PLAN
\`--SCAN orders
QUERY PLAN
\`--SEARCH orders USING INDEX idx_orders_user (user_id=?)`,
        executionVerified: true,
        complexity: { time: 'O(n) scan -> O(log n + k) index search', space: 'Extra B-tree index pages on disk' },
      },
    ],
    practicalApplication: {
      summary: 'Understanding planner internals eliminates blind index spam.',
      realSystems: [
        { system: 'PostgreSQL EXPLAIN (ANALYZE, BUFFERS)', howUsed: 'Measures exact page hits vs disk reads and highlights temp file spills caused by low work_mem.' },
        { system: 'MySQL Performance Schema & Slow Query Log', howUsed: 'Surfaces unindexed joins and row-lock waits in production.' },
      ],
    },
    tradeoffs: {
      benefits: ['Diagnoses slow queries systematically using real execution evidence.'],
      costsAndLimits: ['Raising work_mem too high globally in PostgreSQL risks OOM because every parallel sort/hash node can allocate up to work_mem.'],
      whenToUse: ['Run EXPLAIN ANALYZE on every heavy report query and new hot API endpoint before launch.'],
      whenNotToUse: ['Do not run EXPLAIN ANALYZE on a live destructive UPDATE/DELETE without wrapping inside BEGIN; ... ROLLBACK;.'],
      alternatives: [
        { option: 'Static EXPLAIN (no ANALYZE)', strengths: 'Zero write side effects, instant', weaknesses: 'Estimates only; may hide skewed actual row counts', bestFor: 'Initial inspection of mutating SQL' },
      ],
    },
    commonMistakes: [
      { mistake: 'Setting PostgreSQL shared_buffers to 90% of server RAM.', whyItHappens: 'Treating Postgres like MySQL InnoDB.', howToAvoid: 'Leave headroom for OS page cache, backend processes, and work_mem (common starting point is ~25% of RAM, tuned by measurement).' },
      { mistake: 'Running SELECT * and expecting an index-only scan.', whyItHappens: 'Fetching unindexed columns forces extra heap/table lookups.', howToAvoid: 'Project only columns needed by the caller.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which danger exists when running PostgreSQL EXPLAIN ANALYZE on a DELETE statement?',
        options: ['It drops all indexes', 'It ACTUALLY executes the DELETE unless wrapped inside a rolled-back transaction', 'It corrupts WAL', 'It locks reads forever'],
        correctIndex: 1,
        explanation: 'EXPLAIN ANALYZE runs the real executor to measure actual timings and row counts.',
      },
      {
        id: 'q2',
        question: 'Why does PostgreSQL typically choose a Sequential Scan when a WHERE clause matches 60% of a table?',
        options: ['Indexes are broken', 'Sequential I/O through pages beats random page jumps across 60% of heap rows', 'PostgreSQL ignores B-trees', 'Buffer pools reject indexes'],
        correctIndex: 1,
        explanation: 'High match ratios make index lookup + heap fetches slower than scanning pages sequentially once.',
      },
    ],
    exercises: [
      {
        id: 'ex-les059-1',
        title: 'Diagnose a temp-disk sort spill',
        prompt: 'EXPLAIN (ANALYZE, BUFFERS) reports "Sort Method: external merge Disk: 48000kB". Explain what happened and two safe fixes.',
        requirements: ['Address memory risk of changing work_mem globally.', 'Suggest at least one query/index fix.'],
        hints: ['Session-scoped SET LOCAL work_mem or matching ORDER BY index.'],
        evaluationCriteria: ['Identifies sort > work_mem spill.', 'Provides safe targeted fix rather than blind global RAM hike.'],
        solution: 'The sort exceeded per-operation work_mem and spilled ~48 MB to disk. Fix 1: add an index matching the ORDER BY + filter so results arrive pre-sorted. Fix 2: increase work_mem locally inside that batch session via SET LOCAL work_mem = "128MB" instead of risking OOM globally across 500 web connections.',
      },
    ],
    interviewConnection: {
      summary: 'Distinguishes engineers who understand database internals from those who only memorize SQL keywords.',
      qbankSubjects: ['dbms-sql', 'high-level-design'],
      commonPrompts: [
        'Compare PostgreSQL vs MySQL InnoDB storage and memory architecture.',
        'Walk through how you investigate a slow SQL query returning 50 rows in 4 seconds.',
      ],
      followUps: ['When does Hash Join beat Nested Loop Join?', 'Why can stale table statistics break an otherwise well-indexed query?'],
    },
    furtherLearning: [
      { title: 'How B-Tree and B+Tree Indexes Reduce Disk Reads', reason: 'Understand the exact page structures scanned by the executor.', lessonId: 'LES-060' },
    ],
    references: [
      { title: 'PostgreSQL 17 Documentation: Using EXPLAIN', url: 'https://www.postgresql.org/docs/current/using-explain.html', kind: 'doc', note: 'Official guide to costs, actual rows, and BUFFERS output.' },
      { title: 'MySQL 8.4 Reference Manual: InnoDB Architecture', url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-architecture.html', kind: 'doc', note: 'Official diagram and buffer pool / doublewrite / redo log mechanics.' },
    ],
  },
  {
    id: 'LES-060',
    domainId: 'DOM-09',
    courseId: 'CRS-14',
    moduleId: 'MOD-14-01',
    lessonType: 'database',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-059', 'LES-030'],
    relatedLessonIds: ['LES-059', 'LES-061', 'LES-063'],
    prevLessonId: 'LES-059',
    nextLessonId: 'LES-061',
    tags: ['btree', 'bplus-tree', 'indexes', 'covering-index', 'composite-index', 'gin', 'gist', 'brin'],
    title: 'How B-Tree and B+Tree Indexes Reduce Disk Reads',
    summary: 'Learn how high-fanout B+Trees keep lookup hops shallow, master composite leftmost-prefix rules, covering/partial/expression indexes, and pick between B-Tree, Hash, GIN, GiST, and BRIN.',
    outcomePreview: 'You will design composite indexes matching real WHERE + ORDER BY queries and explain the exact write penalty of extra indexes.',
    whyItMatters: 'Adding one right index turns a million-row scan into 3 page reads. Adding 15 redundant indexes bloats RAM, doubles WAL writes, and slows every INSERT, UPDATE, and DELETE.',
    learningObjectives: [
      'Explain why B+Trees (high branching factor, keys in internal nodes, sorted doubly-linked leaf pages) suit disk storage and range scans.',
      'Apply the leftmost-prefix rule for composite indexes (equality columns first, range columns last).',
      'Compare clustered vs secondary indexes, covering indexes (INCLUDE), partial indexes, expression indexes, Hash, GIN, GiST, and BRIN.',
    ],
    prerequisiteReview: [
      { concept: 'Balanced Trees', recap: 'Binary trees have fanout 2 (deep disk hops); B+Trees pack hundreds of keys per page for height 3 to 4.', lessonId: 'LES-030' },
    ],
    coreExplanation: {
      intuition: 'A book index sits alphabetically at the back pointing straight to exact page numbers. A B+Tree organizes that index into multi-level tabs so you jump from Tab A -> Subtab Ar -> Page 412 in 3 hops instead of flipping 1,000 pages.',
      definition: 'A B+Tree is a self-balancing multi-way search tree sized to match disk/buffer-pool pages. Internal nodes store separator keys and child page pointers; leaf nodes hold sorted key entries (pointing to row locations or full rows in a clustered index) linked sequentially for fast BETWEEN and ORDER BY range scans.',
      keyTerms: [
        { term: 'Clustered vs Secondary Index', meaning: 'In MySQL InnoDB, leaf pages of the Primary Key B+Tree store the full row; secondary indexes store the PK value. In PostgreSQL, tables are unordered heaps and every index points to physical CTID.' },
        { term: 'Leftmost Prefix Rule', meaning: 'An index on (tenant_id, status, created_at) accelerates lookups on (tenant_id), (tenant_id, status), or all 3, NOT (status) alone without scanning.' },
        { term: 'Covering Index (Index-Only Scan)', meaning: 'Adding non-filtered SELECT columns via INCLUDE (PostgreSQL 11+) lets the engine answer queries straight from index pages without touching heap rows (subject to visibility map in PG).' },
        { term: 'Partial & Expression Index', meaning: 'Partial indexes only index matching rows (e.g., WHERE status = "pending"), staying tiny; expression indexes pre-index LOWER(email).' },
      ],
      mechanics: [
        'PostgreSQL index menu: B-tree (default equality/range/sort), Hash (equality only), GIN (inverted index for JSONB, arrays, full-text tsvector), GiST (geospatial/ranges/nearest-neighbor), BRIN (tiny min/max block summaries for huge append-only timestamp tables).',
        'Write cost: every INSERT updates the table PLUS every index on it. Non-HOT UPDATEs in PostgreSQL or secondary index splits in InnoDB amplify writes and fragment pages.',
        'Function-wrapping trap: WHERE LOWER(email) = ? cannot use a plain index on (email) unless you create an expression index on (LOWER(email)).',
      ],
      internalSteps: [
        'Start from the exact hottest query shapes (equality filters, range filters, ORDER BY).',
        'Order composite key columns: Equality (=) first -> Range/Sort (>, <, BETWEEN, ORDER BY) last.',
        'Check if a partial WHERE clause excludes 95% inactive rows (e.g., active jobs).',
        'Prune unused/duplicate indexes periodically using engine stats (pg_stat_user_indexes).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les060-types',
        kind: 'comparison',
        title: 'PostgreSQL index types and ideal workloads',
        caption: 'B-Tree fits ~90% of OLTP workloads; specialized indexes shine for JSONB, ranges, and massive append-only logs.',
        explanation: 'Note: Hash, GIN, GiST, and BRIN mechanics are PostgreSQL-specific implementations (MySQL offers B-Tree, Fulltext, Spatial R-Tree).',
        table: {
          headers: ['Index Type', 'Best Query Shape', 'Trade-Off'],
          rows: [
            ['B-Tree / B+Tree', '= , < , > , BETWEEN , ORDER BY , LIKE "abc%"', 'Balanced default; larger on huge logs'],
            ['Hash', 'Pure equality (=) on wide keys', 'Cannot sort or serve range queries'],
            ['GIN', 'JSONB containment, arrays, full-text search', 'Slower writes (pending list flush)'],
            ['GiST', 'Geospatial boxes, overlapping time ranges', 'Slightly slower exact lookup than B-Tree'],
            ['BRIN', 'Naturally ordered 100M+ row time-series tables', 'Tiny size; useless if rows are unsorted'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Designing a composite index for a multi-tenant feed query',
        scenario: 'Query: SELECT id, title FROM jobs WHERE tenant_id = ? AND status = "open" ORDER BY created_at DESC LIMIT 20.',
        steps: [
          'Equality predicates come first: tenant_id, status.',
          'Range/sort column comes last: created_at DESC.',
          'Create index (tenant_id, status, created_at DESC) (plus optional covering columns) so Postgres/MySQL reads the top 20 leaf entries directly with zero sort step.',
        ],
        conclusion: 'Putting created_at before status forces scanning and filtering out closed jobs unnecessarily.',
      },
    ],
    codeExamples: [
      {
        title: 'SQLite 3.54 covering index plan (eliminating table lookup)',
        language: 'sql',
        runtimeVersion: 'SQLite 3.54.0',
        dependencies: 'None (sqlite3 CLI)',
        runCommand: 'sqlite3 :memory: < idx.sql',
        code: `CREATE TABLE tickets (id INTEGER PRIMARY KEY, tenant_id INTEGER, status TEXT, created_at INTEGER);
CREATE INDEX idx_cover ON tickets(tenant_id, status, created_at);
EXPLAIN QUERY PLAN
SELECT id, created_at FROM tickets
WHERE tenant_id = 7 AND status = 'open'
ORDER BY created_at DESC LIMIT 10;`,
        explanation: [
          'Every requested column (id rowid, tenant_id, status, created_at) is available inside idx_cover.',
          'SQLite outputs USING COVERING INDEX idx_cover, avoiding extra B-tree table hops and eliminating an external sort.',
        ],
        expectedOutput: `QUERY PLAN
\`--SEARCH tickets USING COVERING INDEX idx_cover (tenant_id=? AND status=?)`,
        executionVerified: true,
        complexity: { time: 'O(log n + 10)', space: 'Additional index leaf storage' },
      },
    ],
    practicalApplication: {
      summary: 'Index order directly governs tail latency on large OLTP tables.',
      realSystems: [
        { system: 'PostgreSQL Partial Queue Indexes', howUsed: 'CREATE INDEX ON jobs(run_at) WHERE state = "queued" stays tiny even with 50M historical completed jobs.' },
        { system: 'MySQL InnoDB UUIDv4 Pitfall', howUsed: 'Random UUIDv4 primary keys cause constant leaf page splits in clustered indexes; sequential UUIDv7 or bigint PKs keep inserts append-friendly.' },
      ],
    },
    tradeoffs: {
      benefits: ['Orders-of-magnitude fewer page reads for selective OLTP lookups and sorted feeds.'],
      costsAndLimits: ['Every index slows INSERT/UPDATE/DELETE, eats WAL/disk space, and competes for buffer-pool RAM.'],
      whenToUse: ['Foreign keys, hot WHERE filters, and ORDER BY + LIMIT endpoints.'],
      whenNotToUse: ['Low-cardinality boolean columns alone (unless partial index on rare value like is_admin = true) or tiny tables (< 100 pages).'],
      alternatives: [
        { option: 'BRIN (PostgreSQL)', strengths: 'Kilobytes instead of gigabytes', weaknesses: 'Requires physical sort correlation', bestFor: 'Immutable append-only event/audit logs' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using random UUIDv4 as MySQL InnoDB clustered PRIMARY KEY.', whyItHappens: 'Generating PKs client-side without considering B+Tree locality.', howToAvoid: 'Use UUIDv7 (time-ordered) or BIGINT identity PKs to avoid random mid-tree page splits.' },
      { mistake: 'Putting a leading wildcard LIKE "%phone%" and expecting a B-Tree scan.', whyItHappens: 'B-Trees sort left-to-right only.', howToAvoid: 'Use pg_trgm GIN trigram index or a dedicated search engine.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'An index exists on (tenant_id, status, created_at). Which query benefits most directly from the leftmost-prefix rule?',
        options: ['WHERE created_at > "2026-01-01"', 'WHERE status = "paid"', 'WHERE tenant_id = 42 AND status = "paid"', 'WHERE UPPER(status) = "PAID"'],
        correctIndex: 2,
        explanation: 'Matching leading equality columns sequentially traverses directly down the B+Tree.',
      },
      {
        id: 'q2',
        question: 'What happens if you add 12 indexes to a write-heavy telemetry table?',
        options: ['Inserts become 12x faster', 'Every INSERT updates 12 extra index structures, increasing write amplification and buffer churn', 'Disk usage drops', 'VACUUM stops running'],
        correctIndex: 1,
        explanation: 'Index maintenance is paid on every write path and consumes RAM/WAL bandwidth.',
      },
    ],
    exercises: [
      {
        id: 'ex-les060-1',
        title: 'Choose the right index for 3 queries',
        prompt: 'Pick the best index type and column order for: (1) Find pending jobs (< 0.1% of 10M rows) ordered by run_at; (2) Filter JSONB payload tags in PostgreSQL; (3) Monthly scan on a 500M-row immutable timestamp log.',
        requirements: ['Justify size and write trade-off for each.'],
        hints: ['Consider partial B-tree, GIN, and BRIN.'],
        evaluationCriteria: ['Accurate specialized index matched to query shape.'],
        solution: '(1) Partial B-Tree: CREATE INDEX ON jobs(run_at) WHERE status = "pending" (tiny, fast). (2) GIN index on payload jsonb column. (3) BRIN index on created_at (tiny summary over append-ordered physical blocks).',
      },
    ],
    interviewConnection: {
      summary: 'One of the single most common database engineering interview topics.',
      qbankSubjects: ['dbms-sql', 'high-level-design'],
      commonPrompts: [
        'Explain why B+Trees beat binary search trees on disk storage.',
        'How do composite indexes, covering indexes, and clustered indexes differ between PostgreSQL and MySQL?',
      ],
      followUps: ['Why do random UUIDv4 primary keys hurt InnoDB insert throughput?', 'When does a partial index beat a full composite index?'],
    },
    furtherLearning: [
      { title: 'LSM Trees, SSTables, Memtables, Compaction and Write-Ahead Logging', reason: 'Compare update-in-place B+Trees against append-only LSM engines.', lessonId: 'LES-061' },
    ],
    references: [
      { title: 'PostgreSQL 17 Documentation: Index Types', url: 'https://www.postgresql.org/docs/current/indexes-types.html', kind: 'doc', note: 'Official guide covering B-Tree, Hash, GiST, SP-GiST, GIN, and BRIN.' },
      { title: 'MySQL 8.4 Reference Manual: Clustered and Secondary Indexes', url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html', kind: 'doc', note: 'Exact InnoDB PK lookup layout mechanics.' },
    ],
  },
  {
    id: 'LES-061',
    domainId: 'DOM-09',
    courseId: 'CRS-14',
    moduleId: 'MOD-14-01',
    lessonType: 'database',
    difficulty: 'Advanced',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-060', 'LES-011'],
    relatedLessonIds: ['LES-062', 'LES-065', 'LES-122'],
    prevLessonId: 'LES-060',
    nextLessonId: 'LES-062',
    tags: ['lsm-tree', 'sstable', 'memtable', 'wal', 'compaction', 'bloom-filter', 'storage-engine'],
    title: 'LSM Trees, SSTables, Memtables, Compaction and Write-Ahead Logging',
    summary: 'Understand how append-only storage engines (RocksDB, Cassandra, LevelDB) turn random writes into sequential disk flushes using WAL, Memtables, SSTables, Bloom filters, and compaction.',
    outcomePreview: 'You will trace write and read amplification honestly and choose between B+Tree, LSM-Tree, and columnar storage engines.',
    whyItMatters: 'Update-in-place B+Trees pay random page I/O under sustained massive write streams. LSM engines flip that trade-off to absorb millions of writes cleanly at the cost of multi-file reads and background compaction.',
    learningObjectives: [
      'Trace the full LSM write path (WAL append -> in-memory Memtable -> immutable SSTable flush -> background compaction).',
      'Trace the LSM read path (Memtable -> Bloom filter checks -> SSTable levels) and explain tombstone deletes.',
      'Compare B+Tree vs LSM-Tree vs Columnar storage across read, write, and space amplification.',
    ],
    prerequisiteReview: [
      { concept: 'Random vs Sequential I/O', recap: 'Sequential appends saturate NVMe/SSD and HDD bandwidth cleanly without random page write amplification.', lessonId: 'LES-011' },
    ],
    coreExplanation: {
      intuition: 'Updating a B+Tree is like erasing and rewriting lines across 50 random chapters of a printed binder. An LSM-Tree acts like writing new timestamped notes onto the bottom of a fresh notepad (sequential!), then neatly alphabetizing and merging old notepads overnight (compaction).',
      definition: 'A Log-Structured Merge-Tree (LSM-Tree) buffers writes in a sorted in-memory Memtable backed by a sequential Write-Ahead Log (WAL) for crash durability. When full, it flushes an immutable sorted SSTable file to disk. Background compaction merges overlapping SSTables, drops overwritten values, and purges delete tombstones.',
      keyTerms: [
        { term: 'Write-Ahead Log (WAL)', meaning: 'Append-only durability log fsynced before acknowledging commits so crashes replay uncommitted Memtable writes.' },
        { term: 'SSTable (Sorted String Table)', meaning: 'Immutable on-disk file of keys sorted sequentially with a tiny sparse index block.' },
        { term: 'Bloom Filter', meaning: 'Compact probabilistic bit array returning "definitely NOT here" (skips disk read!) or "maybe here" (zero false negatives).' },
        { term: 'Tombstone', meaning: 'Marker record written on DELETE because immutable SSTables cannot be edited in place; reclaimed during compaction.' },
      ],
      mechanics: [
        'LSM write path: append WAL -> insert into Memtable (skip list / RB-tree) -> ACK client. Zero random disk seeks on the foreground write path!',
        'LSM read path: check active Memtable -> immutable flushing Memtables -> L0 SSTables (may overlap!) -> L1..Ln SSTables (non-overlapping in leveled compaction). Bloom filters prevent opening SSTables that lack the key.',
        'Compaction strategies: Size-Tiered (STCS, great for writes, higher temporary disk space) vs Leveled (LCS, tighter read & space amplification, heavier background compaction CPU/IO).',
        'RUM conjecture (Read/Update/Memory overhead): no single storage engine minimizes read, write, and space amplification simultaneously.',
      ],
      internalSteps: [
        'Append mutation record sequentially to WAL and fsync according to durability policy.',
        'Write key/value (or tombstone) into sorted Memtable.',
        'Freeze Memtable at threshold (e.g., 64 MB) and flush sequentially as immutable L0 SSTable.',
        'Run background compaction to merge SSTables, deduplicate keys, and reclaim tombstones.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les061-lsm',
        kind: 'flowchart',
        title: 'LSM-Tree append-only write and compaction path',
        caption: 'Foreground writes stay strictly sequential; sorting/merging shifts to background compaction.',
        explanation: 'Bloom filters short-circuit absent key lookups before touching SSTable data blocks.',
        items: [
          { label: 'WAL (fsync)', detail: 'Crash durability', tone: 'warn' },
          { label: 'Memtable', detail: 'Sorted RAM buffer', tone: 'accent' },
          { label: 'L0 SSTables', detail: 'Immutable flush', tone: 'default' },
          { label: 'Compaction', detail: 'Merge + drop tombstones', tone: 'ok' },
        ],
      },
      {
        id: 'diag-les061-cmp',
        kind: 'comparison',
        title: 'B+Tree vs LSM-Tree vs Columnar Storage',
        caption: 'Match storage layout to workload read/write shape.',
        explanation: 'Analytic OLAP systems (ClickHouse, Parquet) group columns together for massive compression and fast scans.',
        table: {
          headers: ['Trait', 'B+Tree (PG/InnoDB)', 'LSM-Tree (RocksDB/Cassandra)', 'Columnar (ClickHouse/Parquet)'],
          rows: [
            ['Foreground Write', 'Random page updates + WAL', 'Sequential WAL + Memtable', 'Batch append parts'],
            ['Point Read', 'Predictable 3 to 4 hops', 'May check Memtable + L0..Ln', 'Slower point lookups'],
            ['Range / Analytics', 'Strong ordered leaf scans', 'Needs merge-iterator across levels', 'Fastest vectorized aggregations'],
            ['Compression', 'Moderate', 'High (immutable sequential blocks)', 'Highest (same-type columns)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why massive DELETEs temporarily slow down Cassandra/RocksDB scans',
        scenario: 'A team deletes 10 million old rows in an LSM store, then immediately runs range queries expecting faster reads.',
        steps: [
          'Each DELETE writes a tombstone marker instead of erasing old SSTable bytes.',
          'Range scans must read and skip millions of tombstones until compaction merges them past gc_grace_seconds.',
          'Fix for expiring telemetry: use time-window compaction + TTL partitions dropped whole instead of ad-hoc deletes.',
        ],
        conclusion: 'Tombstone accumulation explains mysterious post-delete latency spikes in LSM databases.',
      },
    ],
    codeExamples: [
      {
        title: 'Mini WAL + Memtable + SSTable flush with tombstone delete in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const TOMBSTONE = '__DEL__';
class MiniLsm {
  wal = [];
  memtable = new Map();
  sstables = []; // newest first
  put(k, v) { this.wal.push(['PUT', k, v]); this.memtable.set(k, v); }
  del(k) { this.wal.push(['DEL', k]); this.memtable.set(k, TOMBSTONE); }
  flush() {
    const sorted = [...this.memtable.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    this.sstables.unshift(new Map(sorted));
    this.memtable.clear();
  }
  get(k) {
    const hit = this.memtable.has(k) ? this.memtable.get(k) : this.sstables.find((s) => s.has(k))?.get(k);
    return hit === undefined || hit === TOMBSTONE ? null : hit;
  }
  compact() {
    const merged = new Map();
    for (let i = this.sstables.length - 1; i >= 0; i--) {
      for (const [k, v] of this.sstables[i]) {
        if (v === TOMBSTONE) merged.delete(k);
        else merged.set(k, v);
      }
    }
    this.sstables = [new Map([...merged.entries()].sort((a, b) => a[0].localeCompare(b[0])))];
  }
}

const db = new MiniLsm();
db.put('a', 'v1'); db.put('b', 'v1'); db.flush();
db.put('a', 'v2'); db.del('b'); db.flush();
console.log('before compact -> tables:', db.sstables.length, 'a:', db.get('a'), 'b:', db.get('b'));
db.compact();
console.log('after compact  -> tables:', db.sstables.length, 'a:', db.get('a'), 'b:', db.get('b'), 'keys:', db.sstables[0].size);`,
        explanation: [
          'flush() freezes the Memtable into an immutable newest-first SSTable.',
          'del() writes a TOMBSTONE so older SSTables containing b=v1 are shadowed immediately.',
          'compact() replays oldest-to-newest, dropping overwritten v1 and purging deleted key b permanently.',
        ],
        expectedOutput: `before compact -> tables: 2 a: v2 b: null
after compact  -> tables: 1 a: v2 b: null keys: 1`,
        executionVerified: true,
        complexity: { time: 'O(1) WAL/Memtable write (amortized); O(L) read across levels', space: 'Reduced after compaction' },
      },
    ],
    practicalApplication: {
      summary: 'LSM internals explain write-heavy systems across modern infrastructure.',
      realSystems: [
        { system: 'RocksDB / Pebble / Cassandra', howUsed: 'Power Raft logs, KV stores (CockroachDB, TiKV), and high-ingest time-series/event stores.' },
        { system: 'ClickHouse MergeTree', howUsed: 'Adapts LSM-like immutable sorted parts specifically for columnar analytical compression.' },
      ],
    },
    tradeoffs: {
      benefits: ['High sustained sequential write throughput and strong block compression.'],
      costsAndLimits: ['Compaction spikes CPU/disk IO; un-compacted tombstones slow range scans; point reads can check multiple levels without Bloom filters.'],
      whenToUse: ['Write-heavy logs, telemetry, event ingestion, and KV engines backed by fast SSDs.'],
      whenNotToUse: ['Do not expect zero tail-latency jitter during heavy unthrottled compaction cycles.'],
      alternatives: [
        { option: 'B+Tree', strengths: 'Predictable read latency, simple in-place updates', weaknesses: 'Random write amplification', bestFor: 'Classic OLTP relational tables' },
      ],
    },
    commonMistakes: [
      { mistake: 'Deleting keys individually in a time-series LSM store instead of dropping expired partitions.', whyItHappens: 'Assuming DELETE reclaims bytes immediately.', howToAvoid: 'Partition by day/week and drop whole expired SSTable sets.' },
      { mistake: 'Skipping Bloom filters on read-heavy negative lookups.', whyItHappens: 'Forgetting cost of checking every level for missing keys.', howToAvoid: 'Enable Bloom filters tuned to ~10 bits per key (~1% false positive rate).' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does an LSM-Tree write a tombstone marker instead of immediately erasing bytes from older SSTables?',
        options: ['Disks cannot erase zeros', 'SSTables are immutable files; tombstones shadow older values until background compaction drops both', 'WAL forbids deletes', 'Bloom filters need tombstones'],
        correctIndex: 1,
        explanation: 'Immutability avoids random in-place disk edits and enables lock-free concurrent readers.',
      },
      {
        id: 'q2',
        question: 'What guarantee does a Bloom filter provide during an LSM point lookup?',
        options: ['Zero false positives', 'Zero false negatives: if it says absent, the SSTable definitely does not contain the key', 'Exact row value', 'Sorted range scans'],
        correctIndex: 1,
        explanation: 'Bloom filters skip unnecessary SSTable disk reads cleanly with no risk of missing real keys.',
      },
    ],
    exercises: [
      {
        id: 'ex-les061-1',
        title: 'Add a simple compaction trigger',
        prompt: 'Extend MiniLsm conceptually so flush() automatically calls compact() whenever sstables.length >= 4, and explain one production downside of running compaction synchronously on the write thread.',
        requirements: ['Describe foreground tail-latency impact.'],
        hints: ['Think p99 write stalls during big merges.'],
        evaluationCriteria: ['Explains background thread pool + I/O throttling need.'],
        solution: 'Synchronous compaction blocks client writes during disk merge, spiking p99 latency. Production engines (RocksDB/Cassandra) schedule compaction on rate-limited background worker threads so foreground WAL writes stay fast.',
      },
    ],
    interviewConnection: {
      summary: 'Signature storage-internals question in Staff/Distributed Systems interviews.',
      qbankSubjects: ['dbms-sql', 'distributed-systems'],
      commonPrompts: [
        'Compare B+Tree vs LSM-Tree internals across read, write, and space amplification.',
        'Walk through what happens on crash recovery when a database uses WAL + Memtable.',
      ],
      followUps: ['Why do Bloom filters never have false negatives?', 'How do Size-Tiered and Leveled compaction differ?'],
    },
    furtherLearning: [
      { title: 'ACID Transactions, Locks, MVCC and Isolation Anomalies', reason: 'See how concurrency sits safely on top of storage pages and WAL.', lessonId: 'LES-062' },
    ],
    references: [
      { title: 'RocksDB Wiki: Compaction', url: 'https://github.com/facebook/rocksdb/wiki/Compaction', kind: 'doc', note: 'Practical engineering details of leveled and universal compaction.' },
      { title: 'Apache Cassandra Documentation: Storage Engine', url: 'https://cassandra.apache.org/doc/latest/cassandra/architecture/storage_engine.html', kind: 'doc', note: 'Canonical commitlog, memtable, SSTable, and tombstone flow.' },
    ],
  },
  {
    id: 'LES-062',
    domainId: 'DOM-09',
    courseId: 'CRS-14',
    moduleId: 'MOD-14-02',
    lessonType: 'database',
    difficulty: 'Advanced',
    estimatedMinutes: 75,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-059', 'LES-061', 'LES-038'],
    relatedLessonIds: ['LES-063', 'LES-094', 'LES-101'],
    prevLessonId: 'LES-061',
    nextLessonId: 'LES-063',
    tags: ['acid', 'mvcc', 'isolation-levels', 'write-skew', 'vacuum', 'locks', 'deadlocks', 'recovery'],
    title: 'ACID Transactions, Locks, MVCC and Isolation Anomalies',
    summary: 'Master ACID, snapshot MVCC visibility (PostgreSQL xmin/xmax/VACUUM vs MySQL InnoDB undo logs/gap locks), every concurrency anomaly including write skew, deadlocks, and ARIES crash recovery.',
    outcomePreview: 'You will trace two concurrent transactions step by step, spot silent write skew under Repeatable Read, and fix races with SELECT FOR UPDATE or Serializable.',
    whyItMatters: 'Naive locking kills read throughput; naive default isolation allows double-spends, lost updates, and silent invariant breaks that only appear under production concurrency.',
    learningObjectives: [
      'Compare how PostgreSQL MVCC (new heap tuple + VACUUM) differs from MySQL InnoDB MVCC (in-place update + undo log rollback segment + purge thread).',
      'Trace Dirty Read, Non-Repeatable Read, Phantom Read, Lost Update, Read Skew, and Write Skew across all 4 SQL isolation levels.',
      'Choose correctly among Pessimistic Locking (SELECT FOR UPDATE), Optimistic Concurrency (version column), and Serializable Snapshot Isolation (SSI).',
      'Explain ARIES WAL redo/undo crash recovery and deadlock detection/retry.',
    ],
    prerequisiteReview: [
      { concept: 'Deadlocks & Lock Ordering', recap: 'Consistent resource acquisition order prevents circular wait deadlocks.', lessonId: 'LES-038' },
    ],
    coreExplanation: {
      intuition: 'If readers blocked writers like a single-lane bridge, every report query would freeze checkout. MVCC gives each transaction a consistent photograph (snapshot) of the table at a moment in time so readers never block writers and writers never block readers.',
      definition: 'MVCC keeps multiple row versions tagged with transaction visibility bounds. PostgreSQL appends a new tuple version in the heap (xmin/xmax) and reclaims dead tuples later via VACUUM/autovacuum. MySQL InnoDB updates the clustered row in place and stores previous versions inside the undo log, preventing phantoms under Repeatable Read using Next-Key (record + gap) locks.',
      keyTerms: [
        { term: 'Isolation Anomaly Difference (PG vs MySQL)', meaning: 'PostgreSQL default is Read Committed; Repeatable Read uses Snapshot Isolation (blocks phantoms, allows write skew). MySQL InnoDB default is Repeatable Read (snapshot reads + gap locks on locking reads). Always verify vendor docs!' },
        { term: 'Write Skew', meaning: 'Two concurrent transactions read overlapping rows, verify a shared invariant (e.g., >= 1 doctor on call), and update DIFFERENT rows, breaking the invariant even under Snapshot Isolation!' },
        { term: 'VACUUM & XID Wraparound', meaning: 'In PostgreSQL, dead tuple versions stay until VACUUM reclaims them and freezes old 32-bit transaction IDs to prevent wraparound outages.' },
        { term: 'Optimistic vs Pessimistic Locking', meaning: 'Optimistic checks WHERE version = :old and retries on 0 rows affected (low contention). Pessimistic locks via SELECT FOR UPDATE (high contention, short transactions).' },
      ],
      mechanics: [
        'Preventing Lost Update or Write Skew: (1) Atomic conditional UPDATE (balance = balance - amt WHERE balance >= amt), (2) SELECT ... FOR UPDATE on a common anchor row, (3) Serializable isolation with retry loop on SQLSTATE 40001.',
        'Note on MySQL Read Uncommitted vs PostgreSQL: PostgreSQL maps Read Uncommitted upward to Read Committed, so dirty reads never occur in PostgreSQL.',
        'Crash recovery (ARIES principles): WAL records redo/undo info before dirty pages flush. On restart: Analysis finds active txns -> Redo replays committed + uncommitted changes forward to crash point -> Undo rolls back incomplete transactions cleanly.',
      ],
      internalSteps: [
        'Identify the shared invariant spanning concurrent reads/writes.',
        'Keep transactions short (never call external HTTP APIs while holding DB locks!).',
        'Pick atomic UPDATE, version check, FOR UPDATE, or Serializable + retry loop.',
        'Monitor long-running idle-in-transaction connections blocking VACUUM / undo purge.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les062-iso',
        kind: 'comparison',
        title: 'Isolation levels vs anomalies (PostgreSQL & MySQL notes)',
        caption: 'SQL standard labels hide real vendor differences; always test concurrency against your exact engine.',
        explanation: 'Write skew slips past plain Snapshot Isolation unless prevented by locking or SSI.',
        table: {
          headers: ['Isolation Level', 'Dirty Read', 'Non-Repeatable', 'Write Skew'],
          rows: [
            ['Read Uncommitted', 'MySQL: yes / PG: no', 'Possible', 'Possible'],
            ['Read Committed (PG default)', 'No', 'Possible', 'Possible'],
            ['Repeatable Read (MySQL default)', 'No', 'No (snapshot)', 'PG: possible!'],
            ['Serializable', 'No', 'No', 'No (abort + retry 40001)'],
          ],
        },
      },
      {
        id: 'diag-les062-skew',
        kind: 'sequence',
        title: 'Classic Write Skew (two doctors leave on-call simultaneously)',
        caption: 'Both transactions read count=2 under Snapshot Isolation, then edit disjoint rows.',
        explanation: 'Disjoint row edits create zero row-lock conflict, yet break the invariant (on_call >= 1).',
        messages: [
          { from: 'Tx1 (Alice)', to: 'DB Snapshot', label: 'SELECT COUNT(*) WHERE on_call=true -> 2' },
          { from: 'Tx2 (Bob)', to: 'DB Snapshot', label: 'SELECT COUNT(*) WHERE on_call=true -> 2' },
          { from: 'Tx1 (Alice)', to: 'DB', label: 'UPDATE doctors SET on_call=false WHERE id=Alice; COMMIT' },
          { from: 'Tx2 (Bob)', to: 'DB', label: 'UPDATE doctors SET on_call=false WHERE id=Bob; COMMIT -> 0 ON CALL!' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Fixing Write Skew cleanly with SELECT FOR UPDATE or Serializable',
        scenario: 'Alice and Bob click "Go Off-Call" at the exact same millisecond when 2 doctors remain on shift.',
        steps: [
          'Fix A (Pessimistic): BEGIN; SELECT id FROM doctors WHERE on_call = true FOR UPDATE; check count >= 2; update; COMMIT.',
          'Fix B (Serializable): Run at ISOLATION LEVEL SERIALIZABLE; PostgreSQL SSI detects the rw-antidependency cycle and aborts Tx2 with 40001 so the app retries and sees count = 1.',
        ],
        conclusion: 'Never rely on application-side SELECT-then-UPDATE without locking or Serializable protection.',
      },
    ],
    codeExamples: [
      {
        title: 'Atomic conditional balance update verified in SQLite 3.54',
        language: 'sql',
        runtimeVersion: 'SQLite 3.54.0',
        dependencies: 'None (sqlite3 CLI)',
        runCommand: 'sqlite3 :memory: < tx.sql',
        code: `CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance INTEGER CHECK (balance >= 0), version INTEGER NOT NULL DEFAULT 1);
INSERT INTO accounts VALUES (1, 100, 1);

-- Optimistic concurrency update (succeeds only if version=1 and funds suffice)
UPDATE accounts SET balance = balance - 40, version = version + 1
WHERE id = 1 AND version = 1 AND balance >= 40;
SELECT 'after_tx1', changes(), balance, version FROM accounts WHERE id = 1;

-- Stale concurrent writer still passing version=1 updates 0 rows safely!
UPDATE accounts SET balance = balance - 80, version = version + 1
WHERE id = 1 AND version = 1 AND balance >= 80;
SELECT 'after_stale_tx2', changes(), balance, version FROM accounts WHERE id = 1;`,
        explanation: [
          'Embedding balance >= 40 AND version = 1 inside a single UPDATE eliminates the read-then-write race window.',
          'The stale concurrent transaction safely touches 0 rows (changes() = 0), telling the app to reload and retry or reject.',
          'CHECK (balance >= 0) acts as a final database-enforced guardrail.',
        ],
        expectedOutput: `after_tx1|1|60|2
after_stale_tx2|0|60|2`,
        executionVerified: true,
        complexity: { time: 'O(1) PK lookup + row lock', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'MVCC and isolation mastery prevent catastrophic silent corruption in financial and booking backends.',
      realSystems: [
        { system: 'PostgreSQL Autovacuum', howUsed: 'Prevents table bloat and 32-bit XID wraparound by reclaiming dead MVCC row versions continuously.' },
        { system: 'Payment & Inventory APIs', howUsed: 'Combine atomic conditional UPDATEs with retry loops and idempotency keys.' },
      ],
    },
    tradeoffs: {
      benefits: ['Non-blocking concurrent reads under MVCC.', 'Strict invariant safety via locks or SSI.'],
      costsAndLimits: ['Long-open transactions pin old snapshots, swelling dead tuples (PG) or undo logs (MySQL) and degrading query speed.'],
      whenToUse: ['Use atomic conditional UPDATE or optimistic version column first; escalate to Serializable/FOR UPDATE for multi-row invariants.'],
      whenNotToUse: ['Never call Stripe, S3, or external webhooks inside an open DB transaction holding row locks.'],
      alternatives: [
        { option: 'Advisory / lock table', strengths: 'Serializes rare cross-row rules cleanly', weaknesses: 'Lowers parallelism on hot keys', bestFor: 'Single-tenant batch jobs or shift rosters' },
      ],
    },
    commonMistakes: [
      { mistake: 'Assuming Repeatable Read prevents Write Skew in PostgreSQL.', whyItHappens: 'Mixing up Snapshot Isolation with true Serializability.', howToAvoid: 'Use FOR UPDATE on shared rows or SERIALIZABLE with 40001 retry.' },
      { mistake: 'Leaving an idle transaction open during debugging or slow HTTP calls.', whyItHappens: 'Forgetting COMMIT/ROLLBACK or missing idle_in_transaction_session_timeout.', howToAvoid: 'Set aggressive idle-in-transaction timeouts and keep network calls outside transactions.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'How does PostgreSQL MVCC primarily handle UPDATE storage compared to MySQL InnoDB?',
        options: ['Both overwrite rows identically without logs', 'PostgreSQL writes a new tuple version in the heap (cleaned later by VACUUM); InnoDB updates in place and keeps prior versions in the undo log', 'PostgreSQL locks all readers', 'InnoDB lacks transactions'],
        correctIndex: 1,
        explanation: 'Understanding append-version vs undo-log storage explains why VACUUM matters so critically in PostgreSQL.',
      },
      {
        id: 'q2',
        question: 'Why can Write Skew still happen under Snapshot Isolation (PostgreSQL Repeatable Read)?',
        options: ['Dirty reads leak uncommitted rows', 'Two transactions read overlapping state and commit writes to DIFFERENT rows with zero lock conflict', 'WAL drops commits', 'Indexes ignore constraints'],
        correctIndex: 1,
        explanation: 'Snapshot Isolation checks write-write conflicts on the same row only, missing disjoint multi-row invariants.',
      },
    ],
    exercises: [
      {
        id: 'ex-les062-1',
        title: 'Write a deadlock-free account transfer ordering rule',
        prompt: 'Tx1 transfers A->B while Tx2 transfers B->A simultaneously. Explain why naive locking deadlocks and write the exact SQL locking order that prevents it.',
        requirements: ['Eliminate circular wait cleanly.'],
        hints: ['Lock the smaller account ID first in every transaction.'],
        evaluationCriteria: ['Consistent global lock ordering across both transactions.'],
        solution: 'Always lock rows in ascending account ID order: SELECT id, balance FROM accounts WHERE id IN ($1, $2) ORDER BY id FOR UPDATE; both Tx1 and Tx2 acquire A then B, making circular wait mathematically impossible.',
      },
    ],
    interviewConnection: {
      summary: 'High-signal database internals interview question for mid, senior, and staff backend roles.',
      qbankSubjects: ['dbms-sql', 'distributed-systems'],
      commonPrompts: [
        'Explain MVCC and how PostgreSQL VACUUM differs from MySQL InnoDB undo logs.',
        'Demonstrate Write Skew and two ways to prevent it.',
      ],
      followUps: ['How should applications handle PostgreSQL SQLSTATE 40001 retries?', 'What happens if autovacuum falls behind on a high-churn table?'],
    },
    furtherLearning: [
      { title: 'Connection Pooling, Read Replicas, Partitioning and Sharding', reason: 'Scale safe transactions past one database server.', lessonId: 'LES-063' },
    ],
    references: [
      { title: 'PostgreSQL 17 Documentation: Transaction Isolation', url: 'https://www.postgresql.org/docs/current/transaction-iso.html', kind: 'doc', note: 'Exact MVCC and SSI isolation guarantees in PostgreSQL.' },
      { title: 'MySQL 8.4 Reference Manual: InnoDB Locking and Transaction Model', url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-transaction-model.html', kind: 'doc', note: 'Record, gap, and next-key locking semantics.' },
    ],
  },
  {
    id: 'LES-063',
    domainId: 'DOM-09',
    courseId: 'CRS-14',
    moduleId: 'MOD-14-02',
    lessonType: 'database',
    difficulty: 'Advanced',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-059', 'LES-062'],
    relatedLessonIds: ['LES-088', 'LES-090', 'LES-113'],
    prevLessonId: 'LES-062',
    nextLessonId: 'LES-064',
    tags: ['connection-pooling', 'pgbouncer', 'read-replicas', 'partitioning', 'sharding', 'backup', 'pitr', 'rpo-rto'],
    title: 'Connection Pooling, Read Replicas, Partitioning and Sharding',
    summary: 'Scale relational databases step by step (indexes -> caching -> pooling -> vertical -> read replicas -> partitioning -> sharding) and design tested backups, PITR, RPO/RTO, and zero-downtime migrations.',
    outcomePreview: 'You will pick transaction vs session pooling safely, design partition/shard keys minimizing hot spots, and verify disaster recovery honestly.',
    whyItMatters: 'Jumping straight to sharding wastes months and destroys cross-shard JOINs. Meanwhile, skipping restore tests leaves teams discovering corrupt backups on the worst day of the year.',
    learningObjectives: [
      'Explain why PostgreSQL needs connection pooling (PgBouncer transaction vs session mode) and the prepared-statement pitfall.',
      'Compare declarative partitioning (single node) against horizontal sharding (multiple nodes: hash, range, directory, tenant-based).',
      'Distinguish replication (copies mistakes immediately!) from tested backups + Point-in-Time Recovery (PITR) defined by measurable RPO and RTO.',
      'Execute backward-compatible expand-and-contract zero-downtime schema migrations.',
    ],
    prerequisiteReview: [
      { concept: 'Process-per-Connection & MVCC', recap: 'Each idle PostgreSQL connection reserves a backend process and RAM.', lessonId: 'LES-059' },
    ],
    coreExplanation: {
      intuition: 'Scaling a database follows a ladder: fix slow queries and indexes first -> add a pooler -> add cache/vertical RAM -> route reads to replicas -> partition giant tables -> shard writes only when a single primary truly hits hardware limits.',
      definition: 'Connection pooling multiplexes thousands of app sockets onto a small active pool of DB backends. Declarative partitioning splits one logical table into smaller physical chunks inside one server. Sharding splits data across multiple independent servers by shard key. Reliability pairs continuous WAL archiving with full physical/logical backups tested by automated restores.',
      keyTerms: [
        { term: 'RPO vs RTO', meaning: 'RPO (Recovery Point Objective): max tolerable data loss window (e.g., 5 minutes). RTO (Recovery Time Objective): max tolerable downtime to restore service (e.g., 30 minutes).' },
        { term: 'PITR (Point-in-Time Recovery)', meaning: 'Restoring a base physical backup + replaying archived WAL logs up to the exact second before an accidental DROP TABLE.' },
        { term: 'Expand-and-Contract Migration', meaning: '1) Add nullable new column -> 2) Dual-write old+new -> 3) Backfill in small batches -> 4) Switch reads -> 5) Drop old column later.' },
        { term: 'Hot Partition / Skew', meaning: 'Picking a shard key where 80% of traffic hits one shard (e.g., sharding a celebrity social app by author_id or monotonic timestamp).' },
      ],
      mechanics: [
        'PgBouncer transaction pooling returns the backend immediately after COMMIT, letting 5,000 app containers share 50 active DB connections. Caveat: session-level SET variables and old-style prepared statements break unless PgBouncer v1.21+ protocol support is configured properly.',
        'REPLICATION IS NOT A BACKUP: an accidental DELETE without WHERE replicates to every replica in milliseconds. Only immutable backups + archived WAL + regular automated restore drills prove recoverability.',
        'Cross-shard limits: avoid scattering JOINs or distributed 2PC transactions across shards. Align shard key to the dominant query boundary (e.g., tenant_id in multi-tenant B2B SaaS).',
      ],
      internalSteps: [
        'Tune queries, indexes, and connection pools before scaling hardware.',
        'Add read replicas and handle replication lag (route immediate read-after-write to primary).',
        'Partition append-heavy tables by time/tenant for instant DROP PARTITION retention.',
        'Run periodic automated restore drills verifying backup checksums AND query integrity.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les063-ladder',
        kind: 'flowchart',
        title: 'Pragmatic database scaling ladder',
        caption: 'Exhaust cheap single-node steps before paying the operational tax of sharding.',
        explanation: 'Every step to the right raises complexity and failure modes.',
        items: [
          { label: '1. Indexes & SQL', detail: 'Fix queries first', tone: 'ok' },
          { label: '2. Pool + Cache', detail: 'PgBouncer + Redis', tone: 'ok' },
          { label: '3. Read Replicas', detail: 'Offload reads', tone: 'accent' },
          { label: '4. Partitioning', detail: 'Manage 100M+ rows', tone: 'warn' },
          { label: '5. Sharding', detail: 'Split write throughput', tone: 'danger' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Zero-downtime rename of users.full_name -> users.display_name',
        scenario: 'Running ALTER TABLE users RENAME COLUMN full_name TO display_name breaks old app pods still serving traffic during a rolling deploy.',
        steps: [
          'Expand: Add nullable display_name column (instant metadata change).',
          'Dual-write: Deploy app writing both full_name and display_name; reading display_name ?? full_name.',
          'Backfill: Update historical rows in small batched transactions (avoid table-wide locks).',
          'Contract: Remove full_name references, then drop full_name in a later deploy.',
        ],
        conclusion: 'Old and new app versions coexist safely throughout deployment and instant rollback.',
      },
    ],
    codeExamples: [
      {
        title: 'Deterministic hash shard router + skew check in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `import crypto from 'node:crypto';
function pickShard(key, shardCount) {
  const digest = crypto.createHash('sha256').update(String(key)).digest();
  return digest.readUInt32BE(0) % shardCount;
}
const counts = [0, 0, 0, 0];
for (let i = 0; i < 400; i++) counts[pickShard(\`tenant_\${i}\`, 4)]++;
console.log('400 tenants across 4 shards:', counts.join(', '), '| sum:', counts.reduce((a, b) => a + b, 0));`,
        explanation: [
          'SHA-256 modulo spreads arbitrary tenant IDs uniformly across 4 shards.',
          'Caveat: if one giant enterprise tenant generates 70% of traffic, hash sharding alone still overloads that tenant shard unless you isolate giant tenants onto dedicated shards.',
        ],
        expectedOutput: `400 tenants across 4 shards: 93, 104, 98, 105 | sum: 400`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Reliable operations separate toy demos from production database platforms.',
      realSystems: [
        { system: 'PgBouncer + Postgres Primary', howUsed: 'Prevents serverless/Lambda spikes from exhausting max_connections.' },
        { system: 'WAL-G / pgBackRest / AWS RDS PITR', howUsed: 'Ships base backups + WAL segments to encrypted object storage with automated staging restore checks.' },
      ],
    },
    tradeoffs: {
      benefits: ['Protects availability during deploys, traffic spikes, and human mistakes.'],
      costsAndLimits: ['Sharding breaks global unique constraints, foreign keys, and simple cross-shard transactions.'],
      whenToUse: ['Always deploy connection pooling and automated tested PITR backups early; shard only when primary writes truly bottleneck.'],
      whenNotToUse: ['Never trust an untested backup job showing a green cron checkmark as proof of recoverability.'],
      alternatives: [
        { option: 'Vertical scaling + NVMe', strengths: 'Zero app rewrite, keeps full ACID', weaknesses: 'Ceiling on largest VM', bestFor: 'Growing systems under ~5-10 TB / moderate writes' },
      ],
    },
    commonMistakes: [
      { mistake: 'Treating streaming read replicas as backups.', whyItHappens: 'Confusing hardware failover with logical undo.', howToAvoid: 'Keep immutable point-in-time backups isolated from production deletion credentials.' },
      { mistake: 'Sharding by created_at timestamp for write scaling.', whyItHappens: 'Copying range partition habits onto distributed shards.', howToAvoid: 'Every "today" insert slams the newest shard only; use hash/tenant sharding for write distribution.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does a streaming read replica NOT protect against an accidental DELETE FROM users;?',
        options: ['Replicas apply only committed reads and skip destructive statements', 'The accidental DELETE replicates faithfully to every replica within milliseconds', 'A replica can be promoted and the deleted rows will reappear automatically', 'Streaming replication stores deletes only on the primary until a backup job copies them'],
        correctIndex: 1,
        explanation: 'Failover protects against server crash; PITR backups protect against human or software data corruption.',
      },
      {
        id: 'q2',
        question: 'Which migration step keeps old and new application pods compatible while renaming a column?',
        options: ['ALTER TABLE RENAME during peak load', 'Expand-and-contract (add new column, dual-write, backfill, switch reads, drop old later)', 'Drop table and recreate', 'Disable foreign keys globally'],
        correctIndex: 1,
        explanation: 'Additive backward-compatible phases make rolling deploys and rollbacks safe.',
      },
    ],
    exercises: [
      {
        id: 'ex-les063-1',
        title: 'Design a sharding strategy for a B2B SaaS platform',
        prompt: 'A SaaS app has 10,000 small tenants and 3 giant enterprise tenants representing 50% of write load. Propose a shard key and hot-tenant strategy.',
        requirements: ['Avoid single-shard hotspot.', 'Preserve single-shard transactions for each tenant.'],
        hints: ['Combine hash/directory routing for standard tenants with dedicated shards/silos for whales.'],
        evaluationCriteria: ['Addresses hot-tenant skew honestly and states cross-tenant admin reporting trade-off.'],
        solution: 'Shard by tenant_id via a directory lookup table: route the 10,000 small tenants across shared hash shards while placing each of the 3 giant enterprise tenants onto dedicated shards (silos). Global analytics replicate asynchronously to an OLAP warehouse via CDC.',
      },
    ],
    interviewConnection: {
      summary: 'Core reliability and horizontal-scaling backbone of senior system design interviews.',
      qbankSubjects: ['dbms-sql', 'high-level-design', 'sre'],
      commonPrompts: [
        'Walk through your step-by-step plan when a single PostgreSQL primary hits 85% CPU.',
        'Explain RPO, RTO, and how Point-in-Time Recovery works using base backups + WAL.',
      ],
      followUps: ['What breaks under PgBouncer transaction pooling?', 'Why does restore testing matter even when backup jobs report exit code 0?'],
    },
    furtherLearning: [
      { title: 'Database Security, Least Privilege, Encryption and Audit Trails', reason: 'Lock down multi-tenant and production credentials safely.', lessonId: 'LES-064' },
      { title: 'Leader-Follower, Multi-Leader and Leaderless Replication with Quorums', reason: 'Go deeper into distributed replication lag and failover.', lessonId: 'LES-088' },
    ],
    references: [
      { title: 'PostgreSQL 17 Documentation: Continuous Archiving and PITR', url: 'https://www.postgresql.org/docs/current/continuous-archiving.html', kind: 'doc', note: 'Official base backup and WAL replay guide.' },
      { title: 'PgBouncer Documentation: Pooling Modes', url: 'https://www.pgbouncer.org/features.html', kind: 'doc', note: 'Session vs transaction vs statement pooling trade-offs.' },
    ],
  },
  {
    id: 'LES-064',
    domainId: 'DOM-09',
    courseId: 'CRS-14',
    moduleId: 'MOD-14-02',
    lessonType: 'database',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-055', 'LES-063'],
    relatedLessonIds: ['LES-116', 'LES-117'],
    prevLessonId: 'LES-063',
    nextLessonId: 'LES-065',
    tags: ['database-security', 'sql-injection', 'least-privilege', 'rls', 'encryption', 'tls', 'audit-logging'],
    title: 'Database Security, Least Privilege, Encryption and Audit Trails',
    summary: 'Harden databases in production: parameterized queries against SQL injection, least-privilege roles, Row-Level Security (RLS), TLS + encryption at rest, PII masking, secret rotation, and tamper-evident audits.',
    outcomePreview: 'You will replace vulnerable string-concatenated SQL with bound parameters and design multi-tenant least-privilege role boundaries.',
    whyItMatters: 'One unparameterized query or overly broad superuser credential exposes every customer record, including backups. Security layers keep a single app bug from becoming a company-ending breach.',
    learningObjectives: [
      'Prevent SQL injection unconditionally with parameterized queries / prepared statements (plus allowlists for dynamic identifiers like ORDER BY).',
      'Separate DB roles (migration owner vs app read-write vs read-only analytics) enforcing least privilege.',
      'Explain TLS in transit, disk/backup encryption at rest, PII masking, secret rotation, and GDPR/retention deletion patterns.',
    ],
    prerequisiteReview: [
      { concept: 'Schema Constraints', recap: 'Relational constraints protect data validity while roles and RLS protect who accesses it.', lessonId: 'LES-055' },
    ],
    coreExplanation: {
      intuition: 'Security works like locked doors inside a building. Private networks keep outsiders off the lobby floor, TLS locks conversations in hallways, least-privilege roles ensure janitors cannot open the bank vault, and audit logs record who opened every safe.',
      definition: 'Database security combines query safety (bound parameters separating code from user data), identity/access control (RBAC, Row-Level Security, short-lived credentials), cryptography (TLS 1.3 in transit, AES-256 disk/backup encryption with managed KMS keys), network isolation (private VPC subnets), and immutable audit logging.',
      keyTerms: [
        { term: 'Parameterized Query', meaning: 'Sends SQL syntax separately from user input values so quotes or semicolons can never alter query structure.' },
        { term: 'Row-Level Security (RLS)', meaning: 'Engine-enforced policy (PostgreSQL) attaching WHERE tenant_id = current_setting("app.tenant_id") automatically to every query.' },
        { term: 'Least Privilege Roles', meaning: 'App services run without DROP TABLE or SUPERUSER rights; migrations run under a separate CI role.' },
      ],
      mechanics: [
        'Dynamic identifiers (column names for ORDER BY, table names) CANNOT be bound as SQL parameters. Always validate dynamic sort/column names against a strict hardcoded allowlist map.',
        'Backup security matters just as much as primary security: encrypt backup buckets with separate KMS permissions so a compromised app server cannot delete backup history.',
        'Never hardcode DB passwords inside source code or container images; inject via secret managers and support overlapping dual-user rotation so password changes cause zero downtime.',
      ],
      internalSteps: [
        'Isolate DB inside private subnets with zero public internet exposure.',
        'Enforce TLS connections and rotate credentials via secret manager.',
        'Bind all user values via parameters; allowlist dynamic sort columns.',
        'Log DDL changes, role grants, and sensitive table reads without leaking raw secrets or PII.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les064-roles',
        kind: 'architecture',
        title: 'Defense-in-depth database role separation',
        caption: 'Compromising an analytics dashboard or app pod limits blast radius strictly to minimum needed rights.',
        explanation: 'Never connect web services as postgres/root superuser.',
        items: [
          { label: 'App Runtime Role', detail: 'SELECT/INSERT/UPDATE only (no DDL)', tone: 'ok' },
          { label: 'Migration CI Role', detail: 'ALTER/CREATE during deploys', tone: 'warn' },
          { label: 'Read-Only Analytics', detail: 'Replica + masked PII views', tone: 'accent' },
          { label: 'Backup Immutable Vault', detail: 'Separate KMS + account', tone: 'danger' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Safe dynamic sorting + parameterized search filter',
        scenario: 'Endpoint accepts ?search=alice&sort=created_at from query string.',
        steps: [
          'Validate sort strictly against ALLOWED_SORTS = new Map([["created", "created_at"], ["name", "name"]]).',
          'Pass search text strictly as a bound parameter ($1 / ?), never string concatenation.',
        ],
        conclusion: 'An attacker sending sort="id; DROP TABLE users--" gets rejected before SQL is built.',
      },
    ],
    codeExamples: [
      {
        title: 'Safe query builder separating allowlisted identifiers from bound parameters',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const ALLOWED_SORTS = new Map([
  ['name', 'name ASC'],
  ['newest', 'created_at DESC'],
]);

function buildUserSearchQuery({ term, sortKey }) {
  const orderBy = ALLOWED_SORTS.get(sortKey);
  if (!orderBy) return { ok: false, error: 'invalid_sort_key' };
  return {
    ok: true,
    sql: \`SELECT id, name FROM users WHERE name LIKE ? ORDER BY \${orderBy} LIMIT 25\`,
    params: [\`%\${term}%\`],
  };
}

console.log('valid:', JSON.stringify(buildUserSearchQuery({ term: "O'Brien", sortKey: 'newest' })));
console.log('attack:', JSON.stringify(buildUserSearchQuery({ term: 'x', sortKey: 'name; DROP TABLE users--' })));`,
        explanation: [
          'User input "O\'Brien" stays safely inside params array, never concatenated into SQL syntax.',
          'Dynamic ORDER BY direction passes strict Map allowlist lookup, rejecting injection attempts immediately.',
        ],
        expectedOutput: `valid: {"ok":true,"sql":"SELECT id, name FROM users WHERE name LIKE ? ORDER BY created_at DESC LIMIT 25","params":["%O'Brien%"]}
attack: {"ok":false,"error":"invalid_sort_key"}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
        commonWrongCode: {
          code: `// CRITICAL SQL INJECTION VULNERABILITY:
const bad = \`SELECT * FROM users WHERE name = '\${term}' ORDER BY \${sortKey}\`;`,
          whyItFails: 'Input like "\' OR \'1\'=\'1" dumps every row in the table; injected DDL destroys data.',
        },
      },
    ],
    practicalApplication: {
      summary: 'Simple disciplined defaults prevent the vast majority of database breaches.',
      realSystems: [
        { system: 'PostgreSQL Row-Level Security (RLS)', howUsed: 'Protects multi-tenant SaaS apps against forgotten WHERE tenant_id = ? bugs.' },
        { system: 'IAM Short-Lived DB Auth Tokens', howUsed: 'Replaces long-lived static passwords inside cloud deployments with 15-minute signed tokens.' },
      ],
    },
    tradeoffs: {
      benefits: ['Eliminates SQL injection and contains compromised service blast radius.'],
      costsAndLimits: ['RLS adds subtle query-plan overhead and requires disciplined connection-pool context resets (SET LOCAL inside transactions!).'],
      whenToUse: ['Every production database storing user data, credentials, or tenant records.'],
      whenNotToUse: ['Never skip TLS or least privilege even on "internal" microservices.'],
      alternatives: [
        { option: 'Separate DB per tenant', strengths: 'Hard physical isolation', weaknesses: 'Migration/connection sprawl at 10,000 tenants', bestFor: 'Regulated enterprise healthcare/banking silos' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using SET app.tenant_id with PgBouncer transaction pooling without LOCAL.', whyItHappens: 'Leaking tenant context across pooled connections!', howToAvoid: 'Always use SET LOCAL app.tenant_id inside an explicit BEGIN...COMMIT transaction.' },
      { mistake: 'Logging raw SQL parameters containing passwords, tokens, or SSNs.', whyItHappens: 'Turning on verbose ORM debug logs in production.', howToAvoid: 'Scrub PII fields at the logger sink before persistence.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'How should an API safely support user-chosen ORDER BY columns?',
        options: ['Bind the column name as a SQL value parameter', 'Check the key against a strict hardcoded allowlist mapping to fixed SQL snippets', 'Strip the word DROP only', 'Use string interpolation inside backticks'],
        correctIndex: 1,
        explanation: 'SQL parameters bind data values, not identifiers; allowlists prevent SQL injection in dynamic ORDER BY clauses.',
      },
      {
        id: 'q2',
        question: 'Why must web services NOT connect to PostgreSQL using the postgres superuser role?',
        options: ['Superuser is slower', 'One SQL injection or app compromise gains unrestricted DDL, file access, and cross-database control', 'Superuser connections cannot use prepared statements', 'Superuser roles cannot open TLS sessions'],
        correctIndex: 1,
        explanation: 'Least privilege restricts compromised runtime credentials to strictly needed DML operations.',
      },
    ],
    exercises: [
      {
        id: 'ex-les064-1',
        title: 'Design zero-downtime DB password rotation',
        prompt: 'Explain the 4 steps to rotate a live production database password without dropping active API requests.',
        requirements: ['Zero downtime window.', 'Clean revocation of old credential.'],
        hints: ['Use two alternating roles/users (app_a / app_b) rather than overwriting one password in place.'],
        evaluationCriteria: ['Overlapping validity + secret reload + verification + old user revocation.'],
        solution: '1) Create app_b with identical least-privilege grants. 2) Update secret manager to app_b and roll pods cleanly. 3) Verify pg_stat_activity shows zero active app_a sessions. 4) Disable/rotate app_a.',
      },
    ],
    interviewConnection: {
      summary: 'Directly evaluated in backend security, multi-tenant SaaS, and production readiness reviews.',
      qbankSubjects: ['security', 'dbms-sql'],
      commonPrompts: [
        'Explain why parameterized queries stop SQL injection and where they fall short (dynamic ORDER BY).',
        'How do you isolate tenant data securely inside a shared PostgreSQL schema?',
      ],
      followUps: ['What PgBouncer bug occurs with session-scoped RLS settings?', 'How do you handle GDPR "right to delete" when immutable backups exist?'],
    },
    furtherLearning: [
      { title: 'Key-Value, Document and Wide-Column Stores (Redis, MongoDB, Cassandra)', reason: 'Compare relational security and modeling against NoSQL systems.', lessonId: 'LES-065' },
    ],
    references: [
      { title: 'OWASP SQL Injection Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html', kind: 'standard', note: 'Industry-standard guidance on bound parameters and identifier allowlists.' },
      { title: 'PostgreSQL 17 Documentation: Row Security Policies', url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html', kind: 'doc', note: 'Official RLS behavior and superuser bypass caveats.' },
    ],
  },
];
