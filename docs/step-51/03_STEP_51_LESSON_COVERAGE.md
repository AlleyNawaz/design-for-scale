# Step 51 Lesson Coverage

Published LessonV2 records remain 135 of 160. Step 51 did not add LessonV2 IDs. Coverage below is the Distributed route curriculum plus the published lessons it reuses.

## Reused published lessons

| Lesson | Role in Step 51 |
| --- | --- |
| LES-063 | Pooling, replicas, partitioning, and sharding |
| LES-070 | Network protocols and communication |
| LES-086 | Idempotency keys, rate limiting, and signed webhooks |
| LES-087 | Fallacies of distributed computing, partial failures, and timeouts |
| LES-088 | Leader-follower, multi-leader, and leaderless replication |
| LES-089 | Consistency models, CAP, and PACELC |
| LES-090 | Consistent hashing, rebalancing, and virtual nodes |
| LES-091 | Clock skew, Lamport timestamps, vector clocks, and HLC |
| LES-092 | Raft, Paxos intuition, leader election, and split brain |
| LES-093 | Distributed locks, leases, gossip, and service discovery |
| LES-094 | Two-phase commit, sagas, outbox, and event sourcing |
| LES-095 | Backpressure, load shedding, circuit breakers, and bulkheads |
| LES-096 | High-level design and tail latency, reused as a performance prerequisite |
| LES-104 | Multi-region disaster recovery |
| LES-120 | Delivery guarantees, ordering, and dead-letter queues |

## Module coverage

| Module | Main coverage | Laboratory |
| --- | --- | --- |
| Foundations | Why one machine becomes many, client-server, peer-to-peer, scaling, coordination | Cluster |
| Models | Synchronous, asynchronous, and partially synchronous models; crash-stop, crash-recovery, omission, timing, Byzantine faults; partitions | Failures |
| Clocks | Physical clocks, drift, skew, NTP limits, Lamport clocks, vector clocks, happens-before, concurrency | Clocks |
| Messaging | RPC, queues, publish-subscribe, delivery guarantees, retries, timeouts, idempotency | Failures and the existing retry lab |
| Replication | Leader, multi-leader, and leaderless copies; sync and async modes; lag; quorums; repair | Replication |
| Consistency | Linearizability, sequential, causal, eventual, and session guarantees | Replication |
| CAP and PACELC | Partition behavior, healthy latency trade-off, refusal of the pick-two slogan | CAP |
| Consensus | Agreement, safety, liveness, Raft, Basic Paxos, PBFT comparison, blockchain comparison | Raft and Paxos |
| Coordination | Membership, heartbeats, gossip, leases, fencing tokens, ZooKeeper, etcd, and Consul as public systems | Locks |
| Partitioning | Range, hash, and consistent hashing; virtual nodes; rebalancing; hot partitions | Hashing |
| Transactions | 2PC blocking, 3PC limits in lesson text, sagas, outbox, inbox, partial success | Transactions |
| Fault tolerance | Retries, jitter, breakers, bulkheads, shedding, cascading failure | Failures |
| Security | Node identity, mTLS, authorization, replay protection, membership trust | Lesson text and existing security route |
| Performance | Fan-out, tail latency, quorum wait, labeled assumptions | Performance |
| Multi-region | Active-active and active-passive regions, RPO, RTO, write conflicts | Lesson text and Studio demonstration |
| Advanced | Chandy-Lamport snapshots, CRDTs, logs, state machine replication | CRDT |

## Quality notes

Each module includes the required lesson sections and the investigation-order text. These are still route modules, not 16-section LessonV2 records. Module text is detailed enough to teach the mechanism, and it is shorter than a full textbook chapter.

Published lesson validation still warns that LES-090, LES-093, and LES-095 have fewer than three mechanics paragraphs. Step 51 did not republish those lessons.
