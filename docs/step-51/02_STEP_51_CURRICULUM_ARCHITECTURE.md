# Step 51 Curriculum Architecture

## Decision

Step 51 adds a dedicated distributed-systems learning area. It does not republish LES-063, LES-070, LES-086 through LES-095, LES-104, or LES-120. Those lessons stay canonical.

The new route is `distributed`, labeled Distributed on desktop navigation. The page heading is Distributed systems engineering. Mobile navigation stays at seven slots. Learners reach the route from Learn, search, Curriculum, and desktop navigation.

## Curriculum shape

Sixteen course modules live in `src/domain/distributed-engineering/learning.ts`:

1. Foundations of distributed systems
2. System, network, and failure models
3. Time, clocks, and ordering
4. Distributed communication and messaging
5. Replication and distributed data
6. Consistency models
7. CAP theorem and PACELC
8. Consensus algorithms
9. Coordination, membership, and locks
10. Partitioning and distributed storage architecture
11. Distributed transactions
12. Fault tolerance and resilience
13. Distributed systems security
14. Distributed systems performance
15. Global and multi-region systems
16. Snapshots, CRDTs, logs, and state machines

Each module includes learning objectives, prerequisites, a simple explanation, a technical explanation, terms, a text diagram, an example, steps, a use case, a short code sketch, mistakes, an exercise, a knowledge check, an interview prompt, further reading, and connections.

`src/domain/distributed-engineering/lesson-depth.ts` adds the investigation order for each module: problem, why, mechanism, how, assumptions, limitations, failure, alternatives, and when to use the mechanism.

These modules are route lessons. They are not new LessonV2 records. Published lesson count remains 135 of 160. LES-133 through LES-157 stay unpublished. CRS-37 and CRS-38 stay unpublished.

## Boundaries

- Step 38 keeps the architecture workbench and design simulations. Step 51 links to that workbench and does not add a second editor.
- Step 39 keeps incident response, SLOs, and operations. Step 51 covers distributed failure mechanisms.
- Step 40 keeps pipelines and streaming. Step 51 covers delivery semantics and log use at the distributed-systems layer.
- Step 42 keeps cloud infrastructure and Kubernetes. Step 51 covers regional write and failover trade-offs without claiming a provider feature.
- Step 45 keeps process failure on one machine. Step 51 covers independent node and link failure.
- Step 46 keeps database engines, MVCC, and storage internals. Step 51 covers replica behavior, quorums, and partition ownership.
- Step 49 keeps packets, TCP, and transport. Step 51 covers application messages, retries, and ordering.
- Step 50 keeps hardware clocks and memory. Step 51 covers logical clocks and causality across machines.

## Learning paths

Ten paths were added to `src/domain/learning/catalog.ts` and mirrored on the Distributed route:

- `path-distributed-foundations`
- `path-distributed-messaging`
- `path-distributed-replication`
- `path-distributed-consensus`
- `path-distributed-storage`
- `path-distributed-fault-tolerance`
- `path-distributed-transactions`
- `path-distributed-multiregion`
- `path-distributed-advanced`
- `path-distributed-interview`

Path checkpoints reuse published lessons only. After Step 51, the structured path catalog contains 86 paths.

## Progress

Route evidence is stored in `dfs-distributed-engineering-v1`. Published lesson progress stays in `dfs-learning-v2`. Distributed lab evidence is not merged into dashboard mastery. Error-boundary reset also clears the distributed key.

## Practice surfaces

- Existing labs `quorum-cap`, `ds-partition-replication`, `ds-clocks`, `ds-raft-election`, `ds-lock-fencing`, `ds-2pc-saga`, and `ds-retry-delivery-log` are reused, not replaced.
- New laboratories sit on the Distributed route.
- Project Studio holds the 20 distributed projects.
- The Question Bank holds distributed interview answers.
- Cases hold 18 hypothetical distributed scenarios.
- Notes stay in the existing Knowledge Workspace.
