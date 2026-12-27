# Initial Repository Audit

Inspected on 2026-12-27 against the live working tree. Earlier step reports were used only as maps. Planned features were not assumed to exist.

## Product constraints

- Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA.
- There is still no hosted learner API, account login, or applied learner database.
- Learner progress stays in browser localStorage.
- Anonymous public learning must remain available.
- Mobile navigation is limited to seven slots: Home, Dashboard, Learn, Practice, Labs, Build, and Prep.
- Simulations must be labeled as educational.
- The app must not execute arbitrary learner SQL against a production database, and it must not expose credentials.
- Live browser QA tooling was not available during this audit.
- No RustDB project or related database-engine repository was found.

## What already exists

### Published database lessons

`CRS-13` Relational Modeling and SQL Mastery publishes:

- `LES-055` Relational Model, Keys, Foreign Keys and Integrity Constraints
- `LES-056` Normalization (1NF, 2NF, 3NF, BCNF) vs Controlled Denormalization
- `LES-057` SQL Joins, NULL Three-Valued Logic, Grouping and Subqueries
- `LES-058` CTEs, Recursive Queries and Window Functions

`CRS-14` Database Internals, Indexing, Transactions and Scaling publishes:

- `LES-059` How a Relational Database Executes a SQL Query and Uses Buffer Pools
- `LES-060` How B-Tree and B+Tree Indexes Reduce Disk Reads
- `LES-061` LSM Trees, SSTables, Memtables, Compaction and Write-Ahead Logging
- `LES-062` ACID Transactions, Locks, MVCC and Isolation Anomalies
- `LES-063` Connection Pooling, Read Replicas, Partitioning and Sharding
- `LES-064` Database Security, Least Privilege, Encryption and Audit Trails

`CRS-15` Non-Relational, Specialized and Modern Storage Systems publishes:

- `LES-065` Key-Value, Document and Wide-Column Stores (Redis, MongoDB, Cassandra)
- `LES-066` Graph, Time-Series, Object Storage and Distributed SQL (NewSQL)

Related published courses also touch databases:

- `CRS-21` and `CRS-22` cover replication, consistency, CAP, PACELC, quorums, and consistent hashing in `LES-087` through `LES-092`.
- Step 40 data platform covers OLTP versus OLAP, warehouses, lakes, and lakehouses.
- Step 39 SRE covers reliability operations, not a full database-operations course.

These lessons are real curriculum. They are not a substitute for interactive storage, index, plan, MVCC, pool, replication, and sharding laboratories. Several topics requested by Step 46 are only partly covered in the published lessons: slotted-page layouts, free-space maps, page replacement, schema-migration expand and contract, and a freeform SQL playground that actually evaluates learner SQL.

### Existing SQL capability

- Step 40 provides `evaluateEducationalSql` in `src/domain/data-platform/sql-engine.ts`.
- The evaluator is labeled as an educational subset. It is not PostgreSQL and not a full SQLite engine.
- Supported work includes SELECT, WITH, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT, DISTINCT, aggregates, CASE, and a few window functions.
- Limits documented in `SQL_EVALUATOR_LIMITS`: no INSERT, UPDATE, DELETE, or DDL; no recursive CTEs in the browser; no indexes, EXPLAIN, or query-plan execution.
- Eleven Step 40 SQL labs reuse the shared `SQL_FIXTURE`. Expected rows were previously checked with local sqlite3. The recursive CTE lab is sqlite-only.
- `sql-mvcc-lab` still presents three SQL presets whose results come from hardcoded JavaScript functions over three users and three orders. It does not evaluate freeform learner SQL.
- There is no second production SQL engine. A new playground must reuse the Step 40 evaluator or clearly refuse execution.

### Existing database labs

- `btree-acid` searches a fixed B+ tree leaf list and shows an isolation matrix. It does not insert, split, delete, or rebalance a live tree.
- `sql-mvcc-lab` has SQL, MVCC and VACUUM, and query-plan tabs. The MVCC tab updates one balance row with xmin and xmax. The plan tab toggles a covering-index illustration. These are teaching visuals, not a general concurrency engine or a real EXPLAIN.
- `storage-sharding-lab` models a memtable, SSTable flush, compaction, a simple leaf split, and range versus hash shard modes.
- Step 09 also has `stampede-cdn-lab` for cache eviction and stampedes. A new caching simulator is not needed.

### Question Bank, paths, cases, and Studio

- `dbms-sql` has 12 published questions, `db-0001` through `db-0012`.
- Topics already covered include joins, ACID, composite indexes, write skew, windows, search and geo and vector stores, shard keys, database selection, and inventory oversell.
- Gaps include slotted pages, buffer replacement, cardinality misestimates, connection-pool exhaustion, isolation differences across engines, migration locks, and backup versus replica distinctions beyond the existing replica questions.
- `path-database` already covers `CRS-13`, `CRS-14`, and `CRS-15`. New paths should specialize that path rather than replace it.
- Published database cases already include `ecs-postgres-standby`, `ecs-gitlab-2017-database`, and a Dynamo paper case. New documented cases must cite sources checked in this step. Otherwise they must be labeled hypothetical.
- Project Studio category `Database engineering` already exists. A beginner task-store project uses sqlite3 locally. Step 07 also shipped six tested projects in `examples/db-projects/`.
- Published Studio count after Step 45 is 90.
- Question Bank count after Step 45 is 314.

### Platform integration after Step 45

- Dedicated routes already exist for `sre`, `data`, `ai`, `cloud`, `security`, `network`, and `os`.
- Desktop navigation, search, Curriculum entry cards, and error-boundary reset follow that pattern.
- CI validators currently end at `validate:operatingsystems`.
- Knowledge Workspace notes, bookmarks, collections, and revision cards already exist. A second notes system is not needed.
- Step 38 workbench already has educational database and cache models. Those should be linked, not copied.

## What is incomplete

- The SQL lab named as a simulator still uses preset result functions instead of the labeled evaluator.
- The B+ tree lab is a fixed search picture, not an insert, split, search, and delete engine.
- There is no multi-transaction MVCC simulator with a documented concurrency model and selectable isolation.
- There is no connection-pool contention simulator.
- The replication and sharding visuals are thin compared with lag, stale reads, failover, rebalancing, and hot-shard measurement.
- Query-plan teaching does not show estimated rows, fixture actual rows, join strategy, and scan choice from a deterministic model.
- Database learning is reachable through Curriculum and Labs, but there is no dedicated database engineering route that joins lessons, labs, projects, and cases.
- Schema design exercises for banking, social, ride-sharing, inventory, and payments are not gathered in one laboratory.
- Interview coverage is real but still thin for storage internals, pooling, migrations, and diagnosis.

## What is duplicated or must not be duplicated

- Do not add a second SQL evaluator, assessment engine, learning dashboard, notes system, or simulation framework.
- Do not republish `LES-055` through `LES-066` as new canonical lessons.
- Do not create a competing caching simulator while `stampede-cdn-lab` exists.
- Do not treat the Step 40 SQL evaluator as PostgreSQL.

## What Step 46 should add

- A dedicated lazy `database` route that reuses published lessons, existing labs, the Step 40 SQL evaluator, Project Studio, cases, the Question Bank, and the Knowledge Workspace.
- Deterministic engines for slotted pages and WAL recovery, a mutable B+ tree, labeled query plans, a documented MVCC model, connection pooling, replication lag and failover, and sharding plus rebalancing.
- An improved existing SQL playground that evaluates the documented subset and refuses writes and DDL.
- Additional SQL exercises with expected rows checked by the evaluator and by local sqlite3.
- Learning paths, Question Bank items, cases, and Studio projects.
- `dfs-database-engineering-v1` progress that stays out of the Step 29 mastery dashboard.
- Honest documentation of remaining limits: no real PostgreSQL, MySQL, Redis, or distributed database execution; no live browser QA; account sync blocked.

## Audit verdict

The repository already contains a published database curriculum, thin interactive labs, a labeled SQL subset, and related distributed-systems lessons. Step 46 should deepen that foundation with correct laboratories and integration. It should not pretend that a new catalog or a real database server already exists.
