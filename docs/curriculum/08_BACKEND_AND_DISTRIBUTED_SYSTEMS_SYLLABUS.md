# 08. Backend and Distributed Systems Syllabus

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`

Covers backend request lifecycles, caching/stampedes, OAuth/OIDC/JWT, REST/GraphQL/gRPC, idempotency, rate limiting, replication/quorums/CAP/PACELC, Raft/Paxos consensus, Sagas/outbox, clocks, resilience, and Kafka/event streaming.

**Scope:** DOM-12, DOM-13, DOM-19 | **Courses:** 5 | **Lessons:** 20 | **Estimated Time:** 98 hours

---
## CRS-19: Backend Services, Authentication and Reliable Request Handling

- **Domain:** DOM-12 (Backend Engineering)
- **Difficulty:** Intermediate
- **Estimated Time:** 22 hours
- **Target Audience:** Developers becoming strong production backend engineers.
- **Prerequisites:** CRS-08, CRS-14, CRS-17
- **Expected Prior Knowledge:** HTTP/TLS, SQL transactions, concurrency basics, and structured code.
- **Skills Gained:** Auth architecture, Caching patterns, Async workers, Defensive validation
- **Related Courses:** CRS-20, CRS-29, CRS-31
- **Next Recommended Course:** CRS-20

Build production backend services covering request pipelines, middleware, sessions/JWT/OAuth 2.0/OIDC, validation, error mapping, background jobs, uploads, caching, and config.

### Measurable Learning Outcomes

1. Design a clean request lifecycle with middleware, validation, error envelopes, and structured logs.
2. Implement secure authentication choosing server sessions vs JWT vs OAuth 2.0/OIDC accurately.
3. Offload slow work safely to background queues, retries, and object-storage presigned uploads.

**Final Project / Capstone:** Specify a multi-tenant task API service with session auth, RBAC, Redis cache, presigned uploads, and background email worker.

### MOD-19-01: Service Pipeline, Caching and Async Work

#### LES-079: Application Server Request Lifecycle, Routing, Middleware and Errors

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-074, LES-049
- **Learning Objectives:** Trace request ID injection, auth middleware, schema validation, handler logic, and global error mapping. Return consistent safe error codes without leaking stack traces or internal SQL details.
- **Concepts Covered:** Middleware chain, Input validation, Config/secrets, Timeouts, Graceful shutdown
- **Practical Relevance:** Prevents hung workers, malformed DB queries, and leaked debug details.
- **Code / Demo:** Typed middleware + error envelope handler example
- **Diagram:** Inline SVG: Request pipeline entering and unwinding through middleware
- **Lab / Activity:** Design validation + error-code contract for 3 endpoints
- **Knowledge Check & Assessment:** 3 timeout/error-handling scenarios
- **Interview Mapping:** web-backend: middleware execution order
- **Glossary Terms:** Middleware, Request ID, Graceful Shutdown
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-080: Caching Strategies, Eviction Policies and Preventing Stampedes

- **Type:** `system-design` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-063, LES-079
- **Learning Objectives:** Compare cache-aside, read-through, write-through, and write-back consistency risks. Mitigate thundering herds using request coalescing, jittered TTLs, and negative caching.
- **Concepts Covered:** Cache-aside, Write-through/back, LRU/LFU, Cache invalidation, Stampede, Hot keys
- **Practical Relevance:** Prevents database meltdowns when popular keys expire simultaneously.
- **Code / Demo:** Cache-aside with TTL jitter and single-flight lock pseudocode
- **Diagram:** Inline SVG: Cache miss stampede vs coalesced DB fetch
- **Lab / Activity:** LAB-CACHE-01 (browser-simulation: caching-lab.tsx)
- **Knowledge Check & Assessment:** 4 cache invalidation race scenarios
- **Interview Mapping:** web-backend: cache-aside vs write-through; stampede fix
- **Glossary Terms:** Cache-Aside, LRU, Cache Stampede
- **Existing Repo Asset:** Level 4 lesson `caching-eviction-stampedes` | Browser lab `caching-lab`

#### LES-081: Background Jobs, Cron Schedules, Presigned Uploads and Backend Testing

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-079
- **Learning Objectives:** Move emails, video transcoding, and reports off the HTTP request thread cleanly. Use presigned object-storage URLs so large uploads never exhaust API server RAM.
- **Concepts Covered:** Worker queues, Cron leader lock, Presigned URLs, Multipart upload, Test containers
- **Practical Relevance:** Keeps p99 API latency low and prevents OOM crashes under file uploads.
- **Code / Demo:** Presigned upload flow sequence + idempotent worker job
- **Diagram:** Inline SVG: Client -> API (presign) -> direct Object Storage PUT
- **Lab / Activity:** Design retry/cron duplicate prevention for billing invoices
- **Knowledge Check & Assessment:** 3 upload/worker failure questions
- **Interview Mapping:** web-backend: direct-to-S3 uploads; cron double-firing
- **Glossary Terms:** Presigned URL, Worker Queue, Multipart Upload
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-19-02: Authentication and Authorization

#### LES-082: Sessions, JWTs, Refresh Token Rotation and Authorization (RBAC/ABAC)

- **Type:** `networking` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-077, LES-079
- **Learning Objectives:** Compare opaque server sessions vs stateless JWTs on revocation, size, and scaling. Design RBAC and resource-owner checks to prevent broken object-level authorization (IDOR).
- **Concepts Covered:** Session store, JWT claims/expiry, Refresh rotation, RBAC/ABAC, IDOR prevention
- **Practical Relevance:** Auth mistakes are the single most common critical backend vulnerability.
- **Code / Demo:** Safe token rotation & server-side ownership query
- **Diagram:** Inline SVG: Opaque cookie session lookup vs stateless JWT verify
- **Lab / Activity:** Compare revocation strategy for 3 product scenarios
- **Knowledge Check & Assessment:** 4 JWT/IDOR vulnerability checks
- **Interview Mapping:** security: JWT vs sessions; IDOR prevention
- **Glossary Terms:** JWT, Refresh Token, RBAC, IDOR
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-083: OAuth 2.0 Authorization Code + PKCE and OpenID Connect (OIDC)

- **Type:** `networking` | **Difficulty:** Advanced | **Est. Time:** 60 min | **Prereqs:** LES-082
- **Learning Objectives:** Trace every redirect in Authorization Code + PKCE and explain why implicit flow was deprecated. Distinguish OAuth 2.0 (delegated access token) from OIDC (identity ID token).
- **Concepts Covered:** Authorization Code + PKCE, state/nonce, Access vs ID token, JWKS rotation, SSO
- **Practical Relevance:** Required for Google/GitHub login, enterprise SSO, and third-party API integrations.
- **Code / Demo:** Annotated OAuth redirect query params + token exchange POST
- **Diagram:** Inline SVG: Browser, App Backend, and Identity Provider sequence
- **Lab / Activity:** Trace attack prevented by state and code_verifier
- **Knowledge Check & Assessment:** 3 OAuth security flaw identifications
- **Interview Mapping:** security: OAuth vs OIDC; why PKCE matters
- **Glossary Terms:** OAuth 2.0, OIDC, PKCE, JWKS
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-20: API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks

- **Domain:** DOM-12 (Backend Engineering)
- **Difficulty:** Intermediate
- **Estimated Time:** 14 hours
- **Target Audience:** Backend engineers designing internal and public API contracts.
- **Prerequisites:** CRS-19
- **Expected Prior Knowledge:** HTTP status codes, JSON, auth middleware, and SQL queries.
- **Skills Gained:** API contract design, Idempotency, Rate limiting, Webhook delivery
- **Related Courses:** CRS-21, CRS-23
- **Next Recommended Course:** CRS-21

Compare REST, GraphQL, and gRPC, then master pagination, versioning, idempotency keys, rate limiting, webhooks, and OpenAPI governance.

### Measurable Learning Outcomes

1. Choose REST, GraphQL, or gRPC based on client diversity, payload speed, and schema rigidity.
2. Design idempotent payment/mutation APIs safe under client timeouts and network retries.
3. Implement cursor pagination, token-bucket/sliding-window rate limiting, and signed webhooks.

**Final Project / Capstone:** Write an OpenAPI-style specification for an idempotent payments API with cursor pagination, webhooks, and rate-limit headers.

### MOD-20-01: API Styles and Safe Contracts

#### LES-084: REST API Design, Versioning, Cursor Pagination and OpenAPI Specs

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-079
- **Learning Objectives:** Design consistent resource URIs, HTTP verbs, status codes, and backwards-compatible versioning. Compare offset vs keyset/cursor pagination on large changing tables.
- **Concepts Covered:** REST constraints, Cursor vs offset pagination, Additive evolution, OpenAPI, Problem Details JSON
- **Practical Relevance:** Prevents breaking mobile apps that update slowly and eliminates deep-OFFSET table scans.
- **Code / Demo:** Keyset SQL query + opaque base64 cursor response
- **Diagram:** Inline SVG: Offset scan drift vs cursor anchor pointer
- **Lab / Activity:** Refactor 5 inconsistent endpoints into clean REST contracts
- **Knowledge Check & Assessment:** 3 pagination edge-case questions
- **Interview Mapping:** api-design: cursor vs offset pagination; REST versioning
- **Glossary Terms:** Cursor Pagination, OpenAPI, Backwards Compatibility
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-085: GraphQL, gRPC/Protobuf and Choosing Between API Protocols

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-084
- **Learning Objectives:** Mitigate GraphQL N+1 queries (DataLoader) and query-depth DoS limits. Explain gRPC HTTP/2 binary framing, streaming RPCs, and schema evolution via field numbers.
- **Concepts Covered:** GraphQL resolvers/N+1, DataLoader, gRPC/Protobuf, Unary vs streaming RPC
- **Practical Relevance:** Uses GraphQL thoughtfully at gateways and gRPC for fast internal microservice hops.
- **Code / Demo:** Protobuf message snippet + GraphQL DataLoader batch sketch
- **Diagram:** Inline SVG: REST vs GraphQL aggregation vs gRPC binary wire
- **Lab / Activity:** Choose API protocol for 4 internal/external clients
- **Knowledge Check & Assessment:** 3 Protobuf field-deprecation rules
- **Interview Mapping:** api-design: REST vs GraphQL vs gRPC
- **Glossary Terms:** GraphQL, gRPC, Protobuf, DataLoader
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-086: Idempotency Keys, Rate Limiting Algorithms and Signed Webhooks

- **Type:** `system-design` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-084, LES-062
- **Learning Objectives:** Implement atomic idempotency-key storage handling concurrent duplicate retries safely. Compare fixed window, sliding window, leaky bucket, and token bucket rate limiters. Design HMAC-signed outbound webhooks with exponential backoff and replay protection.
- **Concepts Covered:** Idempotency-Key, Token bucket, Sliding window log/counter, 429 Retry-After, HMAC webhooks
- **Practical Relevance:** Directly prevents double charges, abusive scraping, and lost webhook events.
- **Code / Demo:** Token bucket pseudocode + HMAC webhook signature verification
- **Diagram:** Inline SVG: Retry flow returning stored response via idempotency key
- **Lab / Activity:** LAB-RL-01 (browser-simulation: rate-limiter-lab.tsx)
- **Knowledge Check & Assessment:** 4 concurrency/idempotency edge cases
- **Interview Mapping:** api-design: Stripe-style idempotency; rate limiter math
- **Glossary Terms:** Idempotency, Token Bucket, HMAC Webhook
- **Existing Repo Asset:** Level 4 lesson `api-idempotency-rate-limiting` | Browser lab `rate-limiter-lab`

---

## CRS-21: Distributed Systems Fundamentals, Replication and Consistency

- **Domain:** DOM-13 (Distributed Systems)
- **Difficulty:** Advanced
- **Estimated Time:** 22 hours
- **Target Audience:** Senior-track backend engineers and system design learners.
- **Prerequisites:** CRS-08, CRS-14, CRS-17
- **Expected Prior Knowledge:** TCP failures, DB replication/MVCC, locking, and queues.
- **Skills Gained:** Consistency reasoning, Quorum math, Partition failure analysis
- **Related Courses:** CRS-22, CRS-23
- **Next Recommended Course:** CRS-22

Reason rigorously about partial failures, network partitions, leader-follower/multi-leader/leaderless replication, quorums, consistency models, CAP, and PACELC.

### Measurable Learning Outcomes

1. Explain why distributed networks invalidate local assumptions (ordered delivery, reliable clocks, atomic failures).
2. Design leader-follower, multi-leader, and Dynamo-style quorum systems with read/write overlap proofs.
3. Distinguish linearizability, sequential, causal, and eventual consistency using real user timelines.

**Final Project / Capstone:** Analyze a multi-region shopping cart under network partition and justify R/W/N quorum and conflict resolution choices.

### MOD-21-01: Failure Models and Replication

#### LES-087: Fallacies of Distributed Computing, Partial Failures and Timeouts

- **Type:** `distributed` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-070, LES-086
- **Learning Objectives:** Explain the ambiguity of a timed-out request (lost before, during, or after commit). Apply bounded retries with exponential backoff, jitter, and retry budgets to avoid storms.
- **Concepts Covered:** Partial failure, Byzantine vs crash-stop, Retry amplification, Full jitter, Timeout propagation
- **Practical Relevance:** Prevents cascading self-inflicted DDoS outages across microservices.
- **Code / Demo:** Exponential backoff with full jitter helper
- **Diagram:** Inline SVG: Three indistinguishable timeout outcomes on wire
- **Lab / Activity:** Compute retry load multiplier across 3 service hops
- **Knowledge Check & Assessment:** 3 timeout ambiguity questions
- **Interview Mapping:** distributed-systems: retry storms & jitter
- **Glossary Terms:** Partial Failure, Retry Storm, Jitter
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-088: Leader-Follower, Multi-Leader and Leaderless Replication with Quorums

- **Type:** `distributed` | **Difficulty:** Advanced | **Est. Time:** 65 min | **Prereqs:** LES-063, LES-087
- **Learning Objectives:** Compare failover risks (data loss, split-brain) across sync/async/semi-sync leader replication. Verify strict quorum overlap (R + W > N) and explain sloppy quorums/hinted handoff.
- **Concepts Covered:** Single leader, Multi-leader conflicts, Leaderless Dynamo, R + W > N, Read repair, Anti-entropy Merkle trees
- **Practical Relevance:** Explains PostgreSQL HA, Cassandra, DynamoDB, and conflict anomalies under outage.
- **Code / Demo:** Quorum overlap check + read-repair pseudocode
- **Diagram:** Inline SVG: N=3 replicas showing W=2, R=2 overlapping node
- **Lab / Activity:** LAB-CAP-02 (browser-simulation: quorum-cap-lab.tsx)
- **Knowledge Check & Assessment:** 4 quorum & stale-read scenarios
- **Interview Mapping:** distributed-systems: leaderless replication & R+W>N
- **Glossary Terms:** Quorum, Read Repair, Merkle Tree
- **Existing Repo Asset:** Level 4 lesson `replication-quorums-cap` | Browser lab `quorum-cap-lab`

#### LES-089: Consistency Models, CAP Theorem and PACELC Trade-Offs

- **Type:** `distributed` | **Difficulty:** Advanced | **Est. Time:** 65 min | **Prereqs:** LES-088
- **Learning Objectives:** Separate linearizability (recency) from serializability (transaction isolation). Apply PACELC beyond CAP to reason about normal-case latency vs consistency choices.
- **Concepts Covered:** Linearizability, Sequential/causal/eventual, Session guarantees, CAP, PACELC
- **Practical Relevance:** Stops oversimplified "choose 2 of 3" interview answers with precise engineering trade-offs.
- **Code / Demo:** Timeline history proving non-linearizable stale read
- **Diagram:** Inline SVG: PACELC decision tree (PC/EC vs PA/EL)
- **Lab / Activity:** LAB-CAP-02 (partition toggle in quorum-cap-lab.tsx)
- **Knowledge Check & Assessment:** 4 consistency-history classifications
- **Interview Mapping:** distributed-systems: linearizability vs serializability; PACELC
- **Glossary Terms:** Linearizability, CAP Theorem, PACELC
- **Existing Repo Asset:** Level 4 lesson `replication-quorums-cap` | Browser lab `quorum-cap-lab`

#### LES-090: Consistent Hashing, Partition Rebalancing and Virtual Nodes

- **Type:** `distributed` | **Difficulty:** Advanced | **Est. Time:** 55 min | **Prereqs:** LES-027, LES-088
- **Learning Objectives:** Explain why modulo hashing breaks on node changes and how consistent hashing limits key movement to ~K/N. Use virtual nodes (vnodes) to balance load skew and heterogeneous node capacity.
- **Concepts Covered:** Hash ring, Virtual nodes, Hot-key salting, Rebalancing bandwidth
- **Practical Relevance:** Powers DynamoDB, Cassandra, Memcached/Redis rings, and CDN routing.
- **Code / Demo:** Minimal consistent hash ring lookup via binary search
- **Diagram:** Inline SVG: Hash ring with physical nodes and vnodes
- **Lab / Activity:** LAB-CH-01 (browser-simulation: consistent-hashing-lab.tsx)
- **Knowledge Check & Assessment:** 3 key-movement math questions
- **Interview Mapping:** distributed-systems: why virtual nodes are needed
- **Glossary Terms:** Consistent Hashing, Virtual Nodes
- **Existing Repo Asset:** Browser lab `consistent-hashing-lab`

---

## CRS-22: Consensus, Distributed Transactions, Clocks and Fault Tolerance

- **Domain:** DOM-13 (Distributed Systems)
- **Difficulty:** Expert
- **Estimated Time:** 24 hours
- **Target Audience:** Advanced backend, distributed systems, and Staff/Architect candidates.
- **Prerequisites:** CRS-21
- **Expected Prior Knowledge:** Replication, quorums, linearizability, and network partitions.
- **Skills Gained:** Consensus intuition, Distributed locking, Failure isolation, Cross-service consistency
- **Related Courses:** CRS-31, CRS-23
- **Next Recommended Course:** CRS-23

Dive into Raft/Paxos consensus, fencing tokens, distributed locks, logical/vector clocks, 2PC vs Sagas/Outbox, CQRS/event sourcing, gossip, and bulkheads.

### Measurable Learning Outcomes

1. Walk through Raft leader election, term numbers, log replication, and safety invariants.
2. Explain why lease-based distributed locks require monotonic fencing tokens to stop split-brain writes.
3. Contrast Two-Phase Commit against Sagas + Transactional Outbox for cross-service workflows.

**Final Project / Capstone:** Design a failure-safe payment & inventory saga with outbox relay, deduplication, fencing token guard, and circuit breakers.

### MOD-22-01: Clocks, Consensus and Coordination

#### LES-091: Physical Clock Skew, Lamport Timestamps, Vector Clocks and HLC

- **Type:** `distributed` | **Difficulty:** Advanced | **Est. Time:** 60 min | **Prereqs:** LES-089
- **Learning Objectives:** Explain why wall-clock NTP sync cannot safely order concurrent writes across machines. Use Lamport and vector clocks to detect causal happens-before vs concurrent conflicts.
- **Concepts Covered:** Clock drift/skew, NTP jumps, Lamport clock, Vector clock, Hybrid Logical Clock, CRDT intro
- **Practical Relevance:** Prevents last-write-wins silently overwriting newer edits in collaborative or mobile apps.
- **Code / Demo:** Vector clock comparison detecting concurrent edits
- **Diagram:** Inline SVG: Three-node message exchange updating vector tuples
- **Lab / Activity:** Trace causal vs concurrent pairs on 6 events
- **Knowledge Check & Assessment:** 3 clock-skew failure scenarios
- **Interview Mapping:** distributed-systems: why NTP fails for ordering
- **Glossary Terms:** Lamport Clock, Vector Clock, Clock Skew
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-092: Consensus with Raft, Paxos Intuition, Leader Election and Split-Brain

- **Type:** `distributed` | **Difficulty:** Expert | **Est. Time:** 75 min | **Prereqs:** LES-091
- **Learning Objectives:** Trace Raft Follower/Candidate/Leader states, terms, vote requests, and log commitment. Explain split-brain scenarios and why majority quorum stops two leaders committing simultaneously.
- **Concepts Covered:** FLP impossibility intuition, Raft terms & log matching, Paxos prepare/accept intro, Split-brain, Fencing tokens
- **Practical Relevance:** Underpins etcd, Kubernetes control plane, CockroachDB, Kafka KRaft, and ZooKeeper.
- **Code / Demo:** Raft election timeout & AppendEntries invariant pseudocode
- **Diagram:** Inline SVG: 5-node cluster partitioned 2 vs 3 isolating old leader
- **Lab / Activity:** Walk through a leader crash + old leader GC-pause scenario
- **Knowledge Check & Assessment:** 4 Raft safety invariant checks
- **Interview Mapping:** distributed-systems: Raft leader election & split-brain
- **Glossary Terms:** Raft, Paxos, Split-Brain, Fencing Token
- **Existing Repo Asset:** Level 4 lesson `consensus-raft-split-brain`

#### LES-093: Distributed Locks, Leases, Gossip Protocols and Service Discovery

- **Type:** `distributed` | **Difficulty:** Advanced | **Est. Time:** 55 min | **Prereqs:** LES-092
- **Learning Objectives:** Explain the GC-pause flaw in TTL-based locks without storage-side fencing tokens. Compare DNS, etcd/Consul registries, and gossip failure detectors (SWIM).
- **Concepts Covered:** Lease expiration, Fencing token, Gossip membership, Phi accrual detector, Service discovery
- **Practical Relevance:** Stops duplicate cron runners and stale cluster views during large outages.
- **Code / Demo:** Storage version check rejecting stale fencing token
- **Diagram:** Inline SVG: Stale lock holder blocked by monotonic token at DB
- **Lab / Activity:** Spot race condition in naive Redis SET NX lock
- **Knowledge Check & Assessment:** 3 gossip vs centralized registry prompts
- **Interview Mapping:** distributed-systems: distributed lock GC pause
- **Glossary Terms:** Fencing Token, Gossip Protocol, Service Discovery
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-22-02: Distributed Transactions and Resilience Patterns

#### LES-094: Two-Phase Commit (2PC), Sagas, Outbox Pattern, CQRS and Event Sourcing

- **Type:** `distributed` | **Difficulty:** Expert | **Est. Time:** 70 min | **Prereqs:** LES-086, LES-092
- **Learning Objectives:** Explain why 2PC blocks when the coordinator crashes after prepare. Design compensating-action Sagas paired with Transactional Outbox and consumer deduplication.
- **Concepts Covered:** 2PC blocking, Choreography vs orchestration Saga, Transactional outbox, CQRS, Event sourcing
- **Practical Relevance:** Solves dual-write bugs between DB commits and message-broker publishes.
- **Code / Demo:** Transactional outbox SQL table + relay pseudocode
- **Diagram:** Inline SVG: Atomic DB write + outbox row -> async relay -> broker
- **Lab / Activity:** Design refund Saga compensations for travel booking
- **Knowledge Check & Assessment:** 4 dual-write failure identifications
- **Interview Mapping:** distributed-systems: 2PC vs Saga; dual-write outbox
- **Glossary Terms:** Two-Phase Commit, Saga Pattern, Transactional Outbox, CQRS
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-095: Backpressure, Load Shedding, Circuit Breakers and Bulkheads

- **Type:** `distributed` | **Difficulty:** Advanced | **Est. Time:** 55 min | **Prereqs:** LES-087
- **Learning Objectives:** Distinguish closed, open, and half-open circuit breaker transitions. Isolate slow dependencies using thread/connection bulkheads and shed excess load early.
- **Concepts Covered:** Circuit breaker, Bulkhead, Backpressure, LIFO queue shedding, Graceful degradation
- **Practical Relevance:** Keeps core checkout alive when a secondary recommendations service stalls.
- **Code / Demo:** State-machine circuit breaker implementation
- **Diagram:** Inline SVG: Closed -> Open -> Half-Open transitions
- **Lab / Activity:** LAB-RL-01 (circuit breaker pane in rate-limiter-lab.tsx)
- **Knowledge Check & Assessment:** 3 cascade-failure mitigation checks
- **Interview Mapping:** sre: circuit breaker vs retry; bulkheads
- **Glossary Terms:** Circuit Breaker, Bulkhead, Load Shedding
- **Existing Repo Asset:** Browser lab `rate-limiter-lab`

---

## CRS-31: Message Queues, Event Streaming, Kafka and Event-Driven Design

- **Domain:** DOM-19 (Messaging and Event-Driven Architecture)
- **Difficulty:** Advanced
- **Estimated Time:** 16 hours
- **Target Audience:** Backend, distributed systems, and data engineers.
- **Prerequisites:** CRS-19, CRS-21
- **Expected Prior Knowledge:** Idempotency, replication, partial failures, and async workers.
- **Skills Gained:** Event-driven modeling, Kafka architecture, Delivery guarantees, Backpressure
- **Related Courses:** CRS-22, CRS-32
- **Next Recommended Course:** CRS-32

Compare task queues, pub/sub brokers (RabbitMQ), and append-only event logs (Kafka), mastering partitioning, offsets, delivery semantics, DLQs, and schema evolution.

### Measurable Learning Outcomes

1. Choose between point-to-point queues, pub/sub fan-out, and durable replayable event logs.
2. Explain why "exactly-once delivery" is usually impossible over networks and achieve effectively-once processing.
3. Design Kafka partitioning keys, consumer group scaling, DLQs, retry topics, and schema compatibility.

**Final Project / Capstone:** Architect an order-events pipeline (payments, inventory, emails, analytics) with partitioning, DLQ, and replay recovery.

### MOD-31-01: Messaging Semantics and Broker Internals

#### LES-119: Queues vs Pub/Sub vs Event Logs (RabbitMQ vs Kafka Internals)

- **Type:** `distributed` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-081, LES-088
- **Learning Objectives:** Compare destructive queue ACK removal (RabbitMQ) vs retained append-only log offsets (Kafka). Explain Kafka topics, partitions, replicas, ISRs, and sequential disk/zero-copy sendfile speed.
- **Concepts Covered:** Work queue, Pub/sub, Partitions & offsets, ISR, Consumer groups, Zero-copy
- **Practical Relevance:** Choosing the wrong broker breaks either replay needs or complex per-task routing.
- **Code / Demo:** Consumer lag calculation + partition key choice examples
- **Diagram:** Inline SVG: Topic partitions mapped to consumer group workers
- **Lab / Activity:** LAB-MQ-01 (browser-simulation: message-queue-lab.tsx)
- **Knowledge Check & Assessment:** 4 broker-fit scenarios
- **Interview Mapping:** distributed-systems: Kafka vs RabbitMQ; consumer group limit
- **Glossary Terms:** Consumer Group, Offset, ISR, Zero-Copy
- **Existing Repo Asset:** Browser lab `message-queue-lab`

#### LES-120: At-Most-Once, At-Least-Once, Effectively-Once, Ordering and DLQs

- **Type:** `distributed` | **Difficulty:** Advanced | **Est. Time:** 60 min | **Prereqs:** LES-119, LES-094
- **Learning Objectives:** Trace offset commit timing before vs after processing to see message loss vs duplication. Design poison-pill isolation using retry backoff topics and dead-letter queues (DLQs).
- **Concepts Covered:** Delivery guarantees, Per-key ordering, Idempotent consumers, DLQ, Head-of-line poison pill
- **Practical Relevance:** Prevents stalled consumers and duplicate emails/charges after crashes.
- **Code / Demo:** Idempotent consumer handler checking processed_event_ids
- **Diagram:** Inline SVG: Main topic -> retry topic -> DLQ replay loop
- **Lab / Activity:** LAB-MQ-01 (retry & DLQ fault toggles in message-queue-lab.tsx)
- **Knowledge Check & Assessment:** 4 offset-commit crash traces
- **Interview Mapping:** distributed-systems: exactly-once myth; DLQ strategy
- **Glossary Terms:** At-Least-Once, Dead-Letter Queue, Poison Pill
- **Existing Repo Asset:** Browser lab `message-queue-lab`

#### LES-121: Schema Evolution, Retention, Compaction and Stream Processing Intro

- **Type:** `distributed` | **Difficulty:** Advanced | **Est. Time:** 50 min | **Prereqs:** LES-120
- **Learning Objectives:** Apply backward/forward compatible Avro/Protobuf schema changes across independent teams. Contrast time-based retention against log compaction for changelog topics.
- **Concepts Covered:** Schema registry, Forward/backward compat, Log compaction, Tumbling/sliding windows, Watermarks intro
- **Practical Relevance:** Prevents one producer deploy from crashing 10 downstream consumers.
- **Code / Demo:** Compatible vs breaking schema diff table
- **Diagram:** Inline SVG: Log compaction collapsing duplicate keys to latest value
- **Lab / Activity:** Audit 4 schema edits for backward/forward safety
- **Knowledge Check & Assessment:** 3 event-time vs processing-time prompts
- **Interview Mapping:** data-engineering: event-time watermarks; schema evolution
- **Glossary Terms:** Log Compaction, Schema Registry, Watermark
- **Existing Repo Asset:** Planned (syllabus blueprint ready)
