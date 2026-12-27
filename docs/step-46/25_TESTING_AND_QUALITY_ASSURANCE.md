# Testing and Quality Assurance

Results from the local Step 46 run on 2026-12-27:

- `npm run validate:databaseengineering`: 2 files, 13 tests, passed
- `npm run validate:qbank`: 322 items, 0 errors, 0 warnings, 20 `dbms-sql` items
- `npm run validate:cases`: passed
- `npm run validate:studio`: passed, 105 smoke tests
- `npm run validate:lessons`: 135/160, 0 errors, 46 warnings
- `npm run validate:assessment`: 0 errors
- `npm run validate:practices`: passed
- `npm run validate:collaboration`: passed
- `npm run validate:knowledge`: passed
- `npm run validate:platform`: passed
- `npm run validate:workbench`: 21/21
- `npm run validate:sreops`: 6/6
- `npm run validate:dataplatform`: 15/15
- `npm run validate:aiengineering`: 9/9
- `npm run validate:cloudnative`: 10/10
- `npm run validate:securityengineering`: 7/7
- `npm run validate:networking`: 14/14
- `npm run validate:operatingsystems`: 11/11
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test:examples`: 223/223
- `npm test` alone: 83/83 files, 421/421 tests
- `npm run build`: passed. `index` 884.02 kB, gzip 253.02 kB. `database-engineering-view` 88.24 kB, gzip 28.24 kB
- `npm run smoke:dist`: 146 assets, 0 errors

## What the database tests cover

B+ tree insert, split, search, delete, and invariants. Slotted page layout and WAL crash recovery. Labeled plan estimates and fixture actual rows. Dirty reads, repeatable-read snapshots, write conflicts, and serializable write skew. Pool timeout and database limit cap. Replica stale reads, sync apply, and failover loss. Hash distribution, hot shards, and rebalance movement. Diagnosis grading. SQL lab expected rows against the evaluator and sqlite3.

## Failures fixed before the passing full suite

- Serializable write-skew detection was corrected to use latest committed values plus the transaction own writes
- The pagination SQL lab was rewritten to `LIMIT` because the evaluator rejects `OFFSET`
- QBank explanations for `db-0017` through `db-0020` were lengthened to meet depth minima
- The new short-code Studio title was changed so search for `URL shortener` still opens one project
