# 04. MySQL Engineering Report

- **Canonical lessons:** `LES-059..063` (`CRS-14`, `db-internals.ts`).
- **Coverage:** MySQL 8.0/8.4 InnoDB architecture, 16 KB pages, unified `innodb_buffer_pool`, redo log, undo log, doublewrite buffer, clustered primary key index vs secondary PK lookup, UUIDv4 vs UUIDv7 insert fragmentation, Repeatable Read with Next-Key gap locks, `EXPLAIN ANALYZE` (8.0.18+), and honest PostgreSQL vs MySQL comparisons.
- **Honest runtime note:** `mysql` server is not installed in this sandbox; MySQL-specific syntax is clearly labeled and referenced against official MySQL 8.4 docs.
