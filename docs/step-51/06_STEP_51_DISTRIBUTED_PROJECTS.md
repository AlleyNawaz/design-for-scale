# Step 51 Distributed Projects

Project Studio is the project system. Twenty published projects were added. After Step 51, published Studio projects number 177. Each project has a starter under `examples/studio-starters/`. Smoke tests pass. Acceptance tests fail until the learner implements `run` and `inspect`.

Studio briefs reuse one distributed template. That keeps validation consistent. The briefs are complete enough to start, and they are shorter than a hand-written unique specification for every project.

Every starter states that the work is a single-process teaching model. It does not deploy real machines or open a network.

| Project | Difficulty | Hours | Starter |
| --- | --- | --- | --- |
| Build a Multi-Node Message Passing Simulator | Beginner | 14 | `ds-message-pass` |
| Implement Lamport Logical Clocks | Beginner | 14 | `ds-lamport-clock` |
| Implement Vector Clocks | Beginner | 14 | `ds-vector-clock` |
| Build a Leader Election Simulator | Intermediate | 16 | `ds-leader-election` |
| Implement a Simplified Raft Consensus Engine | Advanced | 18 | `ds-raft-engine` |
| Build a Paxos Learning Simulator | Advanced | 18 | `ds-paxos-lab` |
| Create a Teaching Replicated Key-Value Store | Intermediate | 16 | `ds-replicated-kv` |
| Implement a Distributed Consistent Hashing Library | Intermediate | 16 | `ds-consistent-hash` |
| Build a Distributed Lock Manager | Intermediate | 16 | `ds-lock-manager` |
| Implement a Two-Phase Commit Coordinator | Advanced | 18 | `ds-twopc` |
| Build a Saga-Based Order Processing System | Intermediate | 16 | `ds-saga-order` |
| Create a CRDT Counter | Beginner | 14 | `ds-crdt-counter` |
| Implement a Conflict-Free Set | Beginner | 14 | `ds-crdt-set` |
| Build a Distributed Failure Injection Simulator | Advanced | 18 | `ds-failure-inject` |
| Create a Multi-Region Architecture Demonstration | Advanced | 18 | `ds-multiregion` |
| Build a Distributed Job Processing Simulator | Intermediate | 16 | `ds-job-system` |
| Implement Idempotent Message Processing | Beginner | 14 | `ds-idempotent-msg` |
| Create a Distributed Event Log | Intermediate | 16 | `ds-event-log` |
| Build a Fault-Tolerant Service Discovery Model | Intermediate | 16 | `ds-service-discovery` |
| Produce a Distributed Systems Architecture and Failure Analysis Report | Expert | 28 | `ds-failure-report` |

Beginner hours stay at or below 24. Expert hours are at least 28. Each project has 6 phases.

The replicated key-value project is titled Create a Teaching Replicated Key-Value Store so it does not collide with the existing `stu-replicated-kv` record. The hashing project is titled Implement a Distributed Consistent Hashing Library so it does not collide with an earlier hashing project title.

## Design challenges

Five challenges live on the Distributed Interview section:

1. Design a globally distributed payment system
2. Design a distributed chat application
3. Design a distributed inventory system
4. Design a globally distributed key-value store
5. Design a distributed job queue

Each challenge lists requirements, constraints, architecture choices, failure scenarios, evaluation criteria, and alternatives.
