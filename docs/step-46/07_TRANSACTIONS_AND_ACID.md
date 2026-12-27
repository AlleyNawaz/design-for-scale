# Transactions and ACID

Transaction teaching reuses `LES-062` and the transactions course module.

## Concepts taught

- Atomicity, consistency, isolation, and durability
- BEGIN, COMMIT, ROLLBACK, and autocommit
- Savepoints and limited nested transactions
- Long transactions
- Shared and exclusive locks, row and table locks, and lock escalation as an engine-specific behavior
- Deadlock detection, prevention by lock order, retries, and idempotency
- Bank transfer, inventory reservation, and payment examples

## Laboratory connection

The transaction section of the database route uses the documented `dfs-mvcc-v1` model. A writer can set balance 40 and stay open. A second writer is blocked while that row lock is held. Commit and rollback release the teaching lock.

## Limits

The laboratory does not simulate a general lock manager, lock escalation, or a deadlock wait graph. Those topics are explained in the module and the published lesson. Studio projects for banking and inventory reservation ask learners to implement transaction boundaries in local Node models.
