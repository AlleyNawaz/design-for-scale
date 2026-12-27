# Step 51 Simulator Design

Simulation logic lives in `src/domain/distributed-engineering/`. Presentation lives in `src/components/distributed-engineering/distributed-engineering-view.tsx`. Engines are deterministic. Labels state that each model runs in one browser process and is not a real multi-node cluster.

Existing Step 10 labs and `src/domain/ds-sim-engines.ts` remain. The new laboratories reuse those engines where they already model lag, quorum math, delivery, and conflict rules.

## Laboratories

### Cluster

`cluster.ts` creates nodes, sends messages, marks a node slow or crashed, partitions a group, and restores nodes. The view shows partial failure separately from complete cluster failure. Messages across a partition are dropped.

### Clocks

`clocks.ts` advances physical clocks with drift, records Lamport and vector clocks, and reports whether the last two events are concurrent. The view steps local events on A, B, and C, plus a send from A and a receive on B.

### CAP and PACELC

`cap.ts` refuses the two-of-three slogan. A healthy cluster does not invoke CAP. During a partition, a linearizable write needs a reachable quorum. The view toggles node count 3 or 5, reachable nodes during partition 2 or 3, write and read quorums 2 or 3, linearizable requirement, availability preference, and healthy low-latency preference.

### Raft

`raft.ts` is a message-driven teaching model. See `05_STEP_51_CONSENSUS_IMPLEMENTATION.md`.

### Paxos

`paxos.ts` is single-decree Basic Paxos. See `05_STEP_51_CONSENSUS_IMPLEMENTATION.md`.

### Replication

`replication.ts` wraps the existing replica engine. The view writes asynchronously or synchronously, disconnects F1, catches F1 up, and resolves a concurrent cart write by highest version. Stale follower reads are visible until catch-up.

### Consistent hashing

`hashing.ts` places keys on a ring with configurable virtual nodes and compares moved-key percentage with modulo hashing after a membership change. The view adds or removes node d and switches virtual nodes between 1 and 4.

### Transactions

`transactions.ts` models two-phase commit. Prepare both yes, crash the coordinator, and finish or report uncertainty. A saga button runs payment failure and reports compensation of inventory and order.

### Locks and leases

`locks.ts` grants leases, advances a teaching clock past expiry, and checks fencing tokens on storage writes. The view steps client A, a pause, client B, a fenced write, and a stale write. A fixed trace still shows the unfenced overwrite.

### CRDTs

`crdt.ts` implements state-based G-Counter, PN-Counter, and OR-Set merge. The view increments, decrements, adds, and removes concurrently, then shows the merged result.

### Failures

`failures.ts` maps slow, crash, loss, duplicate, delay, reorder, partition, leader, and lag onto at-most-once, at-least-once, and idempotent outcomes. The view also shows delivery notes and a retry storm.

### Performance

`performance.ts` calculates fan-out success probability, tail latency from labeled assumptions, request amplification, and quorum wait. The current view records one fixed educational calculation. It does not measure the learner machine.

## Assumptions

- One browser process holds every node.
- Message order in a laboratory is the order the learner delivers.
- Raft election timeouts are stored, and the current view starts an election from a button.
- Performance milliseconds are educational assumptions.
- No laboratory opens a socket, scans a network, or contacts a remote service.
