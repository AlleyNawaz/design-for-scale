# 01. Database Engineering Programme Overview

Project: Design for Scale
Phase: Step 07 (Complete Database Engineering, SQL, Database Internals, NoSQL and Distributed Databases)

## 1. Existing Assets Verified Before Step 07
- **Completed relational SQL course:** `CRS-13` (`LES-055..058`, 4/4 published, all 4 SQL examples verified on `sqlite3 3.54.0` during Step 05).
- **Existing interactive labs reused:** `btree-acid` (`src/components/labs/btree-acid-lab.tsx`), `consistent-hashing`, `quorum-cap`, `message-queue`.
- **Existing QBank shard:** `src/data/qbank/shards/dbms-sql.ts` (5 published 15-section answers) + `distributed-systems.ts` (4 published answers).
- **Local runtimes verified in sandbox:** `sqlite3 3.54.0` and `node v26.15.1`. Server binaries `psql`, `mysql`, `redis-cli`, and `mongosh` are NOT installed locally; PostgreSQL/MySQL/Redis/Cassandra-specific examples will be marked `executionVerified: false` honestly.

## 2. Canonical Step 03 Course Mapping (Zero Duplicate IDs)
Per `ADR-017` (extending `ADR-015` and `ADR-016`), Step 07 maps all 13 requested database engineering tracks cleanly onto canonical Step 03 courses without adding duplicate course IDs:

| Canonical Course | Lessons | Step 07 Coverage |
| --- | --- | --- |
| `CRS-13` Relational Modeling & SQL (Step 05) | `LES-055..058` | Keys, normalization, JOINs, NULL 3VL, CTEs, window functions |
| `CRS-14` Database Internals, Indexing, Txns & Scaling | `LES-059..064` | PostgreSQL & MySQL internals, buffer pools, query planner, B+/LSM/WAL, MVCC/ACID/recovery, pooling, sharding, backup/PITR, security |
| `CRS-15` Non-Relational & Specialized Storage | `LES-065..066` | Redis, MongoDB, Cassandra, DynamoDB, Neo4j, time-series, ClickHouse/OpenSearch/ES, Vector DBs (HNSW/IVF/pgvector), NewSQL |
| `CRS-21` Distributed Replication & Consistency | `LES-087..090` | Partial failures, leader-follower/multi-leader/leaderless, quorums, CAP/PACELC, consistent hashing & vnodes |
| `CRS-22` Consensus, Distributed Txns & Fault Tolerance | `LES-091..095` | Clocks/HLC, Raft/Paxos, locks/leases/fencing, 2PC/Sagas/Outbox/CDC, backpressure/circuit breakers |

## 3. Step 07 Deliverables
- **17 new 16-section lessons** (`75 -> 92 / 160` published; `68` honestly `not_started`; `18 -> 22 / 39` completed courses).
- **6 runnable DB reference projects** under `examples/db-projects/` verified with `sqlite3 3.54.0` and `node --test`.
- **2 new interactive browser labs** (`sql-mvcc-lab`, `storage-sharding-lab`) expanding `LAB_CATALOG` from **14 -> 16**.
- **22 documentation reports** under `docs/content/databases/`.
