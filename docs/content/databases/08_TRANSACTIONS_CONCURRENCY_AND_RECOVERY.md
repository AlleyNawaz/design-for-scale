# 08. Transactions, Concurrency and Recovery Report

- **Canonical lesson:** `LES-062` (`CRS-14`) + `sql-mvcc-lab.tsx` MVCC Visualizer + `examples/db-projects/03-mini-db-engine.mjs`.
- **Coverage:** ACID, MVCC (PG tuple versions + `VACUUM` vs InnoDB undo logs + gap locks), dirty/non-repeatable/phantom/lost-update/read-skew/write-skew anomalies, all 4 SQL isolation levels (highlighting PG vs MySQL differences), SSI (`40001`), pessimistic vs optimistic concurrency, deadlock ordering, and ARIES redo/undo recovery.
