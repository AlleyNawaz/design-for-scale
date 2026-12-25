import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const SQL_FOUNDATIONS_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-055', domainId: 'DOM-09', courseId: 'CRS-13', moduleId: 'MOD-13-01',
    lessonType: 'database', difficulty: 'Beginner', estimatedMinutes: 50, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-020'], relatedLessonIds: ['LES-056', 'LES-057'],
    prevLessonId: 'LES-054', nextLessonId: 'LES-056',
    tags: ['sql', 'relational', 'primary-key', 'foreign-key', 'constraints', 'schema'],
    title: 'Relational Model, Keys, Foreign Keys and Integrity Constraints',
    summary: 'Model business domains cleanly into tables with surrogate/natural keys, foreign keys, UNIQUE, CHECK, and NOT NULL constraints enforced straight inside the database.',
    outcomePreview: 'You will prevent orphan rows, negative prices, and duplicate signups even when multiple app servers write concurrently.',
    whyItMatters: 'Application-level checks alone fail under race conditions (two servers both check "email unused" and insert duplicates!). Database constraints enforce invariants atomically at the single source of truth.',
    learningObjectives: [
      'Choose BIGINT/UUIDv7 surrogate primary keys vs natural keys honestly.',
      'Enforce invariants directly via NOT NULL, UNIQUE, CHECK, and FOREIGN KEY constraints.',
      'Spot silent data-loss risks from careless ON DELETE CASCADE rules.',
    ],
    prerequisiteReview: [{ concept: 'Sets & Relations', recap: 'Relational tables model structured rows obeying unique key constraints.', lessonId: 'LES-020' }],
    coreExplanation: {
      intuition: 'Database constraints are like guardrails bolted right onto the highway edge. Even if one driver (a buggy app server or ad-hoc script) drifts, the guardrail blocks corrupt data from entering the database.',
      definition: 'A relational schema defines tables (relations), typed columns, Primary Keys (unique row identity), Foreign Keys (referential links across tables), and integrity constraints checked atomically inside every write transaction.',
      keyTerms: [
        { term: 'Primary Key (PK)', meaning: 'Unique, non-null identifier for every row (immutable surrogate ID recommended).' },
        { term: 'Foreign Key (FK)', meaning: 'Guarantees a child column points to an existing parent row (blocks orphan records).' },
        { term: 'CHECK Constraint', meaning: 'Row-level boolean predicate enforced on insert/update (e.g., price_cents >= 0).' },
      ],
      mechanics: [
        'Use immutable surrogate keys (BIGINT identity or time-ordered UUIDv7) instead of mutable user emails as primary keys.',
        'Model many-to-many relationships (e.g., users <-> roles) using a junction table with composite PK `(user_id, role_id)`.',
        'Prefer RESTRICT/NO ACTION on financial/audit tables instead of ON DELETE CASCADE so deleting a user never silently erases paid invoices.',
      ],
      internalSteps: [
        'Identify core nouns (tables) and relationships (1:1, 1:N, M:N).',
        'Assign PKs, FKs, NOT NULL defaults, and CHECK invariants.',
        'Add UNIQUE indexes on business keys (email, idempotency_key).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les055-er', kind: 'architecture', title: 'Sample e-commerce relational schema',
        caption: 'Orders link to Users (N:1); OrderItems acts as a junction table linking Orders and Products.',
        explanation: 'Enforcing foreign keys stops OrderItems from referencing deleted/nonexistent orders or products.',
        items: [
          { label: 'users (PK: id)', detail: 'email UNIQUE NOT NULL', tone: 'default' },
          { label: 'orders (PK: id)', detail: 'FK user_id, total_cents >= 0', tone: 'accent' },
          { label: 'order_items', detail: 'PK(order_id, product_id), qty > 0', tone: 'ok' },
          { label: 'products (PK: id)', detail: 'price_cents >= 0', tone: 'default' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Why UNIQUE beats app-level "SELECT then INSERT" for email signup',
        scenario: 'Two identical signup requests hit two API pods 1 ms apart.',
        steps: [
          'Without UNIQUE constraint: both pods run `SELECT email` -> neither finds it -> both run `INSERT` -> duplicate accounts created!',
          'With `UNIQUE(email)` inside the DB: exactly ONE insert succeeds; the second fails cleanly with unique-violation error mapped to HTTP 409.',
        ],
        conclusion: 'Never trust check-then-insert across concurrent workers; enforce UNIQUE inside the database.',
      },
    ],
    codeExamples: [
      {
        title: 'Runnable SQLite schema enforcing PK, FK, UNIQUE, and CHECK',
        language: 'sql', runtimeVersion: 'SQLite 3.54.0 (ANSI-compatible)', dependencies: 'sqlite3 CLI',
        runCommand: 'sqlite3 :memory: < schema.sql',
        code: `PRAGMA foreign_keys = ON;
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0)
);
INSERT INTO users VALUES (1, 'ada@example.com');
INSERT INTO orders VALUES (10, 1, 1999);
SELECT u.email, o.total_cents FROM users u JOIN orders o ON o.user_id = u.id;`,
        explanation: ['PRAGMA foreign_keys = ON activates FK enforcement in SQLite (PostgreSQL enforces FKs on by default).', 'CHECK(total_cents >= 0) blocks negative order totals at the storage layer.'],
        expectedOutput: `ada@example.com|1999`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Strong schemas stop entire classes of subtle production data corruption.',
      realSystems: [
        { system: 'Billing & Ledgers', howUsed: 'Enforce CHECK (amount_cents > 0), UNIQUE (idempotency_key), and ON DELETE RESTRICT everywhere.' },
        { system: 'Multi-Tenant SaaS', howUsed: 'Include tenant_id inside composite PKs/UNIQUEs so tenant A never collides with tenant B.' },
      ],
    },
    tradeoffs: {
      benefits: ['Atomic race-safe invariants, clean self-documenting data model, prevents silent corruption from any client.'],
      costsAndLimits: ['Constraints add tiny index/check overhead on writes and require planned migrations when rules evolve.'],
      whenToUse: ['Default to strict constraints for all core relational business data.'],
      whenNotToUse: ['Do not put volatile free-form analytics tags inside rigid FK lookup tables unless controlled.'],
      alternatives: [
        { option: 'BIGINT / UUIDv7 PK', strengths: 'Fast sequential B+Tree inserts', weaknesses: 'BIGINT leaks rough row count', bestFor: 'Default relational PK' },
        { option: 'Random UUIDv4 PK', strengths: 'Zero coordination / non-guessable', weaknesses: 'Random B+Tree page splits', bestFor: 'Public URL IDs / distributed writes' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using ON DELETE CASCADE on orders/invoices.', whyItHappens: 'Convenient cleanup when testing users locally.', howToAvoid: 'Use ON DELETE RESTRICT and soft-anonymize PII instead of destroying accounting history.' },
      { mistake: 'Using mutable user email as the PRIMARY KEY.', whyItHappens: 'Looks unique initially.', howToAvoid: 'Users change emails; keep email as UNIQUE and use an immutable surrogate id.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why should duplicate-email prevention rely on a UNIQUE DB constraint instead of SELECT-then-INSERT in app code?', options: ['SELECT is slower', 'Two concurrent requests can both pass SELECT before either commits INSERT', 'UNIQUE encrypts emails', 'JSON forbids SELECT'], correctIndex: 1, explanation: 'App-level check-then-insert suffers a race condition across concurrent pods; DB UNIQUE checks atomically.' },
      { id: 'q2', question: 'How do you cleanly model a many-to-many relationship (users <-> roles)?', options: ['Comma-separated string column', 'A junction table with FKs to both tables and composite PK (user_id, role_id)', 'Duplicate users rows', 'Global array'], correctIndex: 1, explanation: 'A junction table enforces referential integrity and allows clean indexed joins in both directions.' },
    ],
    exercises: [
      {
        id: 'ex-les055-1', title: 'Add missing constraints to a booking table',
        prompt: 'A table `bookings(id, user_id, seat_no, event_id, price_cents)` allowed negative prices and double-booked seats. Write the exact constraints fixing both.',
        requirements: ['Prevent negative price.', 'Prevent two bookings claiming the same (event_id, seat_no).'],
        hints: ['CHECK and composite UNIQUE.'],
        evaluationCriteria: ['Both constraints syntactically valid and race-safe.'],
        solution: 'Add `CHECK (price_cents >= 0)` and `UNIQUE (event_id, seat_no)` (plus foreign keys to users and events).',
      },
    ],
    interviewConnection: {
      summary: 'Frequently opens backend, database, and system-design schema rounds.',
      qbankSubjects: ['dbms-sql', 'high-level-design'],
      commonPrompts: ['UUIDv4 vs UUIDv7 vs auto-increment BIGINT primary keys?', 'How do you guarantee no duplicate seat bookings under concurrency?'],
      followUps: ['Why does ON DELETE CASCADE scare finance/audit engineers?'],
    },
    furtherLearning: [{ title: 'Normalization (1NF, 2NF, 3NF, BCNF) vs Controlled Denormalization', reason: 'Remove update anomalies cleanly before optimizing reads.', lessonId: 'LES-056' }],
    references: [
      { title: 'PostgreSQL Docs: Constraints', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html', kind: 'doc', note: 'Official guide to CHECK, NOT NULL, UNIQUE, PK, and FK constraints.' },
      { title: 'SQLite Foreign Key Support', url: 'https://www.sqlite.org/foreignkeys.html', kind: 'doc', note: 'Documents PRAGMA foreign_keys behavior.' },
    ],
  },
  {
    id: 'LES-056', domainId: 'DOM-09', courseId: 'CRS-13', moduleId: 'MOD-13-01',
    lessonType: 'database', difficulty: 'Intermediate', estimatedMinutes: 55, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-055'], relatedLessonIds: ['LES-057', 'LES-065'],
    prevLessonId: 'LES-055', nextLessonId: 'LES-057',
    tags: ['normalization', '1nf', '2nf', '3nf', 'bcnf', 'denormalization'],
    title: 'Normalization (1NF, 2NF, 3NF, BCNF) vs Controlled Denormalization',
    summary: 'Eliminate update, insertion, and deletion anomalies using 1NF to BCNF, and know exactly when intentional denormalization (like cached order totals) pays off.',
    outcomePreview: 'You will refactor messy flat tables to 3NF cleanly and justify selective read-heavy denormalization with sync guarantees.',
    whyItMatters: 'Duplicating mutable data across rows (e.g., copying customer address onto every profile row) guarantees drift when updates miss one copy. Conversely, blindly joining 10 tables for a hot feed can blow up read latency.',
    learningObjectives: [
      'Spot insertion, update, and deletion anomalies inside unnormalized flat tables.',
      'Apply 1NF (atomic cells), 2NF (no partial dependency), and 3NF (no transitive dependency).',
      'Decide when controlled denormalization beats pure 3NF (e.g., historical snapshots vs live counts).',
    ],
    prerequisiteReview: [{ concept: 'Primary & Foreign Keys', recap: 'Splitting tables preserves relationships cleanly via FK joins.', lessonId: 'LES-055' }],
    coreExplanation: {
      intuition: 'Classic 3NF motto: "Every non-key column depends on the key, the whole key, and nothing but the key." Store each mutable fact in exactly ONE place.',
      definition: 'Normalization removes redundant data dependencies across progressive rules (1NF atomic values, 2NF full composite-key dependency, 3NF/BCNF removing non-key transitive dependencies). Denormalization deliberately duplicates selected values to speed hot reads while accepting explicit sync rules.',
      keyTerms: [
        { term: 'Update Anomaly', meaning: 'Updating one copy of duplicated info (e.g., instructor phone) leaves stale values in other rows.' },
        { term: '3NF', meaning: 'Every non-key attribute depends directly on the primary key (not another non-key attribute).' },
        { term: 'Snapshot Column', meaning: 'Intentional historical copy (e.g., unit_price_at_purchase) that MUST NOT change when catalog price updates later.' },
      ],
      mechanics: [
        '1NF forbids comma-separated lists like `tags = "sql,os,web"` inside one column.',
        'Important distinction: copying `product.price` into `order_items.unit_price_cents` is NOT bad denormalization: it records an immutable historical fact!',
        'Denormalizing `users.post_count` avoids expensive `COUNT(*)` scans, maintained transactionally or via triggers/async jobs.',
      ],
      internalSteps: [
        'List repeating comma lists -> move to child table (1NF).',
        'Check composite PK tables -> move columns depending on only half the key out (2NF).',
        'Check non-key -> non-key chains (e.g., zip -> city) -> extract lookup table (3NF).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les056-nf', kind: 'comparison', title: 'Normal forms at a glance',
        caption: 'Most production transactional schemas target 3NF by default, then selectively denormalize measured hotspots.',
        explanation: 'Every step eliminates redundancy at the cost of extra joins on read.',
        table: {
          headers: ['Form', 'Rule Broken', 'Fix'],
          rows: [
            ['1NF', 'Comma list / nested array in cell', 'One atomic value per cell / child table'],
            ['2NF', 'Column depends on part of composite PK', 'Split out parent table'],
            ['3NF / BCNF', 'Non-key determines another non-key', 'Extract referenced entity table'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Fixing an update anomaly on `enrollments(student_id, course_id, course_title)`',
        scenario: '500 students enroll in `CS-101`. Course title repeats 500 times.',
        steps: [
          'Update anomaly: renaming CS-101 updates 499 rows if interrupted -> conflicting titles.',
          '2NF violation: `course_title` depends ONLY on `course_id`, not the full `(student_id, course_id)` composite key.',
          'Split into `courses(course_id PK, title)` and `enrollments(student_id, course_id PK)`. Now renaming touches 1 row!',
        ],
        conclusion: 'Normalizing eliminates partial-update bugs and cuts duplicate storage.',
      },
    ],
    codeExamples: [
      {
        title: '3NF join query computing order totals accurately in SQLite',
        language: 'sql', runtimeVersion: 'SQLite 3.54.0', dependencies: 'sqlite3 CLI',
        runCommand: 'sqlite3 :memory: < norm.sql',
        code: `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, catalog_price INTEGER);
CREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER, paid_unit_price INTEGER);
INSERT INTO products VALUES (1, 'Book', 2500);
INSERT INTO order_items VALUES (100, 1, 2, 2000); -- bought earlier at 2000!
SELECT o.order_id, p.name, p.catalog_price, o.paid_unit_price, o.qty * o.paid_unit_price AS line_total
FROM order_items o JOIN products p ON p.id = o.product_id;`,
        explanation: ['Catalog price rose to 2500 later, while historical paid_unit_price stays frozen at 2000.', 'Joining cleanly keeps live product name in one place without losing invoice accuracy.'],
        expectedOutput: `100|Book|2500|2000|4000`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Balance 3NF correctness against real measured read latency.',
      realSystems: [
        { system: 'OLTP Transactional Apps', howUsed: 'Start in 3NF for clean updates; snapshot immutable purchase prices and denormalize only measured slow counters.' },
        { system: 'OLAP Data Warehouses', howUsed: 'Deliberately denormalize into Star Schemas to eliminate expensive joins across billions of analytical rows.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero duplicate drift, smaller write updates, crystal-clear entity ownership.'],
      costsAndLimits: ['More JOINs on complex read views; heavy aggregates (`COUNT(*)`) can slow without summary columns.'],
      whenToUse: ['Normalize by default for mutable OLTP entities.'],
      whenNotToUse: ['Do not avoid storing historical snapshots (`paid_price`) or force 12-way joins on read-heavy analytical marts.'],
      alternatives: [
        { option: '3NF Normalized', strengths: 'Single source of truth, clean writes', weaknesses: 'More JOINs on read', bestFor: 'OLTP core tables' },
        { option: 'Materialized view / Denormalized', strengths: 'Ultra-fast reads', weaknesses: 'Stale/sync complexity', bestFor: 'Feeds, counts, analytics' },
      ],
    },
    commonMistakes: [
      { mistake: 'Denormalizing prematurely before measuring a single slow query.', whyItHappens: 'Fear of SQL JOINs on small tables.', howToAvoid: 'Normalize first, index properly, measure EXPLAIN, denormalize only proven bottlenecks.' },
      { mistake: 'Overwriting historical invoice prices by joining to live `products.price`.', whyItHappens: 'Confusing immutable snapshots with bad duplication.', howToAvoid: 'Always copy immutable point-in-time prices onto order line items.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why should `order_items` store `unit_price_at_purchase` even though `products` already has a `price` column?', options: ['SQL forbids joins', 'Catalog prices change over time; past invoices must preserve the exact price actually charged', 'Saves disk', 'Improves 1NF'], correctIndex: 1, explanation: 'Point-in-time snapshots record historical facts rather than mutable references.' },
      { id: 'q2', question: 'Which normal form forbids storing comma-separated lists like "js,sql,os" inside a single column?', options: ['1NF', '3NF', 'BCNF', '4NF'], correctIndex: 0, explanation: 'First Normal Form requires atomic single values per cell.' },
    ],
    exercises: [
      {
        id: 'ex-les056-1', title: 'Normalize a flat table to 3NF',
        prompt: 'Split `tickets(ticket_id, agent_name, agent_dept, dept_manager, tags_csv)` into clean 3NF tables.',
        requirements: ['Fix 1NF comma list.', 'Fix 3NF transitive dependency (agent -> dept -> manager).'],
        hints: ['4 tables + junction table for tags.'],
        evaluationCriteria: ['Eliminates update anomalies cleanly.'],
        solution: 'departments(dept_id PK, manager)\nagents(agent_id PK, name, dept_id FK)\ntickets(ticket_id PK, agent_id FK)\ntags(tag_id PK, label)\nticket_tags(ticket_id FK, tag_id FK, PK(ticket_id, tag_id)).',
      },
    ],
    interviewConnection: {
      summary: 'Directly tests practical database design maturity during backend and HLD schema rounds.',
      qbankSubjects: ['dbms-sql'],
      commonPrompts: ['Explain 1NF, 2NF, and 3NF with examples.', 'When is denormalization actually justified?'],
      followUps: ['How do you keep a denormalized `like_count` column accurate under high writes?'],
    },
    furtherLearning: [{ title: 'SQL Joins, NULL Three-Valued Logic, Grouping and Subqueries', reason: 'Query normalized tables fluently without NULL bugs.', lessonId: 'LES-057' }],
    references: [
      { title: 'Wikipedia: Database normalization', url: 'https://en.wikipedia.org/wiki/Database_normalization', kind: 'guide', note: 'Formal definitions of 1NF through BCNF with anomalies.' },
      { title: 'PostgreSQL Docs: Materialized Views', url: 'https://www.postgresql.org/docs/current/rules-materializedviews.html', kind: 'doc', note: 'Built-in tool for safe controlled denormalization.' },
    ],
  },
  {
    id: 'LES-057', domainId: 'DOM-09', courseId: 'CRS-13', moduleId: 'MOD-13-02',
    lessonType: 'database', difficulty: 'Beginner', estimatedMinutes: 60, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-055'], relatedLessonIds: ['LES-058', 'LES-059'],
    prevLessonId: 'LES-056', nextLessonId: 'LES-058',
    tags: ['sql', 'joins', 'null', 'group-by', 'having', 'exists', 'subquery'],
    title: 'SQL Joins, NULL Three-Valued Logic, Grouping and Subqueries',
    summary: 'Predict exact row counts for INNER/LEFT/CROSS joins, filter aggregates with HAVING vs WHERE, and dodge the infamous `NOT IN (NULL)` silent-empty-result bug.',
    outcomePreview: 'You will write accurate multi-table reporting queries using EXISTS and LEFT JOIN without accidentally losing rows.',
    whyItMatters: 'The sneakiest SQL bugs return zero rows or double-counted revenue with zero syntax errors. Mastering JOIN order, WHERE vs HAVING, and NULL three-valued logic prevents silent reporting mistakes.',
    learningObjectives: [
      'Predict row behavior of INNER JOIN, LEFT JOIN, and putting a filter in ON vs WHERE.',
      'Explain why `WHERE id NOT IN (1, 2, NULL)` always returns 0 rows.',
      'Distinguish pre-grouping WHERE filtering from post-grouping HAVING filtering.',
    ],
    prerequisiteReview: [{ concept: 'Set Operations & Keys', recap: 'Joins match keys across normalized tables.', lessonId: 'LES-055' }],
    coreExplanation: {
      intuition: 'In SQL, NULL does not mean empty or zero: it means UNKNOWN. Asking `5 != UNKNOWN` yields UNKNOWN (not true!), so a single NULL hiding inside a `NOT IN` list poisons the entire query into returning zero rows.',
      definition: 'INNER JOIN keeps only matching pairs. LEFT JOIN keeps every left row (filling unmatched right columns with NULL). SQL filters WHERE BEFORE GROUP BY and HAVING AFTER aggregation. Prefer `NOT EXISTS` over `NOT IN` whenever NULLs are possible.',
      keyTerms: [
        { term: 'Three-Valued Logic', meaning: 'SQL predicates evaluate to TRUE, FALSE, or UNKNOWN (NULL). Only TRUE rows pass WHERE.' },
        { term: 'WHERE vs HAVING', meaning: 'WHERE filters individual rows before grouping; HAVING filters grouped aggregate buckets.' },
        { term: 'NOT EXISTS', meaning: 'Anti-join idiom immune to NULL poisoning.' },
      ],
      mechanics: [
        'Putting a right-table filter inside `WHERE right.status = "paid"` after a `LEFT JOIN` silently converts it back into an `INNER JOIN` because unmatched NULL rows fail the WHERE test!',
        'Put optional right-table filters inside the `ON` clause when you want to keep unmatched left rows.',
      ],
      internalSteps: [
        'Logical SQL execution order: FROM / JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.',
        'Use `COUNT(*)` for total rows vs `COUNT(col)` to skip NULLs in that column.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les057-null', kind: 'comparison', title: 'Three-valued SQL NULL traps vs safe rewrites',
        caption: 'Know these exact patterns before writing anti-joins or optional joins.',
        explanation: 'Every senior engineer checks `NOT IN` and `LEFT JOIN ... WHERE` automatically during code review.',
        table: {
          headers: ['Buggy Pattern', 'Why It Breaks', 'Safe Fix'],
          rows: [
            ['x NOT IN (subquery w/ NULL)', 'Yields 0 rows (UNKNOWN)', 'NOT EXISTS (SELECT 1 ...)'],
            ['x = NULL', 'Always UNKNOWN', 'x IS NULL'],
            ['LEFT JOIN r ... WHERE r.flag=1', 'Drops unmatched NULL rows', 'Move r.flag=1 into ON clause'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why `NOT IN` returned zero customers unexpectedly',
        scenario: 'Finding users who never placed an order when one legacy order row had `user_id = NULL`.',
        steps: [
          '`WHERE u.id NOT IN (SELECT user_id FROM orders)` expands to `u.id != 1 AND u.id != NULL`.',
          'For every user, `u.id != NULL` evaluates to UNKNOWN -> entire AND becomes UNKNOWN -> 0 rows returned!',
          'Rewriting with `NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id)` returns the exact missing users.',
        ],
        conclusion: 'Always prefer `NOT EXISTS` (or `LEFT JOIN ... WHERE right.id IS NULL`) over `NOT IN`.',
      },
    ],
    codeExamples: [
      {
        title: 'Demonstrating NOT IN NULL poison vs NOT EXISTS fix in SQLite',
        language: 'sql', runtimeVersion: 'SQLite 3.54.0', dependencies: 'sqlite3 CLI',
        runCommand: 'sqlite3 :memory: < null_trap.sql',
        code: `CREATE TABLE users (id INTEGER, name TEXT);
CREATE TABLE orders (user_id INTEGER);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Linus');
INSERT INTO orders VALUES (1), (NULL);

SELECT 'NOT_IN_COUNT', COUNT(*) FROM users WHERE id NOT IN (SELECT user_id FROM orders);
SELECT 'NOT_EXISTS', name FROM users u WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);`,
        explanation: ['NOT IN returns 0 even though Linus (id=2) has zero orders!', 'NOT EXISTS handles the NULL row cleanly and returns Linus.'],
        expectedOutput: `NOT_IN_COUNT|0
NOT_EXISTS|Linus`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Accurate multi-table SQL powers dashboards, audits, and backend endpoints.',
      realSystems: [
        { system: 'Analytics & Billing Reports', howUsed: 'Pair LEFT JOIN + ON filters + COALESCE(SUM(...), 0) so inactive users still appear cleanly with 0.' },
        { system: 'Data Integrity Sweeps', howUsed: 'Use NOT EXISTS anti-joins to locate orphan or unverified records safely.' },
      ],
    },
    tradeoffs: {
      benefits: ['Single declarative SQL statement replaces fragile nested JS/Python loops and avoids N+1 round trips.'],
      costsAndLimits: ['Careless joins across two 1:N child tables multiply rows (fanout bug inflating SUM totals!).'],
      whenToUse: ['Set-based filtering, aggregation, and anti-joins straight inside the database.'],
      whenNotToUse: ['Do not join two unrelated 1:N tables before summing without pre-aggregating each side first.'],
      alternatives: [
        { option: 'NOT EXISTS', strengths: 'NULL-safe, fast semi-join', weaknesses: 'Slightly verbose', bestFor: 'Anti-joins everywhere' },
        { option: 'NOT IN', strengths: 'Short syntax', weaknesses: 'Silent 0-row bug on NULL', bestFor: 'Only non-null literal lists' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using `col = NULL` or `col != NULL`.', whyItHappens: 'Forgetting NULL is UNKNOWN.', howToAvoid: 'Always use `IS NULL` / `IS NOT NULL`.' },
      { mistake: 'Putting right-table filter in `WHERE` after a `LEFT JOIN`.', whyItHappens: 'Expecting NULL rows to survive.', howToAvoid: 'Move right-table conditions into the `ON` clause.' },
    ],
    quiz: [
      { id: 'q1', question: 'What is the logical execution order of WHERE, GROUP BY, and HAVING?', options: ['HAVING -> WHERE -> GROUP BY', 'WHERE -> GROUP BY -> HAVING', 'GROUP BY -> WHERE -> HAVING', 'SELECT -> WHERE -> GROUP BY'], correctIndex: 1, explanation: 'WHERE removes raw rows before grouping; HAVING removes grouped buckets after aggregation.' },
      { id: 'q2', question: 'Why does `WHERE id NOT IN (1, 2, NULL)` return zero rows?', options: ['SQL syntax error', 'Comparison against NULL yields UNKNOWN, turning the whole predicate UNKNOWN', 'Indexes break', 'Returns only id 1'], correctIndex: 1, explanation: 'Use `NOT EXISTS` whenever the subquery can produce NULL.' },
    ],
    exercises: [
      {
        id: 'ex-les057-1', title: 'Fix a broken LEFT JOIN query',
        prompt: 'Query `SELECT u.name, COUNT(o.id) FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE o.status = "paid" GROUP BY u.id` hides users with 0 paid orders. Fix it.',
        requirements: ['Keep users with 0 paid orders showing count 0.'],
        hints: ['Move `o.status = "paid"` into the ON clause.'],
        evaluationCriteria: ['Preserves unmatched users cleanly with count 0.'],
        solution: 'SELECT u.name, COUNT(o.id) FROM users u LEFT JOIN orders o ON o.user_id = u.id AND o.status = \'paid\' GROUP BY u.id, u.name;',
      },
    ],
    interviewConnection: {
      summary: 'Highest-frequency SQL screening concepts alongside window functions.',
      qbankSubjects: ['dbms-sql'],
      commonPrompts: ['Difference between WHERE and HAVING?', 'Why avoid NOT IN with nullable columns?', 'LEFT JOIN ON vs WHERE filter?'],
      followUps: ['Difference between COUNT(*) and COUNT(col)?'],
    },
    furtherLearning: [{ title: 'CTEs, Recursive Queries and Window Functions', reason: 'Complete CRS-13 with modern analytical SQL.', lessonId: 'LES-058' }],
    references: [
      { title: 'PostgreSQL Docs: Table Expressions & Joins', url: 'https://www.postgresql.org/docs/current/queries-table-expressions.html', kind: 'doc', note: 'Exact join semantics and ON vs WHERE evaluation.' },
      { title: 'SQLite NULL Handling Documentation', url: 'https://www.sqlite.org/nulls.html', kind: 'doc', note: 'Concise reference for three-valued logic.' },
    ],
  },
  {
    id: 'LES-058', domainId: 'DOM-09', courseId: 'CRS-13', moduleId: 'MOD-13-02',
    lessonType: 'database', difficulty: 'Intermediate', estimatedMinutes: 60, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-057'], relatedLessonIds: ['LES-122'],
    prevLessonId: 'LES-057', nextLessonId: 'LES-067',
    tags: ['sql', 'cte', 'recursive-cte', 'window-functions', 'row-number', 'rank'],
    title: 'CTEs, Recursive Queries and Window Functions',
    summary: 'Write crisp single-pass rankings, Top-N-per-group, running totals, and tree/org-chart traversals using CTEs and window functions.',
    outcomePreview: 'You will distinguish ROW_NUMBER, RANK, and DENSE_RANK accurately and compute rolling metrics without collapsing rows.',
    whyItMatters: 'GROUP BY collapses rows into one bucket, losing individual detail. Window functions keep every original row while seeing neighbors and group ranks in a single fast SQL pass.',
    learningObjectives: [
      'Contrast ROW_NUMBER (1,2,3,4), RANK (1,1,3,4), and DENSE_RANK (1,1,2,3) on tied values.',
      'Solve Top-N-per-group cleanly using a CTE + window function.',
      'Traverse hierarchical trees (org charts, nested comments) using recursive CTEs.',
    ],
    prerequisiteReview: [{ concept: 'Grouping & Joins', recap: 'Window functions run AFTER WHERE, GROUP BY, and HAVING.', lessonId: 'LES-057' }],
    coreExplanation: {
      intuition: 'GROUP BY merges a classroom into one average row per grade. A window function lets every student stay in their own seat while handing each student a small report showing how their score ranks inside their own grade.',
      definition: 'A CTE (`WITH name AS (...)`) names an intermediate query block for readability or recursion (`WITH RECURSIVE`). Window functions compute aggregates/ranks across a `PARTITION BY` window frame without collapsing output rows.',
      keyTerms: [
        { term: 'ROW_NUMBER / RANK / DENSE_RANK', meaning: 'Tie handling: unique sequential (1,2,3), gap after tie (1,1,3), no gap after tie (1,1,2).' },
        { term: 'LAG / LEAD', meaning: 'Peek at previous or next row value inside the ordered partition (ideal for diffs & streaks).' },
        { term: 'Recursive CTE', meaning: 'Anchor base query UNION ALL self-referencing step until no new rows appear.' },
      ],
      mechanics: [
        'Window functions CANNOT appear directly inside `WHERE` (WHERE runs before windowing!): wrap them inside a CTE first.',
        'Add a deterministic tiebreaker inside `ORDER BY` (e.g., `ORDER BY score DESC, id ASC`) so `ROW_NUMBER()` stays reproducible.',
      ],
      internalSteps: [
        'Define CTE computing `ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id ASC) AS rn`.',
        'Outer SELECT filters `WHERE rn <= 2` cleanly for Top-2 per department.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les058-ranks', kind: 'comparison', title: 'Ranking functions on tied scores [100, 90, 90, 80]',
        caption: 'Know exact tie behavior before writing Top-N queries.',
        explanation: 'Use ROW_NUMBER when you want strictly N rows; use DENSE_RANK when ties share the same tier.',
        table: {
          headers: ['Score', 'ROW_NUMBER()', 'RANK()', 'DENSE_RANK()'],
          rows: [
            ['100', '1', '1', '1'],
            ['90', '2', '2', '2'],
            ['90', '3', '2', '2'],
            ['80', '4', '4', '3'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Running revenue total using SUM() OVER',
        scenario: 'Daily sales rows need cumulative revenue without writing an app loop.',
        steps: [
          '`SUM(amount) OVER (ORDER BY day)` accumulates row by row.',
          'Pairing `PARTITION BY region` resets each region running sum independently.',
        ],
        conclusion: 'Window frames replace brittle correlated subqueries cleanly.',
      },
    ],
    codeExamples: [
      {
        title: 'CTE + RANK/DENSE_RANK/ROW_NUMBER verified in SQLite',
        language: 'sql', runtimeVersion: 'SQLite 3.54.0', dependencies: 'sqlite3 CLI',
        runCommand: 'sqlite3 :memory: < win.sql',
        code: `CREATE TABLE scores (id INTEGER, grp TEXT, pts INTEGER);
INSERT INTO scores VALUES (1,'A',100),(2,'A',90),(3,'A',90),(4,'A',80);

WITH ranked AS (
  SELECT id, pts,
    ROW_NUMBER() OVER (PARTITION BY grp ORDER BY pts DESC, id ASC) AS rn,
    RANK() OVER (PARTITION BY grp ORDER BY pts DESC) AS rnk,
    DENSE_RANK() OVER (PARTITION BY grp ORDER BY pts DESC) AS drnk
  FROM scores
)
SELECT id, pts, rn, rnk, drnk FROM ranked ORDER BY id;`,
        explanation: ['Executes in one clean sorted window pass.', 'Matches our comparison diagram identically.'],
        expectedOutput: `1|100|1|1|1
2|90|2|2|2
3|90|3|2|2
4|80|4|4|3`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Modern analytics, leaderboards, and billing pipelines rely heavily on window functions.',
      realSystems: [
        { system: 'Leaderboards & Top-K Reports', howUsed: 'Top-3 orders per customer or rank changes via LAG() run in a single SQL statement.' },
        { system: 'Org Charts & Category Trees', howUsed: 'Recursive CTEs walk nested categories safely with a max-depth guard against bad cycles.' },
      ],
    },
    tradeoffs: {
      benefits: ['Clear readable SQL, avoids slow correlated subqueries, preserves row-level detail.'],
      costsAndLimits: ['Large window partitions require sorting RAM/temp disk unless backed by a matching composite index `(partition_col, order_col)`.'],
      whenToUse: ['Rankings, running sums, moving averages, gap/streak detection, tree walks.'],
      whenNotToUse: ['Simple global sum/count with no per-row detail (plain GROUP BY is simpler).'],
      alternatives: [
        { option: 'Window function', strengths: 'Keeps rows, single scan/sort', weaknesses: 'Needs outer CTE for WHERE filter', bestFor: 'Top-N, diffs, running totals' },
        { option: 'Correlated subquery', strengths: 'Legacy SQL compat', weaknesses: 'Often O(n^2) if unoptimized', bestFor: 'Rare legacy engines' },
      ],
    },
    commonMistakes: [
      { mistake: 'Filtering `WHERE ROW_NUMBER() OVER (...) = 1` directly.', whyItHappens: 'Invalid SQL because WHERE executes before windowing.', howToAvoid: 'Wrap in a CTE or subquery and filter the alias outside.' },
      { mistake: 'Forgetting a depth cap inside recursive CTEs on user-editable parent pointers.', whyItHappens: 'A cycle creates an infinite loop.', howToAvoid: 'Add `WHERE depth < 20` (or Postgres `CYCLE` detection clause).' },
    ],
    quiz: [
      { id: 'q1', question: 'On scores [100, 90, 90, 80] ordered descending, what does DENSE_RANK() assign to 80?', options: ['1', '2', '3', '4'], correctIndex: 2, explanation: 'DENSE_RANK leaves no gaps after ties: 1, 2, 2, 3.' },
      { id: 'q2', question: 'Why must a window function filter like `rn <= 3` live outside a CTE?', options: ['CTEs sort faster', 'SQL evaluates WHERE before window functions run', 'Window funcs run in JS', 'Only joins allow WHERE'], correctIndex: 1, explanation: 'Standard SQL execution runs window functions during SELECT after WHERE.' },
    ],
    exercises: [
      {
        id: 'ex-les058-1', title: 'Top-1 latest order per user',
        prompt: 'Write a CTE query selecting strictly the single most recent order per `user_id` from `orders(id, user_id, created_at, total_cents)`.',
        requirements: ['Use deterministic tiebreaker.', 'Filter `rn = 1` cleanly outside CTE.'],
        hints: ['PARTITION BY user_id ORDER BY created_at DESC, id DESC.'],
        evaluationCriteria: ['Accurate Top-1 per user with tiebreaker.'],
        solution: 'WITH latest AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS rn\n  FROM orders\n)\nSELECT id, user_id, created_at, total_cents FROM latest WHERE rn = 1;',
      },
    ],
    interviewConnection: {
      summary: 'Favorite intermediate-to-senior SQL interview skill test across backend and data roles.',
      qbankSubjects: ['dbms-sql', 'data-engineering'],
      commonPrompts: ['Find the 2nd highest salary per department.', 'Difference between RANK and DENSE_RANK?'],
      followUps: ['How does an index on (dept_id, salary DESC) accelerate this window query?'],
    },
    furtherLearning: [{ title: 'OSI Model, TCP/IP Stack, MAC Addresses, ARP and Switching', reason: 'Begin CRS-16 Computer Networking Foundations!', lessonId: 'LES-067' }],
    references: [
      { title: 'PostgreSQL Docs: Window Functions', url: 'https://www.postgresql.org/docs/current/tutorial-window.html', kind: 'doc', note: 'Official guide with frame clause examples.' },
      { title: 'PostgreSQL Docs: WITH Queries (CTEs)', url: 'https://www.postgresql.org/docs/current/queries-with.html', kind: 'doc', note: 'Covers recursive queries and cycle detection.' },
    ],
  },
];
