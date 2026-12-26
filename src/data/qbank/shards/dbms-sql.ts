import type { QBankQuestion } from '@/domain/qbank-schema';

export const DBMS_SQL_QUESTIONS: QBankQuestion[] = [
  {
    id: 'db-0001',
    slug: 'sql-inner-join-vs-left-join',
    title: 'INNER JOIN vs LEFT JOIN',
    prompt: 'What is the difference between INNER JOIN and LEFT JOIN in SQL, and what subtle bug occurs when filtering the right table in `WHERE`?',
    subject: 'dbms-sql',
    topic: 'SQL and Window Functions',
    subtopic: 'Joins',
    difficulty: 'beginner',
    questionType: 'sql',
    language: 'sql',
    requiredKnowledge: ['Relational tables', 'Foreign keys', 'NULL'],
    companies: ['amazon', 'microsoft', 'oracle', 'salesforce', 'meta'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'INNER JOIN returns only rows that have matching keys in both tables. LEFT JOIN returns every row from the left table and attaches matching rows from the right table, filling unmatched right-table columns with NULL. Filtering right-table columns in `WHERE` accidentally discards those NULL rows and turns a LEFT JOIN back into an INNER JOIN.',
      simpleExplanation: 'Imagine a list of customers on the left and orders on the right. INNER JOIN shows only customers who bought something. LEFT JOIN shows every customer, including brand-new ones with zero orders (showing empty blanks next to their name).',
      technicalExplanation: 'SQL logically evaluates `ON` conditions while building join pairs, keeping unmatched left rows with NULL right attributes for a LEFT JOIN. The `WHERE` clause runs *after* the join finishes. Writing `WHERE o.status = \'paid\'` eliminates every row where `o.status` is NULL, silently dropping customers with no orders. Move right-table conditions into the `ON` clause when you want unmatched left rows preserved.',
      realWorldExample: 'An admin report wants every customer along with their paid order count in 2026. Putting `o.status = \'paid\'` in `WHERE` quietly hides customers with zero paid orders, skewing retention metrics.',
      codeExample: {
        language: 'sql',
        title: 'Preserving unmatched rows by filtering in ON',
        code: `-- Sample schema:
-- users(id, name): (1, 'Amina'), (2, 'Bilal')
-- orders(id, user_id, status): (10, 1, 'paid'), (11, 1, 'cancelled')

SELECT u.name, COUNT(o.id) AS paid_orders
FROM users u
LEFT JOIN orders o
  ON o.user_id = u.id
 AND o.status = 'paid'
GROUP BY u.name
ORDER BY u.name;`,
        expectedOutput: `name  | paid_orders
------+------------
Amina | 1
Bilal | 0`,
        explanation: 'Moving `o.status = \'paid\'` into the ON clause keeps Bilal in the output with count 0. Using COUNT(o.id) avoids counting NULL as 1.',
        complexity: 'Depends on join strategy (hash join, nested loop, or merge join) and indexes on `user_id`.',
        edgeCases: ['Using `COUNT(*)` instead of `COUNT(o.id)` wrongly returns 1 for Bilal because the unmatched left row still exists!'],
      },
      commonMistakes: [
        'Putting a filter on the nullable right table inside `WHERE`, unintentionally converting LEFT JOIN to INNER JOIN.',
        'Using `COUNT(*)` instead of `COUNT(right_table.id)` when counting matched child rows.',
      ],
      edgeCases: [
        'One-to-many joins multiply left-table rows, inflating sums (`SUM(u.credit)`) if you aggregate parent columns after joining.',
      ],
      interviewReadyAnswer: 'INNER JOIN keeps only matching rows from both tables; LEFT JOIN keeps all left rows and fills missing right columns with NULL. Put optional right-table filters inside the `ON` clause instead of `WHERE` so unmatched rows are not dropped, and count `right.id` instead of `*`.',
      followUps: [
        {
          question: 'How do you find customers who have NEVER placed an order?',
          answer: 'Use a `LEFT JOIN orders o ON o.user_id = u.id WHERE o.id IS NULL` or a `NOT EXISTS` subquery (which avoids NULL pitfalls of `NOT IN`).',
        },
        {
          question: 'Why can `NOT IN (subquery)` return zero rows unexpectedly?',
          answer: 'In SQL three-valued logic, if the subquery yields even a single NULL value, `x NOT IN (1, NULL)` evaluates to UNKNOWN for every row, returning an empty result. Prefer `NOT EXISTS`.',
        },
      ],
      relatedLessonIds: [],
      relatedQuestionIds: ['db-0002'],
      references: [],
    },
  },
  {
    id: 'db-0002',
    slug: 'database-acid-bank-transfer-example',
    title: 'ACID Properties Explained Through a Bank Transfer',
    prompt: 'Explain all four ACID properties in a relational database using a concrete bank transfer scenario.',
    subject: 'dbms-sql',
    topic: 'ACID and MVCC',
    subtopic: 'ACID Guarantees',
    difficulty: 'beginner',
    questionType: 'sql',
    language: 'sql',
    requiredKnowledge: ['SQL transactions', 'Commit and rollback'],
    companies: ['stripe', 'paypal', 'oracle', 'amazon', 'microsoft'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'ACID guarantees reliable database transactions: Atomicity ensures all steps succeed or all roll back; Consistency preserves defined schema rules and invariants; Isolation prevents concurrent transactions from corrupting each other; Durability guarantees committed changes survive power loss.',
      simpleExplanation: 'Suppose you send $100 to a friend. Two things must happen: subtract $100 from your account and add $100 to your friend. If the power fails right after subtracting your money, money vanishes. A database transaction groups both steps together so either both happen or neither happens.',
      technicalExplanation: 'Atomicity relies on undo logs or MVCC visibility so uncommitted changes disappear on rollback or crash. Consistency enforces constraints (`CHECK (balance >= 0)`, foreign keys, unique keys) at commit. Isolation uses locking or MVCC snapshots to control read/write anomalies between concurrent transactions. Durability appends changes to a Write-Ahead Log (WAL) flushed to stable storage via `fsync` before telling the client COMMIT succeeded.',
      realWorldExample: 'An order checkout debits inventory stock, records a payment row, and writes an outbox event inside a single transaction. If stock hits zero, the entire transaction rolls back cleanly with zero partial rows.',
      codeExample: {
        language: 'sql',
        title: 'Atomic conditional transfer transaction',
        code: `BEGIN;

UPDATE accounts
SET balance = balance - 100
WHERE id = 101 AND balance >= 100;
-- Check affected row count == 1 before proceeding; otherwise ROLLBACK!

UPDATE accounts
SET balance = balance + 100
WHERE id = 205;

COMMIT;`,
        expectedOutput: 'Either account 101 decreases by 100 AND account 205 increases by 100, or neither changes.',
        explanation: 'The `balance >= 100` predicate enforces non-negative funds atomically inside the row update. If any step fails or disconnects before COMMIT, Postgres rolls back the debit.',
        complexity: 'Two primary-key index lookups plus WAL append.',
        edgeCases: ['In high concurrency, lock accounts in ascending ID order (101 before 205) to prevent transfer deadlocks.'],
      },
      commonMistakes: [
        'Confusing the C (Consistency) in ACID (schema/business invariants) with the C in CAP theorem (linearizable replica agreement).',
        'Assuming `BEGIN; SELECT balance; IF >= 100 THEN UPDATE` is safe without row locks or conditional `WHERE`.',
      ],
      edgeCases: [
        'Two-step payments spanning your database AND an external Stripe API cannot share one SQL transaction; pair DB transactions with idempotency keys and reconciliation.',
      ],
      interviewReadyAnswer: 'Using a $100 transfer: Atomicity ensures both debit and credit succeed together or roll back; Consistency ensures rules like non-negative balances remain true; Isolation keeps concurrent transfers from interfering; Durability flushes committed changes to a write-ahead log so crashes cannot erase them.',
      followUps: [
        {
          question: 'Why does a database write sequentially to a WAL before editing B+Tree pages on disk?',
          answer: 'Sequential log appends are far faster and crash-safe compared to scattered random page writes. If power fails before data pages flush, recovery replays committed entries from the WAL.',
        },
        {
          question: 'What happens if the server crashes AFTER sending the commit command but BEFORE the client gets the response?',
          answer: 'The client cannot know whether the commit landed or failed. Sending an explicit client `Idempotency-Key` stored in the same transaction lets safe retries return the original result without double-charging.',
        },
      ],
      relatedLessonIds: ['acid-mvcc-isolation'],
      relatedQuestionIds: ['db-0001', 'db-0003'],
      references: [],
    },
  },
  {
    id: 'db-0003',
    slug: 'composite-index-column-order-esr',
    title: 'Composite Index Column Order (ESR Rule)',
    prompt: 'Given a query with equality filters, a sort clause, and a range filter, how should you order columns in a B+Tree composite index?',
    subject: 'dbms-sql',
    topic: 'Indexes',
    subtopic: 'Composite Indexes',
    difficulty: 'intermediate',
    questionType: 'sql',
    language: 'sql',
    requiredKnowledge: ['B+Tree indexes', 'EXPLAIN plans'],
    companies: ['oracle', 'salesforce', 'stripe', 'amazon', 'snowflake'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Order composite B+Tree index columns using the ESR guideline: Equality filters first, Sort columns second (matching direction), and Range predicates last. Putting a range column before an equality or sort column prevents the database from scanning the remaining columns efficiently.',
      simpleExplanation: 'Imagine a phone book sorted by (City, Last Name, First Name). Finding every "Smith" in "Lahore" is instant because both are exact prefixes. Asking for every "Ali" across all cities forces you to flip through every city section.',
      technicalExplanation: 'A B+Tree stores composite tuples in lexicographical order `(c1, c2, c3)`. Exact equality predicates narrow the search to a single contiguous slice of leaf pages. Within that narrowed slice, the next column remains sorted, letting the planner avoid an expensive in-memory or on-disk `Sort` node when it matches `ORDER BY`. Range filters (`>`, `<`, `BETWEEN`) split results across multiple values, breaking strict ordering for any column listed after them.',
      realWorldExample: 'A multi-tenant SaaS inbox lists recent open tickets for a tenant. Indexing `(tenant_id, status, created_at DESC)` lets Postgres jump straight to that tenant open tickets already sorted newest first, stopping immediately after `LIMIT 50`.',
      codeExample: {
        language: 'sql',
        title: 'Optimal composite index following ESR',
        code: `CREATE INDEX CONCURRENTLY idx_tickets_inbox
ON tickets (tenant_id, status, created_at DESC);

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, subject, created_at
FROM tickets
WHERE tenant_id = 42
  AND status = 'open'
  AND created_at >= now() - interval '30 days'
ORDER BY created_at DESC
LIMIT 50;`,
        expectedOutput: 'Index Scan using idx_tickets_inbox (no Sort step, reads ~50 leaf entries)',
        explanation: 'Both `tenant_id` and `status` are equality predicates; `created_at DESC` serves both the range cutoff and the ORDER BY direction.',
        complexity: 'O(log n + k) where k is the returned LIMIT 50 rows.',
        edgeCases: ['In PostgreSQL, plain `CREATE INDEX` locks writes; always use `CREATE INDEX CONCURRENTLY` on live production tables.'],
      },
      commonMistakes: [
        'Listing `created_at` first in the composite index because it appears in `ORDER BY`, forcing Postgres to scan rows from unrelated tenants.',
        'Creating separate single-column indexes on every filter column and forgetting extra indexes slow down writes.',
      ],
      edgeCases: [
        'If a column has very low cardinality and matches 95 percent of rows (for example, `active = true`), a partial index (`WHERE active = false`) targeting the rare slice saves massive storage and write cost.',
      ],
      interviewReadyAnswer: 'Follow Equality, Sort, Range (ESR). Place exact equality columns first to narrow to one contiguous B+Tree slice, then sort columns matching ORDER BY direction to avoid sorting in memory, and range predicates last. Verify with `EXPLAIN (ANALYZE, BUFFERS)`.',
      followUps: [
        {
          question: 'What is a covering index (`INCLUDE`)?',
          answer: 'A covering index stores extra non-key columns in leaf pages (`INCLUDE (subject)`) so the database satisfies the entire query directly from the index (Index-Only Scan) without fetching main table heap rows.',
        },
        {
          question: 'When might the query planner ignore your index and pick a Sequential Scan?',
          answer: 'When the query matches a large percentage of the table (often above 15 to 25 percent), sequential reading beats thousands of scattered random heap lookups. Tiny tables also fit in one page and scan faster directly.',
        },
      ],
      relatedLessonIds: ['btree-lsm-indexes'],
      relatedQuestionIds: ['db-0001'],
      references: [],
    },
  },
  {
    id: 'db-0004',
    slug: 'mvcc-write-skew-snapshot-isolation',
    title: 'Write Skew Anomaly Under Snapshot Isolation',
    prompt: 'Why can PostgreSQL `REPEATABLE READ` (Snapshot Isolation) still allow a write-skew bug when two transactions modify different rows?',
    subject: 'dbms-sql',
    topic: 'ACID and MVCC',
    subtopic: 'Write Skew',
    difficulty: 'advanced',
    questionType: 'scenario_based',
    language: 'sql',
    requiredKnowledge: ['MVCC', 'SQL isolation levels'],
    companies: ['oracle', 'stripe', 'paypal', 'google', 'amazon'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'Snapshot Isolation only aborts conflicting transactions when both write to the *same* row. In write skew, two transactions read the same overlapping precondition, see it satisfied, and then each updates a *different* row, committing together and breaking the business invariant.',
      simpleExplanation: 'Two doctors are on call, and hospital policy requires at least one doctor on duty at all times. Both doctors check the screen simultaneously, see 2 doctors on call, and click "Go Off-Call" on their own separate row. Neither edited the other row, so both saves succeed and now zero doctors are on call.',
      technicalExplanation: 'Under MVCC Snapshot Isolation (PostgreSQL `REPEATABLE READ`), each transaction reads a frozen snapshot taken at statement start. First-Committer-Wins prevents lost updates on identical rows. Because Doctor A modifies row A and Doctor B modifies row B, no write-write conflict exists. Preventing write skew requires either `SERIALIZABLE` isolation (which tracks read/write dependency cycles via SSI and aborts one transaction with SQLSTATE `40001`), pessimistic row locking (`SELECT ... FOR UPDATE` on all relevant rows or a parent shift row), or materializing a conflict counter.',
      realWorldExample: 'Overdraft limits spanning a checking + savings account combined balance, double-booking overlapping meeting rooms, and keeping at least one admin user active in a workspace all suffer from write skew under plain Snapshot Isolation.',
      codeExample: {
        language: 'sql',
        title: 'Fixing write skew with parent row lock (or SERIALIZABLE)',
        code: `BEGIN;
-- Lock the parent shift row so concurrent sign-offs serialize cleanly
SELECT id FROM shifts WHERE id = 77 FOR UPDATE;

-- Now check remaining on-call count safely
SELECT COUNT(*) FROM on_call WHERE shift_id = 77 AND active = true;
-- Only if count >= 2:
UPDATE on_call SET active = false WHERE shift_id = 77 AND doctor_id = 12;

COMMIT;`,
        expectedOutput: 'Second concurrent doctor blocks briefly on the shift row lock, then sees count = 1 and cannot sign off.',
        explanation: 'Introducing an explicit shared parent lock turns two disjoint row updates into a single serialized conflict point.',
        complexity: 'One extra indexed row lock per shift transition.',
        edgeCases: ['If using `SERIALIZABLE` instead, application code MUST implement a bounded retry loop catching SQLSTATE `40001`.'],
      },
      commonMistakes: [
        'Assuming `REPEATABLE READ` equals full serializability in PostgreSQL or Oracle.',
        'Forgetting to retry aborted `40001` transactions when enabling `SERIALIZABLE`.',
      ],
      edgeCases: [
        'MySQL InnoDB behaves differently on `REPEATABLE READ` because locking reads use gap/next-key locks, though plain non-locking `SELECT` reads can still exhibit write skew.',
      ],
      interviewReadyAnswer: 'Snapshot Isolation detects conflicts only when two transactions write the same row. In write skew, both read a shared precondition and update distinct rows, so both commit and violate the invariant (like zero on-call doctors left). Fix it using `SERIALIZABLE` with retry on `40001`, or lock a shared parent row with `FOR UPDATE`.',
      followUps: [
        {
          question: 'How does PostgreSQL Serializable Snapshot Isolation (SSI) detect write skew without blocking readers?',
          answer: 'SSI records lightweight predicate locks (SIRead locks) in RAM tracking which ranges each transaction read. When it detects a dangerous rw-antidependency cycle spanning committed transactions, it aborts one transaction so the remaining history is guaranteed equivalent to a serial order.',
        },
        {
          question: 'Why does long-running read-only reporting hurt MVCC databases?',
          answer: 'An open snapshot pins the minimum active transaction ID horizon, stopping `VACUUM` from reclaiming dead tuples generated by concurrent updates, leading to table and index bloat.',
        },
      ],
      relatedLessonIds: ['acid-mvcc-isolation'],
      relatedQuestionIds: ['db-0002'],
      references: [],
    },
  },
  {
    id: 'db-0005',
    slug: 'window-functions-vs-group-by',
    title: 'SQL Window Functions vs GROUP BY',
    prompt: 'When should you use a SQL window function (`ROW_NUMBER`, `RANK`, `SUM() OVER`) instead of `GROUP BY`?',
    subject: 'dbms-sql',
    topic: 'SQL and Window Functions',
    subtopic: 'Window Functions',
    difficulty: 'intermediate',
    questionType: 'sql',
    language: 'sql',
    requiredKnowledge: ['Aggregations', 'GROUP BY'],
    companies: ['amazon', 'meta', 'snowflake', 'databricks', 'google'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: '`GROUP BY` collapses multiple rows into one summary row per group. A window function computes an aggregate or ranking across related rows *while keeping every original individual row intact*.',
      simpleExplanation: 'Imagine a classroom grade sheet. `GROUP BY` returns one line per class showing only the class average. A window function prints every student row and adds an extra column next to each name showing their rank and the class average.',
      technicalExplanation: 'Window functions execute logically *after* `WHERE`, `GROUP BY`, and `HAVING`, and just before final `ORDER BY` and `LIMIT`. Because they run late in the query pipeline, they cannot appear directly inside a `WHERE` filter; wrap them in a CTE or derived subquery instead. Combining `PARTITION BY` with `ORDER BY` inside `OVER (...)` unlocks top-N per category, running totals, moving averages, and period-over-period comparisons using `LAG()` and `LEAD()` in a single sorted scan instead of slow correlated subqueries or messy self-joins.',
      realWorldExample: 'Analytics dashboards fetch the 3 latest orders for every customer in one SQL query using `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC)` and filtering `rn <= 3`.',
      codeExample: {
        language: 'sql',
        title: 'Top 1 latest order per customer with ROW_NUMBER',
        code: `WITH ranked AS (
  SELECT
    id,
    customer_id,
    total,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY created_at DESC
    ) AS rn
  FROM orders
)
SELECT id, customer_id, total
FROM ranked
WHERE rn = 1;`,
        expectedOutput: 'Returns exactly one newest order row per customer_id without losing order id or total.',
        explanation: 'A window function runs inside a CTE so the outer query can filter on `rn = 1` (SQL forbids window functions directly inside `WHERE`).',
        complexity: 'O(n log k) sorting inside partitions; supported efficiently by composite index `(customer_id, created_at DESC)`.',
        edgeCases: ['`ROW_NUMBER()` breaks ties arbitrarily; use `RANK()` or `DENSE_RANK()` if tied timestamps must share the same rank, or add `id DESC` as a deterministic tie-breaker.'],
      },
      commonMistakes: [
        'Trying to filter `WHERE ROW_NUMBER() OVER (...) = 1` directly inside the same SELECT block instead of wrapping in a CTE or subquery.',
        'Confusing `RANK()` (leaves gaps: 1, 1, 3) with `DENSE_RANK()` (no gaps: 1, 1, 2).',
      ],
      edgeCases: [
        'In rolling sums with `ORDER BY`, default frame `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` merges duplicate timestamps together; use `ROWS` when exact row-by-row running sums are needed.',
      ],
      interviewReadyAnswer: 'Use `GROUP BY` when you want one collapsed summary row per group. Use window functions when you need ranking, running totals, `LAG`/`LEAD`, or group averages attached to every original row without self-joins. Remember to filter window outputs inside a CTE or outer query.',
      followUps: [
        {
          question: 'Compare `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` on values `[100, 90, 90, 80]`.',
          answer: '`ROW_NUMBER()` produces `1, 2, 3, 4`. `RANK()` produces `1, 2, 2, 4` (skips 3). `DENSE_RANK()` produces `1, 2, 2, 3` (no gap).',
        },
        {
          question: 'Which index helps `PARTITION BY customer_id ORDER BY created_at DESC` avoid sorting?',
          answer: 'A composite B+Tree index on `(customer_id, created_at DESC)` supplies rows already grouped and ordered for the window step.',
        },
      ],
      relatedLessonIds: ['btree-lsm-indexes'],
      relatedQuestionIds: ['db-0003'],
      references: [],
    },
  },
  {
    id: 'db-0006',
    slug: 'postgresql-tsvector-gin-vs-dedicated-search',
    title: 'PostgreSQL tsvector + GIN vs Elasticsearch / OpenSearch',
    prompt: 'When does PostgreSQL built-in full-text search suffice, and what technical limits push you toward Elasticsearch 9.6 or OpenSearch 3.10?',
    subject: 'dbms-sql',
    topic: 'Indexing',
    subtopic: 'Full-Text Search',
    difficulty: 'intermediate',
    questionType: 'comparison',
    language: 'sql',
    requiredKnowledge: ['GIN indexes', 'Inverted indexes', 'Transactions'],
    companies: ['amazon', 'google', 'microsoft', 'stripe'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'PostgreSQL `tsvector` with a GIN inverted index keeps full-text search inside the same ACID database with zero sync lag. Move to Elasticsearch or OpenSearch when you need horizontal shard scaling, advanced BM25/relevance tuning, fuzzy multilingual analyzers, heavy faceted aggregations, or isolated search CPU budgets.',
      simpleExplanation: 'If you have a mid-sized store with a few hundred thousand items, putting a book index directly inside your Postgres database keeps everything simple and instant. Once millions of shoppers filter by ten facets with typos and synonyms, give search its own specialized engine so heavy queries never slow down checkout.',
      technicalExplanation: 'PostgreSQL GIN stores postings lists inside normal MVCC pages, giving transactional consistency immediately after commit with zero CDC lag. However, Postgres lacks distributed scatter-gather sharding, native BM25 ranking out of the box (without extensions), fast high-cardinality faceted aggregations across tens of millions of documents, and dedicated segment caching tuned separately from OLTP buffer pools. Write-heavy updates on popular terms also suffer GIN pending-list maintenance spikes. Dedicated engines (Elasticsearch 9.6.0 on Lucene 10.5.2 or OpenSearch 3.10.1) partition shards across nodes, cache filter bitsets aggressively, and expose rich analyzers, suggesters, and hybrid BM25 plus vector pipelines.',
      realWorldExample: 'An internal admin console indexing 200,000 support tickets runs fast and reliably on Postgres `tsvector` + GIN, while a public marketplace with 50M SKUs runs Elasticsearch behind a CDC sync pipeline.',
      commonMistakes: [
        'Introducing Elasticsearch on day one for a 50,000-row table and inheriting dual-write drift immediately.',
        'Forgetting a GIN index on the generated `tsvector` column and blaming Postgres performance.',
      ],
      edgeCases: [
        'Postgres `ts_rank` does not implement BM25 saturation natively, so repetitive keyword-heavy documents can skew ordering.',
      ],
      interviewReadyAnswer: 'Start with PostgreSQL `tsvector` + GIN when corpus size is modest and transactional consistency matters most. Graduate to Elasticsearch or OpenSearch once shard scaling, typo-tolerant relevance tuning, multilingual analyzers, heavy facets, or OLTP workload isolation justify managing a second replicated system.',
      followUps: [
        {
          question: 'How do you keep Postgres and Elasticsearch consistent once you split them?',
          answer: 'Use a transactional outbox table or WAL-based Change Data Capture (Debezium) pushing idempotent bulk upserts/deletes to the search index, plus periodic reconciliation jobs.',
        },
        {
          question: 'Why does Postgres GIN use a fastupdate pending list?',
          answer: 'Updating huge inverted postings lists synchronously on every row insert slows OLTP writes, so GIN buffers recent entries and flushes them in batches when the list fills or vacuum runs.',
        },
      ],
      relatedLessonIds: ['LES-124'],
      relatedQuestionIds: ['db-0005'],
      references: [],
    },
  },
  {
    id: 'db-0007',
    slug: 'postgis-st-dwithin-vs-st-distance-index',
    title: 'Why ST_DWithin Uses PostGIS GiST Indexes While ST_Distance Fails',
    prompt: 'Why does `WHERE ST_Distance(geog, pt) < 5000` force a sequential table scan in PostGIS while `WHERE ST_DWithin(geog, pt, 5000)` runs in milliseconds?',
    subject: 'dbms-sql',
    topic: 'Indexing',
    subtopic: 'Spatial Indexes',
    difficulty: 'intermediate',
    questionType: 'sql',
    language: 'sql',
    requiredKnowledge: ['PostGIS', 'GiST R-Tree', 'Bounding boxes'],
    companies: ['uber', 'airbnb', 'google', 'amazon'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: '`ST_Distance` returns a computed number for every row, forcing PostgreSQL to scan all rows and run spherical math before checking `< 5000`. `ST_DWithin` automatically injects an indexable bounding-box overlap predicate (`&&`) supported by the GiST R-Tree index, pruning over 99 percent of rows before computing exact distance.',
      simpleExplanation: 'Asking `ST_Distance < 5 km` is like measuring the exact driving distance to every single restaurant in the country before throwing away distant ones. `ST_DWithin` draws a quick box around your neighborhood first, grabs only the few restaurants inside that box, and measures exact distance just for them.',
      technicalExplanation: 'PostgreSQL query planners can only activate a GiST or SP-GiST R-Tree spatial index when the `WHERE` clause uses an indexable operator class predicate such as `&&` (bounding-box overlap). `ST_DWithin(a, b, radius)` is implemented as an inline SQL wrapper that emits a coarse bounding-box expansion check (`expand(b, radius) && a`) alongside the exact `ST_Distance` refinement check. PostGIS 3.7.0 walks the GiST tree of minimum bounding rectangles (MBRs), discards non-overlapping subtrees immediately, and runs GEOS/PROJ exact ellipsoidal checks strictly on surviving candidates.',
      realWorldExample: 'A healthcare directory searching hospitals within 10 km across 500,000 facilities drops from ~400 ms sequential scan to < 4 ms index scan simply by switching `ST_Distance <= 10000` to `ST_DWithin(..., 10000)`.',
      codeExample: {
        language: 'sql',
        title: 'Index-accelerated PostGIS radius query with ST_DWithin',
        code: `CREATE INDEX idx_clinics_geog ON clinics USING GIST (geog);

SELECT id, name,
       ST_Distance(geog, ST_MakePoint(-122.4194, 37.7749)::geography) AS meters
FROM clinics
WHERE ST_DWithin(
  geog,
  ST_MakePoint(-122.4194, 37.7749)::geography,
  5000
)
ORDER BY meters ASC
LIMIT 10;`,
        expectedOutput: 'Uses GiST index scan on idx_clinics_geog and returns up to 10 closest clinics within 5,000 meters.',
        explanation: 'ST_DWithin emits an indexable bounding-box check (`&&`) before computing exact spherical distance on the tiny candidate set.',
        complexity: 'Sub-linear O(log N + k) via GiST R-Tree pruning instead of O(N) sequential table scan.',
        edgeCases: ['Store coordinates as `(lon, lat)` order in `ST_MakePoint`, not `(lat, lon)`.'],
      },
      commonMistakes: [
        'Storing coordinates in Web Mercator (EPSG:3857) and passing meter radii directly, distorting distances at high latitudes.',
        'Forgetting `CREATE INDEX idx_places_geog ON places USING GIST (geog)`.',
      ],
      edgeCases: [
        'Casting `geom::geography` inside a query disables a GiST index built on `geom` unless an expression index matches the exact cast.',
      ],
      interviewReadyAnswer: 'PostgreSQL cannot push `< 5000` inside `ST_Distance` into a GiST R-Tree index. `ST_DWithin` rewrites the predicate internally to combine a fast bounding-box index lookup (`&&`) with exact spherical refinement only on the tiny shortlist inside the box.',
      followUps: [
        {
          question: 'How do you retrieve the exact 10 nearest neighbors ordered by distance using PostGIS?',
          answer: 'Use the GiST KNN distance operator `ORDER BY geog <-> ST_MakePoint($lon, $lat)::geography LIMIT 10`, which traverses the R-Tree in increasing minimum-distance order.',
        },
        {
          question: 'When should you pick PostGIS `geography` vs `geometry`?',
          answer: 'Pick `geography` (EPSG:4326) for global lat/lon storage and true geodesic meter distances; pick `geometry` with a local projected CRS (for example UTM) for faster planar operations over small regions.',
        },
      ],
      relatedLessonIds: ['LES-125'],
      relatedQuestionIds: ['db-0006'],
      references: [],
    },
  },
  {
    id: 'db-0008',
    slug: 'pgvector-iterative-hnsw-scans-and-quantization',
    title: 'pgvector 0.8 HNSW Iterative Scans and Halfvec Quantization',
    prompt: 'What causes empty or under-filled results when combining pgvector HNSW similarity search with selective SQL `WHERE` filters, and how does pgvector 0.8 solve it?',
    subject: 'dbms-sql',
    topic: 'Indexing',
    subtopic: 'Vector Indexing',
    difficulty: 'advanced',
    questionType: 'performance_optimization',
    language: 'sql',
    requiredKnowledge: ['pgvector', 'HNSW', 'SQL filtering'],
    companies: ['databricks', 'snowflake', 'microsoft', 'amazon'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Standard HNSW graphs stop exploring once they collect `ef_search` nearest candidates overall. If a selective `WHERE tenant_id = 42` filter eliminates 98 percent of those candidates after traversal, the query returns far fewer than `LIMIT 10` rows. pgvector 0.8 introduced iterative index scans that keep expanding graph traversal batches until enough matching rows are found or a safety cap hits, alongside `halfvec` (FP16) quantization to halve RAM usage.',
      simpleExplanation: 'Imagine asking a librarian for the 10 closest books on history, then throwing away any book not written in Spanish after picking only 20 books. You might end up holding 1 book instead of 10. Iterative scans tell the librarian to keep walking deeper into the shelves until you actually collect 10 Spanish history books.',
      technicalExplanation: 'With classic post-filtered approximate nearest neighbor traversal on PostgreSQL, setting `hnsw.ef_search = 40` causes the index scan to emit at most 40 closest global neighbors to PostgreSQL executor filter nodes. When a multi-tenant SaaS predicate (`tenant_id = $1 AND archived = false`) matches only 1 percent of total rows, most of the 40 candidates fail the predicate, silently returning 0 or 1 rows even when thousands of qualifying tenant rows exist in the table. Enabling `hnsw.iterative_scan = strict_order` (or `relaxed_order`) in pgvector 0.8.x instructs the index access method to resume walking outward from the frontier in memory until `LIMIT` rows pass the filter or `hnsw.max_scan_tuples` caps latency. Combined with `halfvec` (2-byte IEEE 754 float16 instead of 4-byte float32), operators double the effective HNSW graph capacity inside shared buffers while preserving near-identical recall, optionally rescoring top candidates against full-precision columns when high precision matters. For extreme tenant skew, partial HNSW indexes per large whale tenant eliminate cross-tenant scan waste altogether.',
      realWorldExample: 'A multi-tenant knowledge base with 2M chunks across 300 customers fixed sporadic empty RAG results by enabling `hnsw.iterative_scan = relaxed_order` and storing embeddings as `halfvec(1536)` to keep the entire HNSW index hot in PostgreSQL RAM.',
      commonMistakes: [
        'Assuming `LIMIT 10` always guarantees 10 rows from a standard filtered HNSW scan without iterative scanning.',
        'Forgetting to set `hnsw.max_scan_tuples` safety caps when malicious or ultra-rare filters match zero rows.',
      ],
      edgeCases: [
        'If a filter matches literally 0 documents globally, an unbounded scan walks huge portions of the graph; always enforce `hnsw.max_scan_tuples` and consider partitioning or dedicated partial indexes for large tenants.',
      ],
      interviewReadyAnswer: 'Classic HNSW stops after `ef_search` global candidates, so selective `WHERE tenant_id = ?` filters can starve `LIMIT K`. In pgvector 0.8, enable `hnsw.iterative_scan` (with a `max_scan_tuples` cap) so traversal keeps expanding until K valid rows return, and pair `halfvec` quantization to cut RAM in half.',
      followUps: [
        {
          question: 'Compare `strict_order` vs `relaxed_order` iterative scans in pgvector.',
          answer: '`strict_order` guarantees exact descending distance order as emitted by HNSW. `relaxed_order` permits minor ordering jitter across batches in exchange for better recall and faster completion when combined with an outer sort.',
        },
        {
          question: 'When should you switch from a single shared HNSW index to partitioned tables or separate indexes?',
          answer: 'When individual tenants own millions of rows or regulatory rules demand physical storage isolation, table partitioning by `tenant_id` (or dedicated whale-tenant indexes) prevents cross-tenant traversal overhead completely.',
        },
      ],
      relatedLessonIds: ['LES-066', 'LES-124'],
      relatedQuestionIds: ['db-0006', 'ai-0002'],
      references: [],
    },
  },
];
