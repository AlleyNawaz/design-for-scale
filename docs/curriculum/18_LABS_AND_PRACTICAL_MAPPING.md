# 18. Labs and Practical Activity Mapping

Project: Design for Scale
Phase: Step 03 (Honest Simulation Disclosure)

Browser simulations are educational state models designed to teach exact mechanics visually. They are never presented as real production databases, Kubernetes clusters, or network kernels.

## 1. Existing Browser Simulation Labs (12 Shipped in `src/components/labs/`)

| Lab File | Mapped Lessons | Courses | Environment | Skills Tested | Status |
| --- | --- | --- | --- | --- | --- |
| `cpu-architecture-lab.tsx` | LES-002, LES-007 | CRS-01, CRS-02 | `browser-simulation` | Two complement, binary/hex, CPU fetch-decode-execute register steps | Existing |
| `os-scheduling-lab.tsx` | LES-036, LES-037, LES-038 | CRS-08 | `browser-simulation` | FIFO/RR scheduling Gantt metrics, race interleaving, deadlock wait-for cycle | Existing |
| `dsa-hashing-lab.tsx` | LES-027, LES-028 | CRS-06 | `browser-simulation` | Hash collisions/load factor, binary search trace | Existing |
| `btree-acid-lab.tsx` | LES-060, LES-061, LES-062 | CRS-14 | `browser-simulation` | B+Tree reads, LSM vs B-Tree write amp, ACID anomaly trace | Existing |
| `cidr-tcp-lab.tsx` | LES-068, LES-070 | CRS-16 | `browser-simulation` | CIDR subnet calculator, TCP state handshake transitions | Existing |
| `networking-lab.tsx` | LES-069, LES-072 | CRS-16, CRS-17 | `browser-simulation` | DNS recursive trace, TLS 1.3 & HTTP request lifecycle | Existing |
| `load-balancing-lab.tsx` | LES-074 | CRS-17 | `browser-simulation` | Round robin, least-conn, weighted routing & node drain | Existing |
| `caching-lab.tsx` | LES-080 | CRS-19 | `browser-simulation` | LRU/LFU hit rates, cache-aside stampede coalescing | Existing |
| `rate-limiter-lab.tsx` | LES-086, LES-095 | CRS-20, CRS-22 | `browser-simulation` | Token bucket, sliding window, circuit breaker transitions | Existing |
| `consistent-hashing-lab.tsx` | LES-090 | CRS-21 | `browser-simulation` | Hash ring rebalancing & virtual node skew | Existing |
| `quorum-cap-lab.tsx` | LES-088, LES-089 | CRS-21 | `browser-simulation` | R/W/N quorum overlap & network partition behavior | Existing |
| `message-queue-lab.tsx` | LES-119, LES-120 | CRS-31 | `browser-simulation` | Partitions, consumer groups, retries, DLQ flow | Existing |

## 2. Planned New Simulations & Local Practical Labs

| Activity | Mapped Lessons | Courses | Environment | Skills Tested | Status |
| --- | --- | --- | --- | --- | --- |
| SQL Query Plan Lab | LES-059, LES-060 | CRS-14 | `browser-simulation` | Compare Seq Scan vs Composite Index vs Hash Join costs (no live Postgres claim) | Planned (M7) |
| Kubernetes Scheduling & Probe Lab | LES-106, LES-107 | CRS-26 | `browser-simulation` | Simulate resource requests, limits, OOMKill, readiness probe failures | Planned (M7) |
| Raft Leader Election Simulator | LES-092 | CRS-22 | `browser-simulation` | Step through terms, split votes, partitions, and log commits | Planned (M7) |
| Shell Log Triage Lab | LES-005, LES-042 | CRS-01, CRS-09 | `external-lab` | Run POSIX grep/awk/ss commands locally on sample log files | Spec Ready |
| API Auth & OWASP Fix Exercise | LES-082, LES-116 | CRS-19, CRS-29 | `code-exercise` | Patch SQLi, IDOR, SSRF, and cookie flags in local sandbox | Spec Ready |
| RAG Retrieval & ACL Evaluation | LES-129, LES-130 | CRS-35 | `written-design` | Design hybrid RRF ranking, tenant ACL pre-filter, and safety bounds | Spec Ready |

## 3. Course-Level Practical Activity Coverage (All 39 Courses)

| Course | Primary Practical Activity / Capstone | Environment Mix |
| --- | --- | --- |
| `CRS-01` | Inspect a local program from source text to running process, documenting file format, env config, and memory/CPU usage. | browser-simulation + written/code exercise |
| `CRS-02` | Analyze two matrix traversal loops (row-major vs column-major) and explain the measured latency difference using cache lines. | browser-simulation + written/code exercise |
| `CRS-03` | Build a CLI contact/task manager storing validated JSON records, with error handling and automated unit tests. | code-exercise / written-design / external-lab |
| `CRS-04` | Model a university course prerequisite checker using DAG representation, cycle detection, and formal edge proofs. | code-exercise / written-design / external-lab |
| `CRS-05` | Size a checkout API service using Little Law, tail latency fan-out amplification, and monthly SLA error budget math. | code-exercise / written-design / external-lab |
| `CRS-06` | Implement a bounded LRU cache combining a hash map and doubly linked list with O(1) get/put and full edge-case tests. | browser-simulation + written/code exercise |
| `CRS-07` | Build an autocomplete + route-cost solver combining a Trie (prefix search) and Dijkstra shortest path with complexity proof. | code-exercise / written-design / external-lab |
| `CRS-08` | Simulate a bounded producer-consumer queue with synchronization invariants, proving zero lost updates and zero deadlock. | browser-simulation + written/code exercise |
| `CRS-09` | Inspect a running process memory map, open file descriptors, page faults, and cgroup limits to produce a diagnostic brief. | code-exercise / written-design / external-lab |
| `CRS-10` | Refactor a rigid billing script into modular, testable components using composition, DI, and explicit boundaries. | code-exercise / written-design / external-lab |
| `CRS-11` | Design a pluggable notification & retry pipeline applying Strategy, Decorator, and Factory without bloat. | code-exercise / written-design / external-lab |
| `CRS-12` | Configure a branch-based workflow specification with PR checklist, unit/integration/E2E test tiers, and SemVer release notes. | code-exercise / written-design / external-lab |
| `CRS-13` | Design and query a complete e-commerce relational schema (orders, inventory, payments, refunds) with 12 analytical queries. | code-exercise / written-design / external-lab |
| `CRS-14` | Diagnose a slow high-write orders database using EXPLAIN plans, index tuning, isolation fix, and sharding key choice. | browser-simulation + written/code exercise |
| `CRS-15` | Create a justified multi-store architecture for an e-commerce platform (orders, catalog, sessions, media, analytics). | code-exercise / written-design / external-lab |
| `CRS-16` | Trace every packet header and state transition between two hosts across NAT, DNS, and TCP. | browser-simulation + written/code exercise |
| `CRS-17` | Diagnose a slow global API using curl timing breakdown, Cache-Control headers, and L7 balancer health rules. | browser-simulation + written/code exercise |
| `CRS-18` | Audit a sample web login/settings flow for cookies, CORS, CSRF, XSS, Core Web Vitals, and caching headers. | code-exercise / written-design / external-lab |
| `CRS-19` | Specify a multi-tenant task API service with session auth, RBAC, Redis cache, presigned uploads, and background email worker. | browser-simulation + written/code exercise |
| `CRS-20` | Write an OpenAPI-style specification for an idempotent payments API with cursor pagination, webhooks, and rate-limit headers. | browser-simulation + written/code exercise |
| `CRS-21` | Analyze a multi-region shopping cart under network partition and justify R/W/N quorum and conflict resolution choices. | browser-simulation + written/code exercise |
| `CRS-22` | Design a failure-safe payment & inventory saga with outbox relay, deduplication, fencing token guard, and circuit breakers. | browser-simulation + written/code exercise |
| `CRS-23` | Produce a complete 8-step design spec inside the Design for Scale Workbench, export Markdown, and inject a node failure. | code-exercise / written-design / external-lab |
| `CRS-24` | Implement a thread-safe Ticket/Parking reservation engine supporting swappable pricing and spot-allocation strategies. | code-exercise / written-design / external-lab |
| `CRS-25` | Architect a multi-AZ web service with private DB, object storage, IAM roles, autoscaling, and monthly cost estimate. | code-exercise / written-design / external-lab |
| `CRS-26` | Author annotated manifests (Deployment, Service, Ingress, ConfigMap, Secret, HPA, probes) for a stateless web API. | code-exercise / written-design / external-lab |
| `CRS-27` | Plan a zero-downtime canary rollout + expand-and-contract DB schema migration for a live API. | code-exercise / written-design / external-lab |
| `CRS-28` | Write an SLO specification, alert burn-rate policy, and blameless postmortem for a simulated checkout outage. | code-exercise / written-design / external-lab |
| `CRS-29` | Perform a STRIDE threat model and fix list on a multi-tenant file-sharing API. | code-exercise / written-design / external-lab |
| `CRS-30` | Create a production hardening checklist across CI pipeline, container runtime, cloud IAM, and secret rotation. | code-exercise / written-design / external-lab |
| `CRS-31` | Architect an order-events pipeline (payments, inventory, emails, analytics) with partitioning, DLQ, and replay recovery. | browser-simulation + written/code exercise |
| `CRS-32` | Design a clickstream analytics pipeline from event log to partitioned Parquet lakehouse and star-schema warehouse mart. | code-exercise / written-design / external-lab |
| `CRS-33` | Design a hybrid restaurant discovery index combining BM25 text match with radius geo-filtering. | code-exercise / written-design / external-lab |
| `CRS-34` | Design an evaluation dataset and baseline metrics matrix comparing keyword search vs semantic embeddings. | code-exercise / written-design / external-lab |
| `CRS-35` | Architect a multi-tenant RAG & streaming assistant with token budgets, hybrid search, guardrails, and observability. | code-exercise / written-design / external-lab |
| `CRS-36` | Write an RFC evaluating modular monolith vs microservice extraction for a growing checkout domain. | code-exercise / written-design / external-lab |
| `CRS-37` | Complete 3 mock timed 45-minute designs from this track with written self-rubric scores. | code-exercise / written-design / external-lab |
| `CRS-38` | Defend one full architecture spec under simulated interviewer follow-up fault injections. | code-exercise / written-design / external-lab |
| `CRS-39` | Author a complete RFC + 3 ADRs + 6 authentic STAR story outlines grounded in real engineering experiences. | code-exercise / written-design / external-lab |
