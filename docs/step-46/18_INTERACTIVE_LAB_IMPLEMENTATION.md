# Interactive Lab Implementation

All new laboratories live on the database route and call deterministic engines in `src/domain/database-engineering/engines.ts`. Each laboratory shows an educational label.

## Lab A: SQL playground

Improved the existing SQL experience. The database SQL section and the freeform editor in `sql-mvcc-lab` call `evaluateEducationalSql`. Preset results in the older lab remain for compatibility. Recursive CTEs are marked sqlite-only.

## Lab B: Query plan simulator

`planOrderLookup` shows filter and scan operators, estimated rows, estimated cost, fixture actual rows, and scan choice. Values are labeled simulated.

## Lab C: B+ tree simulator

Order-4 tree with insert, split, search path, delete, rebalance, height, and reset.

## Lab D: Transaction and MVCC simulator

Documented `dfs-mvcc-v1` model with isolation choice, dirty-read demonstration, commit, rollback, and reset.

## Lab E: Replication simulator

Primary write, tick, stale replica read, sync and async modes, failover, and reset.

## Lab F: Sharding simulator

Hash and range routing, shard count, distribution, and hot-shard detection over deterministic keys.

## Lab G: Performance diagnosis

Six scenarios: selective index, low-selectivity index, N plus 1, pool exhaustion, stale replica read, and blocking migration. `gradeDiagnosis` returns correctness and an explanation.

## Shared laboratory requirements

- Learning text and controls are present
- Reset exists for SQL, the B+ tree, transactions, and replication
- Controls use labels and tabs
- Layout uses wrapping buttons and a single-column content width
- Engine tests check state transitions, not only rendering
- Journey tests run SQL, insert a B+ key, and observe a stale replica read

## Limits

Live mobile and browser QA were not run. Some requested controls are narrower than the master prompt: no schema editor, no query history, no lag slider, no custom shard-key editor, and no free-form multi-transaction grid.
