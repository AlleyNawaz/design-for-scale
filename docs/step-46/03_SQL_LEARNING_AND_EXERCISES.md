# SQL Learning and Exercises

SQL teaching reuses `LES-057`, `LES-058`, the Step 40 SQL labs, and the labeled evaluator `evaluateEducationalSql`.

## Evaluator boundary

The evaluator label says it supports the documented lab subset only. It is not PostgreSQL and not a full SQLite engine.

Documented limits:

- No INSERT, UPDATE, DELETE, or DDL
- No recursive CTEs in the browser
- No indexes, EXPLAIN, or query-plan execution
- Limited window frames

The database SQL section shows the evaluator label and those limits before the editor.

## New exercises

`DATABASE_SQL_LABS` contains eight exercises over the shared Step 40 fixture, except the recursive example:

1. Filter and sort London customers
2. Join paid orders to customers
3. Count customers by city
4. Keep cities with more than one customer
5. Left join cancelled orders without dropping customers
6. Count paid orders with a CTE
7. Return the two cheapest products with `LIMIT`
8. Recursive customer id walk, marked sqlite-only

Each exercise stores a problem, schema note, sample, solution, columns, expected rows, hints, explanation, mistakes, and a performance note.

## Validation

`database-engineering.test.ts` runs each non-recursive solution through the educational evaluator and through local sqlite3, then compares expected rows. The recursive solution is checked with sqlite3 only. The browser UI refuses to pretend that the recursive CTE ran.

The cheapest-product exercise uses `LIMIT` because the evaluator rejects `OFFSET`.

## Existing SQL lab

`sql-mvcc-lab` keeps its three preset result functions so existing lab tests still pass. It also has a freeform editor that calls `evaluateEducationalSql` over the local users and orders catalog.

## Limits

- The database SQL section shows result rows as JSON text, not a spreadsheet grid.
- Only the first hint is shown in the UI. The rest of the exercise record is used by tests and the explanation text.
- There is no schema editor and no persisted query history.
- Writes, DDL, and real EXPLAIN are outside the browser evaluator.
