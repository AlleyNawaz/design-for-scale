# Query Planning and Execution

Query planning is taught in the plans module and a labeled simulator. The app does not run EXPLAIN.

## Concepts taught

The module covers parsing, rewriting, logical versus physical plans, cost-based and rule-based choices, statistics, cardinality, join order, nested loop, hash join, merge join, predicate and projection pushdown, scans, sorts, aggregates, parallel plans, plan caches, and parameter-sensitive plans.

## Simulator

`planOrderLookup` uses the six-row order fixture. Estimated rows are `rows / distinct customers`, formatted to two decimals. Fixture actual rows are counted from that fixture.

Controls:

- No index: sequential scan
- Index on `customer_id`: index scan or index-only scan when the covering toggle is on

The plan label says estimated rows and costs are teaching estimates, and fixture actual rows are fixture counts, not production measurements.

For customer 1, the tested fixture actual row count is 3. Without an index the scan operator is `Seq Scan`. With a covering index the operator is `Index Only Scan`.

## Limits

The simulator does not parse arbitrary SQL, choose join order, or show a real EXPLAIN ANALYZE. Join strategies are explained in the module, not executed by this plan model.
