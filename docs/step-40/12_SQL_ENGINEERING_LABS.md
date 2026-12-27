# 12 SQL Engineering Labs

Date: 2026-12-27

## Labs

Eleven SQL labs are in the data platform:

1. Daily active users
2. Monthly revenue
3. Customer retention
4. Running totals
5. Sessionization
6. Duplicate event removal
7. Funnel analysis
8. Cohort analysis
9. Rolling averages
10. Product ranking
11. Recursive date spine

Each lab has a problem, schema note, sample records, expected rows, a reference solution, an explanation, common mistakes, and an extra challenge.

## Evaluation

The browser uses an educational SQL evaluator. It is labeled as not PostgreSQL and not a full SQLite engine.

Supported subset: `SELECT`, non-recursive `WITH`, `JOIN` and `LEFT JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`, `DISTINCT`, aggregates, `CASE`, `SUBSTR`, `ROUND`, and windows `ROW_NUMBER`, `RANK`, `LAG`, `SUM`, and `AVG` with the documented rolling frame.

Unsupported: writes, DDL, recursive CTEs, indexes, `EXPLAIN`, and general query-plan execution.

Every reference solution and expected row set was checked with local `sqlite3` 3.54.0 in `src/domain/__tests__/data-platform.test.ts`. The recursive lab is `sqliteOnly`. Learners run that reference SQL with local `sqlite3` if they want to execute it.

Query plans, indexes, and partition pruning are taught as design choices. The evaluator does not execute them.
