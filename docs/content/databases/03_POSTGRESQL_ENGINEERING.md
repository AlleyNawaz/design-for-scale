# 03. PostgreSQL Engineering Report

- **Canonical lessons:** `LES-059..064` (`CRS-14`, `db-internals.ts`).
- **Coverage:** PostgreSQL 16/17 process-per-connection model, `shared_buffers`, `work_mem`, 8 KB heap pages, CTID pointers, `xmin`/`xmax` MVCC, `VACUUM`/autovacuum/XID wraparound, WAL & `full_page_writes`, checkpoints, B-tree/Hash/GIN/GiST/BRIN/partial/expression/covering indexes (`INCLUDE`), `EXPLAIN (ANALYZE, BUFFERS)`, declarative partitioning, streaming replication, PgBouncer pooling, PITR, RLS, and role separation.
- **Honest runtime note:** `psql` is not installed in this sandbox; PostgreSQL-specific examples are documented against PostgreSQL 17 official docs rather than falsely marked executed.
