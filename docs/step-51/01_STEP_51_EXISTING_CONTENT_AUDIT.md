# Step 51 Existing Content Audit

Audit date: 2026-12-27
Repository: `/Users/alinawaz/Developer/design-for-scale`
Branch: `main`
Inspection rule: this document records live files and live counts. Previous step reports were used as maps only.

## 1. Application architecture

Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA. Learner progress lives in browser `localStorage`. The public learning path has no hosted learner API.

Confirmed live facts:

- `package.json` scripts include validators through `validate:hardware`. There is no distributed-systems engineering validator.
- CI in `.github/workflows/ci.yml` runs those validators, then typecheck, lint, `test:examples`, `npm test`, build, and `smoke:dist`.
- `src/App.tsx` lazy-loads specialized routes through `hardware`. There is no `distributed` route.
- Desktop navigation in `src/components/shell/platform-nav.tsx` ends specialized subjects at Hardware and OS. Distributed is absent.
- Mobile navigation still has seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep.
- `PlatformRoute` in `src/components/shell/global-search-palette.tsx` has no distributed route.
- The error-boundary reset list ends at `dfs-hardware-engineering-v1`.
- Curriculum view has an open button for computer architecture and no distributed-systems engineering button.
- Active phase in `docs/PROJECT_STATUS.md` is still Step 50.
- `docs/step-51/` did not exist before this audit.

Live validation during this audit:

- `validate:lessons`: 135 published of 160, 0 errors, 46 warnings.
- `validate:qbank`: 401 questions, 0 errors. `distributed-systems` has 16 items.
- `validate:cases`: passed.
- `validate:studio`: passed. Studio smoke reported 160 passing starter tests, including one expected SQLite CHECK message that did not fail the run.

File inspection also found:

- 76 structured learning paths in `src/domain/learning/catalog.ts`.
- 44 core labs in `LAB_CATALOG`.
- 157 published Studio projects, matching `studio-projects.test.ts`.
- 102 top-level engineering case ids, including one draft `ecs-draft-video-pipeline`. Published cases are therefore 101 if every other top-level record is published. `validate:cases` passed. The Step 50 completion report recorded 100 published cases. This audit uses the live file count of 101 published records plus the draft.

## 2. Curriculum already published

Published structured lessons remain 135 of 160. CRS-37 and CRS-38 stay unpublished. LES-133 through LES-157 must stay unpublished.

CRS-21, Distributed Systems Fundamentals, Replication and Consistency, contains four published lessons:

| Lesson | Title | What it already covers |
| --- | --- | --- |
| LES-087 | Fallacies of Distributed Computing, Partial Failures and Timeouts | Partial failure, unknown timeout outcomes, backoff, jitter, idempotency |
| LES-088 | Leader-Follower, Multi-Leader and Leaderless Replication with Quorums | Replication topologies, lag, quorums, conflict notes |
| LES-089 | Consistency Models, CAP Theorem and PACELC Trade-Offs | Linearizability, causal and eventual consistency, CAP without the pick-two slogan, PACELC |
| LES-090 | Consistent Hashing, Partition Rebalancing and Virtual Nodes | Hash rings, virtual nodes, rebalancing |

CRS-22, Consensus, Distributed Transactions, Clocks and Fault Tolerance, contains five published lessons:

| Lesson | Title | What it already covers |
| --- | --- | --- |
| LES-091 | Physical Clock Skew, Lamport Timestamps, Vector Clocks and HLC | Drift, Lamport clocks, vector clocks, HLC |
| LES-092 | Consensus with Raft, Paxos Intuition, Leader Election and Split-Brain | Raft roles, terms, majority, odd cluster sizes, Paxos intuition |
| LES-093 | Distributed Locks, Leases, Gossip Protocols and Service Discovery | Leases, fencing tokens, gossip, discovery |
| LES-094 | Two-Phase Commit, Sagas, Outbox, CQRS and Event Sourcing | 2PC blocking, compensations, outbox, CDC |
| LES-095 | Backpressure, Load Shedding, Circuit Breakers and Bulkheads | Overload controls used by distributed services |

Related published lessons that Step 51 must reuse as prerequisites:

- LES-063 covers database pooling, replicas, partitioning, and sharding.
- LES-070 and related CRS-16 and CRS-17 lessons cover network protocols.
- LES-086 covers idempotency keys, rate limiting, and signed webhooks.
- LES-102 through LES-104 cover cloud regions, availability zones, and multi-region disaster recovery.
- LES-111 through LES-113 cover SRE performance and reliability practice.
- LES-119 through LES-121 cover queues, pub/sub, logs, delivery guarantees, and stream processing.
- LES-096 through LES-098 cover high-level design, estimation, and tail latency.

These lessons are canonical. They must not be republished as a second LessonV2 catalog. They are also not a complete distributed-systems course:

- LES-087 explains partial failure. It does not walk crash-stop, crash-recovery, omission, timing, and Byzantine models as a dedicated course.
- LES-091 explains clocks. It does not step physical drift beside Lamport and vector clocks on one event trace.
- LES-092 explains Raft and gives Paxos intuition. It does not step prepare, promise, accept, and competing proposers.
- LES-088 and LES-089 explain replication and consistency. They do not compare bank, cart, feed, inventory, document, and counter examples as a dedicated consistency laboratory.
- LES-094 explains 2PC and sagas. It does not keep coordinator and participant states as a step-by-step uncertain-outcome model.
- Advanced topics such as Chandy-Lamport snapshots, CRDT merge laws, PBFT, and blockchain consensus comparison are thin or absent in the published LessonV2 text.
- Lesson validation still warns that LES-090, LES-093, and LES-095 have fewer than three mechanics paragraphs.

Step 10 already produced programme documents in `docs/content/distributed-systems/` and a searchable reference library with concepts, hypothetical case notes, and glossary entries. That library is a reference, not a dedicated learning route.

## 3. Existing laboratories and engines

Core labs already used for distributed systems:

| Lab | Engine | What it actually does | Gap for Step 51 |
| --- | --- | --- | --- |
| `quorum-cap` | older quorum and CAP lab | Tunes N, W, R and a partition | Not a CAP lesson that refuses the two-of-three widget |
| `ds-partition-replication` | `analyzePartitions`, `writeReplicated`, `resolveConflict` | Partition components, sync or async lag, LWW or version conflict | No multi-leader conflict laboratory and no Merkle anti-entropy stepper |
| `ds-clocks` | Lamport and vector helpers | Three processes, local events, messages | No physical clock drift view and no happens-before table |
| `ds-raft-election` | `createRaftCluster`, `raftStartElection`, `raftAppendCommand` | Immediate majority election, copied logs, crash, binary isolation, recovery | No RequestVote or AppendEntries messages, no election timeout, no log-matching reject, no heartbeat stepper |
| `ds-lock-fencing` | lease and fencing helpers | Stale holder rejected when fencing is on | Already teaches the required fencing idea |
| `ds-2pc-saga` | `runTwoPc`, `runSaga` | Coordinator crash leaves IN_DOUBT; saga compensates | States are result summaries, not a steppable coordinator machine |
| `ds-retry-delivery-log` | retry, delivery, partitioned log helpers | Jitter, duplicates, idempotency, follower catch-up | Messaging guarantees are present at lab level |

`src/domain/ds-sim-engines.ts` is the reusable deterministic engine file. Tests in `src/domain/__tests__/ds-sim-engines.test.ts` already cover partitions, quorums, lag, clocks, the simplified Raft model, fencing, 2PC, and sagas.

Live Raft limits, confirmed in the engine source:

- `raftReachable` treats isolation as a single boolean. A node is either in the main group or in one minority group.
- Election walks peers immediately. There is no RequestVote message, no randomized timeout, and no split-vote round.
- `raftAppendCommand` copies the leader log onto reachable followers. It does not send AppendEntries with `prevLogIndex` and `prevLogTerm`, and it does not reject a mismatched log.
- Safety checks only whether one term recorded more than one leader.
- There is no Paxos engine in `ds-sim-engines.ts`.
- There is no CRDT engine.

`src/domain/lab-engines.ts` already contains `fnv1aHash` and `simulateConsistentHashRemap`. `lab-engines.test.ts` already checks that consistent hashing remaps fewer keys than modulo hashing. There is no interactive ring laboratory that shows ownership after add, remove, and virtual-node changes.

Step 38 workbench code in `src/domain/workbench/distributed-sim.ts` and `simulate-view.tsx` already shows quorum overlap, write acceptance, latest-read behavior, election notes, and omitted messages. Step 51 must link to that workbench and must not build a second architecture editor.

Step 46 database route already teaches replication modes, sharding, CAP, PACELC, 2PC blocking, and Raft at a database-theory level. Step 51 must deepen distributed computation and must not rewrite B-tree, MVCC, or storage-engine internals.

Step 39 SRE route covers incidents, SLOs, and operations. Step 40 covers pipelines and streaming. Step 42 covers cloud and Kubernetes. Step 45 covers process failure on one machine. Step 49 covers packets, TCP, and RPC transport. Step 50 covers clocks and memory at the hardware layer. Step 51 should connect to those routes.

## 4. Question Bank, cases, Studio, and paths

The Question Bank has 401 items. The distributed-systems shard has 16 items, `ds-0001` through `ds-0016`. Topics already present include CAP and PACELC, consistent hashing, fencing tokens, outbox, ambiguous timeouts, Lamport versus vector clocks, quorum math, Raft safety, 2PC versus sagas, retry storms, delivery semantics, deterministic testing, CQRS, and several broader architecture questions. New items must stay unique. Jaccard similarity above 0.78 is flagged. Explanation word minima are beginner 90, intermediate 120, advanced 150, and expert 180 across the direct, simple, and technical fields. `validate:qbank` does not apply those word minima. `qbank.test.ts` does.

Published engineering cases already include Dynamo 2007, Kafka partitioned logs, payment unknown outcomes, cascading overload, and job-processing leases. Step 10 also stored 15 hypothetical distributed case notes in the reference library. Those notes are not the published Cases route records. New Cases route records need published lesson ids, glossary terms that exist in `CURRICULUM_GLOSSARY`, valid path ids, and the word hypothetical in hypothetical titles.

Project Studio already includes `stu-replicated-kv`, `stu-payment-ledger`, and several networking projects tagged `Distributed systems`. Step 10 examples in `examples/ds-projects/` already implement a replicated key-value store, a simplified Raft cluster, a job queue, an idempotent payment workflow, a lock service, a fault harness, a multi-region lag model, and a notification platform. Those examples run in one process. They must not be described as a real multi-node deployment.

Existing paths include `path-distributed` and `path-distributed-database`. Step 51 needs additional paths that reuse published lessons and the new route. It must not create a second progress dashboard.

## 5. What can be reused

- Published lessons LES-063, LES-070, LES-086 through LES-095, LES-102 through LES-104, LES-111 through LES-113, and LES-119 through LES-121.
- Existing labs `quorum-cap`, `ds-partition-replication`, `ds-clocks`, `ds-raft-election`, `ds-lock-fencing`, `ds-2pc-saga`, and `ds-retry-delivery-log`.
- `src/domain/ds-sim-engines.ts`, `simulateConsistentHashRemap`, and the Step 38 distributed workbench simulation.
- Question Bank, Cases, Project Studio, notes, bookmarks, and structured learning paths.
- The Step 50 route pattern: lazy view, deterministic engines, local progress key, learning modules that link to published lessons, validator, and CI.

## 6. What must not be duplicated

- Do not republish CRS-21 or CRS-22 as new LessonV2 records.
- Do not create a second architecture editor beside the Playground workbench.
- Do not rewrite database storage internals from Step 46.
- Do not rewrite packet, TCP, or DNS laboratories from Step 49.
- Do not rewrite SRE incident operations from Step 39.
- Do not rewrite Kafka or stream-processing courses from Step 11 and Step 40.
- Do not claim that a browser cluster is a real multi-machine deployment.
- Do not add scanning, live probes, or host code execution.

## 7. What Step 51 must add

1. A dedicated distributed-systems route with sixteen teaching modules that deepen the published lessons.
2. Educational simulators for cluster failure, clocks, CAP and PACELC, a steppable Raft model, Basic Paxos, replication, consistent hashing, transactions, locks, CRDTs, injected failures, and fan-out performance.
3. A Raft model with explicit messages, terms, log matching, partitions, and recovery. The existing simplified election lab can stay as the shorter laboratory.
4. Studio projects and starters that distinguish a simulated cluster from a real multi-process deployment.
5. Case studies that separate verified public facts from hypothetical teaching scenarios.
6. Unique Question Bank items that pass the live quality gates. A 300-item dump is not acceptable if it would require filler or near-duplicates.
7. Learning paths, design challenges, tests, and honest limitation reports.

## 8. Implementation constraints carried forward

- Keep mobile navigation at seven slots.
- Persist new route evidence in a new local key. Do not reset `dfs-learning-v2`.
- Label every simulator as educational.
- Keep simulations bounded and deterministic.
- Do not publish LES-133 through LES-157.
- Do not start Step 52.
- Do not commit, push, or deploy without explicit authorization.
- Live browser QA is unavailable in this environment. Playwright is not a project dependency.
