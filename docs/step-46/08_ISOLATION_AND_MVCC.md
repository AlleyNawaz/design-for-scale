# Isolation and MVCC

## Documented model

`MVCC_MODEL_LABEL` names `dfs-mvcc-v1`:

- Read uncommitted can see dirty writes
- Read committed takes a new committed snapshot per read
- Repeatable read freezes the snapshot at begin and aborts a write if the row changed after that snapshot
- Serializable uses the same snapshot and also aborts write skew on the two-doctor fixture

The label says this is PostgreSQL-like in places and is not universal. It notes that MySQL InnoDB updates clustered rows in place and rebuilds older versions from undo logs.

## Engine behavior tested

- A dirty read of uncommitted balance 40 appears under read uncommitted and not under read committed
- A repeatable-read reader still sees 100 after another transaction commits 70
- That repeatable-read transaction then aborts on a conflicting write
- Two serializable doctor transactions: the second commit aborts if write skew would leave no doctor on call
- Vacuum reclaims dead versions according to the teaching rule

## UI

The Transactions section lets the learner choose reader isolation, open a writer, read as a new reader, commit or roll back the writer, and reset. It does not expose a free-form multi-row editor for every anomaly. Write skew is covered by the engine test and the course module, using the doctor example.

## Sources

PostgreSQL MVCC introduction and MySQL 8.4 InnoDB multi-versioning were checked on 2026-12-27 and are linked from the Sources section and the documented cases.
