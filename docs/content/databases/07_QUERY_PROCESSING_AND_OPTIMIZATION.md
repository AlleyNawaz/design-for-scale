# 07. Query Processing and Optimization Report

- **Canonical lesson:** `LES-059` (`CRS-14`) + `examples/db-projects/02-query-optimization.sql` + `sql-mvcc-lab.tsx`.
- **Coverage:** Parsing, AST rewriting, logical vs physical plans, statistics, selectivity/cardinality, table vs index vs index-only scans, Nested Loop / Hash / Merge joins, temp-file disk spills (`work_mem`), and systematic slow-query triage using real `EXPLAIN QUERY PLAN` output on `sqlite3 3.54.0` (zero invented speedup percentages).
