# 21. Technical Accuracy Review

All 18 mandatory misconception guards enforced across `reference.ts`, `ds-sim-engines.ts`, lab caveats, and QBank `ds-0005..ds-0012`:
1. CAP is framed around partition trade-offs (not "pick any 2 of 3"), extended with PACELC.
2. Raft/Paxos explicitly scoped to crash faults only, not Byzantine faults.
3. Timeouts treated as ambiguous outcomes, not proof of permanent death.
4. Eventual consistency does not promise fixed convergence latency.
5. Wall-clock timestamps do not prove causal order; Lamport implication is one-way only.
6. Exactly-once framed as at-least-once delivery plus durable idempotent dedupe.
7. TTL locks require storage-enforced monotonic fencing tokens for safety.
8. 2PC blocking `IN_DOUBT` coordinator crashes contrasted with non-blocking Sagas (no automatic cross-service ACID).
9. Unjittered stacked retries explicitly flagged as outage amplifiers.
10. Replication distinguished from backups, and teaching simulators explicitly labeled as simplified models.
