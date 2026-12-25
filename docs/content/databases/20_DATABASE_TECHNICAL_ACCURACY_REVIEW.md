# 20. Database Technical Accuracy Review

Verified accuracy guardrails applied across all Step 07 lessons:
- PostgreSQL (16/17 defaults) vs MySQL InnoDB (8.0/8.4 defaults) storage/MVCC/locking explicitly differentiated.
- Version-specific features noted (`INCLUDE` PG 11+, `EXPLAIN ANALYZE` MySQL 8.0.18+, PgBouncer v1.21+ prepared statements).
- NoSQL never blanket-labeled "eventually consistent"; search (ES/OpenSearch) and columnar OLAP (ClickHouse) explicitly separated from ACID OLTP systems.
- Replication explicitly warned NOT to replace tested backups + PITR.
- CAP stated precisely around network partitions + paired with PACELC.
- Zero invented benchmarks; real `EXPLAIN QUERY PLAN` and SHA-256 hash/ring outputs measured live.
