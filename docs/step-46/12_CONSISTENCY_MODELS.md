# Consistency Models

Consistency is taught in the consistency course module and through published lessons `LES-088`, `LES-089`, and `LES-092`.

## Covered

- Strong consistency and linearizability
- Sequential consistency
- Causal consistency
- Read-your-writes and monotonic reads
- Eventual consistency
- Quorum reads and writes
- CAP without the pick-two slogan
- PACELC
- Network partitions and imperfect failure detection
- Two-phase commit blocking
- Three-phase commit assumptions
- Raft as a replicated log for agreeing on committed entries

## Connection to laboratories

Stale replica reads and failover loss are shown in the replication laboratory. Quorum teaching remains in the existing distributed-systems lessons and labs. Step 46 did not add a second consensus simulator.

## Limits

There is no interactive CAP or Raft laboratory on the database route. The module states assumptions and points to the published lessons.
