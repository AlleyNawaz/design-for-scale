# 00 Existing Architecture Workbench Audit

- Date: 2026-12-27
- Branch: `main`
- HEAD at audit: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`
- Scope: live Playground, topology canvas, capacity and trade-off tools, standalone labs, case studies, Project Studio, assessments, knowledge workspace, learner progress, and persistence
- Method: inspect the live repository. Prior milestone reports were used only as a map.

## Verdict

Design for Scale already has an architecture workbench. It is the Playground route, not a missing product surface.

The live workbench can create named blueprints, place 12 component kinds on a custom canvas, connect them with six protocols, estimate capacity, run a rule-based architecture review, inject four coarse fault scenarios, compare trade-offs, and export Markdown or JSON. Those capabilities are real. Several of them are still educational approximations rather than topology-driven request simulations.

Step 38 should extend this Playground. It should not add a second diagram editor or a third-party diagramming library.

Persistence is browser-local under `dfs-workbench-v1`. There is no authenticated account store for designs and no cross-device synchronization.

## Live capability map

| Capability | Live status | Evidence |
| --- | --- | --- |
| Architecture workbench | Present as Playground | `src/components/playground/playground-view.tsx`, route `playground` in `src/App.tsx` |
| Architecture canvas | Present, custom SVG and HTML | `src/components/topology/topology-view.tsx`. No React Flow, Mermaid editor, or other diagram library |
| Component library | Partial | 12 kinds in `src/domain/catalog.ts`: client, CDN, load balancer, API gateway, service, worker, cache, queue, database, replica, object store, search |
| Connection editor | Partial | Connect mode, directed edges, protocol defaults from the target kind. Duplicate and self-loop edges are rejected. Protocol set is `HTTPS`, `gRPC`, `TCP`, `AMQP`, `SQL`, `S3` |
| Component configuration | Partial | Replicas, max RPS, latency, availability, multi-AZ, labels, notes. Settings are not a typed per-component simulation config |
| Request flow visualization | Mostly visual | Canvas highlights a synchronous critical path from topology analysis. It does not step a request through DNS, cache, auth, retries, or timeouts |
| Latency model | Partial | Node `latencyMs` is summed on the longest synchronous path in `analyzeTopology`. Network, queue wait, serialization, connection setup, and retry delay are not modeled as separate terms |
| Capacity estimator | Present | `computeCapacity` in `src/domain/engine.ts` and Little's Law in `src/domain/scalability-math.ts`. Results are formula estimates, not measured capacity |
| Caching simulation | Present as a standalone lab | `src/components/labs/caching-lab.tsx` and stampede/CDN lab. Not driven by the learner's canvas |
| Database simulation | Present as standalone labs | MVCC, B-tree/ACID, sharding labs. Playground has a primary database and read replica node, but no replica-lag request model |
| Queue and stream simulation | Present as standalone labs | Message queue, Kafka partitions, pub/sub DLQ labs. Playground queue nodes only affect load share and async latency |
| Distributed systems simulation | Present as standalone labs | Quorum/CAP, Raft election, partitions, clocks, locks. `evaluateQuorum` exists in `src/domain/sd-sim-engines.ts`. These labs are not bound to the canvas |
| Failure injection | Partial visual demonstration | Playground Break-it actions mutate blueprint numbers: 4x peak, degrade DB replicas, cache hit 0, single-AZ loss. They do not execute a request-path failure model |
| Resilience patterns | Partial | Retry, circuit, and related ideas appear in labs and lessons. The canvas does not compare timeout, backoff, or circuit-breaker strategies on a live design |
| Security visualization | Partial | API gateway kind, rule-based public-ingress check, cybersecurity labs. No trust-boundary overlay on the learner topology |
| Architecture validation | Present, educational | `analyzeTopology` findings plus `runArchitectureReview` in `src/domain/sd-validator.ts`, with an explicit disclaimer |
| Architecture comparison | Partial | Trade-off matrix scores options. It does not compare two saved topologies side by side |
| Decision records | Partial | Trade-off decisions store title, status, context, decision, consequences, criteria, and option scores. They omit problem, requirements, constraints, risks, and reversal conditions |
| Saved designs | Present, local | Named blueprints, duplicate, delete with undo, JSON import/export in `dfs-workbench-v1` |
| Version history | Absent | `updatedAt` exists. Previous blueprint versions cannot be restored |
| Project Studio integration | Absent as a live design | Studio readers show written architecture notes. They do not open or save a Playground design |
| Case study integration | Partial | Older catalog cases can load a preset blueprint through `openCaseStudy`. Step 32 engineering cases describe architecture in prose and diagrams and do not open a learner workbench design |
| Learning and assessment | Partial | Playground can score an older case rubric. Practice labs and assessments are separate. There is no topology-diagnosis challenge |
| Export | Partial | Spec view exports Markdown and JSON. Mermaid, SVG, and PNG are not exported from the canvas |
| Accessibility | Partial | Canvas nodes are keyboard-focusable with Enter/Space select. Connect, add, and configure still depend heavily on pointer actions. Mobile inspector sheet exists |
| Persistence and privacy | Browser-local | `WorkbenchProvider` writes `dfs-workbench-v1`. No account ownership check exists because accounts are unwired |

## What is complete enough to reuse

- Custom topology canvas with add, remove, move, connect, zoom, pan, select node, and select edge.
- Blueprint schema, Zod validation, and JSON workspace export version 1.
- Capacity math, topology load propagation, SPOF and orphan detection, and critical-path latency.
- Rule-based architecture review with a disclaimer that the score is not a professional review.
- Trade-off decisions attached to a blueprint.
- Preset blueprints such as `url-shortener`, `saas-api`, `realtime-chat`, `video-pipeline`, and `ecommerce-checkout`.
- Standalone deterministic labs for cache, load balancing, rate limiting, queues, quorum, Raft, partitions, Kafka, sharding, HTTP/DNS, and auth.
- Existing design system, Playground tests, and `Architecture topology canvas` accessible name.

## What is incomplete

- The component catalog stops at 12 kinds. DNS, WAF, reverse proxy, authentication service, document store, key-value store, event stream, WebSocket gateway, and monitoring are not first-class canvas components.
- Connection creation does not reject architecturally meaningless pairs or protocols.
- Configuration fields do not include cache TTL, eviction, queue consumers, replication lag, health checks, or retry limits.
- Request tracing is not inspectable hop by hop.
- Latency is a sum of node processing times on one synchronous path.
- Capacity estimates are not tied to a simulated request path or queue growth.
- Cache, database, queue, and distributed labs do not read the active blueprint.
- Failure injection changes stored numbers instead of simulating error propagation, retries, and recovery.
- Saved designs have no tags, drafts, or restorable versions.
- Studio and Step 32 cases do not attach a learner architecture to the project or case.
- Persistence is not labeled as clearly as later local stores, and there is no account-backed save.

## What is only a visual or numeric demonstration

- Critical-path highlighting is a topology calculation, not a request execution trace.
- Break-it scenarios change replica counts, availability, cache hit rate, or peak multiplier. The canvas then re-runs the same load math.
- Older 40-case catalog items can load a preset topology. That is a scenario starter, not a verified company architecture.
- Home request-map visuals teach a lifecycle story. They are not the Playground simulator.
- Architecture review scores are deterministic rule checks. They are not production readiness.

## Persistence and privacy

| Store | Role |
| --- | --- |
| `dfs-workbench-v1` | Blueprints and active blueprint id |
| `dfs-learning-v2` | Lesson progress, notes, bookmarks, assessment history |
| `dfs-projects-portfolio-v1` | Studio progress and portfolio notes |
| `dfs-practices-v1` | Practices and studio workflow checklist |
| `dfs-collaboration-v1` | Local collaboration notes |
| `dfs-knowledge-v1` | Knowledge workspace records |

There is no hosted learner account. A saved architecture cannot be claimed as private to an authenticated user or synced across devices.

## Integration constraints for Step 38

1. Extend Playground. Keep the existing topology canvas, capacity tab, trade-off tab, spec tab, and Break-it restore path so current tests still hold.
2. Keep the 12 existing node kinds so saved `dfs-workbench-v1` blueprints continue to load.
3. Add richer component types as library entries mapped onto canvas kinds, plus optional node metadata.
4. Keep standalone labs. Link them as learning references instead of rewriting every lab.
5. Label every new simulation as an educational model with stated assumptions.
6. Do not connect failure injection to real infrastructure.
7. Do not invent confidential company architecture for case-study references.
8. Do not claim cross-device sync.
9. Keep Project Studio as the only long-form project system.
10. Provide keyboard and list alternatives so core editing does not depend only on dragging.

## Recommended Step 38 shape

Add a Simulate surface inside Playground for request flow, latency, capacity, cache, database, queue, distributed scenarios, failure, resilience, security, validation, comparison, challenges, and export. Deepen the existing canvas and inspector. Save designs locally with honest labels. Connect Studio and published cases to the same workbench.
