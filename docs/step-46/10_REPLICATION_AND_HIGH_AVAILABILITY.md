# Replication and High Availability

## Teaching

The replication module covers primary-replica writes, sync, async, and semi-sync acknowledgement, lag, stale reads, read-your-writes, failover, fencing, split brain, and the rule that a replica is not a backup.

## Simulator

`createReplicaCluster` starts a primary and two replicas.

- Sync writes are applied to replicas immediately
- Async writes enter an inbox and apply after `lagTicks`
- Semi-sync applies immediately on `replica-a` and delays the other replica
- A replica read is stale when its latest applied value differs from the latest primary log value
- Failover promotes the replica with the longest applied log and reports primary writes that replica never applied

The UI uses async lag of 2 ticks by default. Learners can write, tick, switch sync or async mode, read replica A, fail the primary and promote, and reset.

The journey test writes on the primary and expects `Stale: yes`. The engine test shows that two ticks catch the async replica up, that sync read is not stale, and that async failover can lose an unreplicated write.

## Limits

- The UI does not expose a lag slider or a semi-sync button. Those modes exist on the engine.
- The model does not elect a Raft leader or simulate multi-region conflict resolution.
- No replication guarantee is claimed for a real database.
