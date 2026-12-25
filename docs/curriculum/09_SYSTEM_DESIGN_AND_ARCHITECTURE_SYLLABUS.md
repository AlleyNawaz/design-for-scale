# 09. System Design and Architecture Syllabus

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`

Covers HLD methodology, capacity estimation, LLD UML/object design, enterprise architectural styles/DDD/migrations, and all 25 core real-world case study syllabi (cross-mapped to the 40-item catalog).

**Scope:** DOM-14, DOM-22, DOM-23 | **Courses:** 5 | **Lessons:** 33 | **Estimated Time:** 102 hours

---
## CRS-23: High-Level System Design Methodology

- **Domain:** DOM-14 (System Design)
- **Difficulty:** Advanced
- **Estimated Time:** 18 hours
- **Target Audience:** Engineers designing production systems and preparing for HLD interviews.
- **Prerequisites:** CRS-05, CRS-15, CRS-20, CRS-21
- **Expected Prior Knowledge:** Little Law, caching, databases, APIs, load balancing, and replication.
- **Skills Gained:** Estimation, Requirement scoping, Bottleneck analysis, Trade-off defense
- **Related Courses:** CRS-37, CRS-38
- **Next Recommended Course:** CRS-24

Provide a repeatable engineering framework from ambiguous prompt to requirements, capacity math, APIs, schemas, HLD topology, bottlenecks, security, cost, and trade-offs.

### Measurable Learning Outcomes

1. Turn vague product requests into concrete functional and measurable non-functional requirements.
2. Estimate read/write QPS, storage growth, memory/cache footprint, and bandwidth accurately.
3. Identify single points of failure, bottlenecks, operational costs, and clear architectural trade-offs.

**Final Project / Capstone:** Produce a complete 8-step design spec inside the Design for Scale Workbench, export Markdown, and inject a node failure.

### MOD-23-01: Structured Architecture Design

#### LES-096: Scoping Functional, Non-Functional Requirements and Constraints

- **Type:** `system-design` | **Difficulty:** Intermediate | **Est. Time:** 45 min | **Prereqs:** LES-051
- **Learning Objectives:** Ask focused questions covering scale, latency SLOs, consistency, durability, and budget. Reject unnecessary complexity when simple single-node designs meet requirements.
- **Concepts Covered:** FR vs NFR, Read/write ratio, Consistency target, MVP vs hyperscale
- **Practical Relevance:** Prevents over-engineering 100 RPS systems with Kubernetes + Kafka + Cassandra.
- **Code / Demo:** Structured requirements intake template
- **Diagram:** Inline SVG: 8-step system design decision loop
- **Lab / Activity:** Scope 3 ambiguous prompts into crisp NFR tables
- **Knowledge Check & Assessment:** 3 scoping mistake checks
- **Interview Mapping:** high-level-design: first 5 minutes framework
- **Glossary Terms:** SLO, RPO, RTO
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-097: Back-of-the-Envelope Traffic, Storage, Cache and Bandwidth Estimation

- **Type:** `system-design` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-024, LES-096
- **Learning Objectives:** Convert DAU and peak ratios into average/peak QPS, 5-year storage, RAM cache, and egress Mbps/Gbps. Sanity-check estimates against single-node CPU/NIC/disk ceilings.
- **Concepts Covered:** Powers of 2/10, 86,400 ~ 10^5s, Replication multiplier, 80/20 cache sizing, Bandwidth math
- **Practical Relevance:** Anchors architecture choices in real math rather than buzzwords.
- **Code / Demo:** Annotated calculation worksheet for 50M DAU feed
- **Diagram:** Inline SVG: Traffic funnel from DAU -> RPS -> DB IOPS
- **Lab / Activity:** Workbench Capacity Estimator exercise
- **Knowledge Check & Assessment:** 3 estimation sanity checks
- **Interview Mapping:** high-level-design: quick QPS/storage math
- **Glossary Terms:** QPS, Egress Bandwidth, Replication Factor
- **Existing Repo Asset:** Level 4 lesson `estimation-littles-law`

#### LES-098: Service Boundaries, Data Flow Paths, Bottlenecks and Trade-Offs

- **Type:** `system-design` | **Difficulty:** Advanced | **Est. Time:** 65 min | **Prereqs:** LES-097, LES-088
- **Learning Objectives:** Trace separate read and write paths across edge, app, cache, queue, and database tiers. Pinpoint SPOFs, hot keys, fan-out spikes, cost drivers, and articulate "why A over B".
- **Concepts Covered:** Read/write path separation, SPOF elimination, Cost optimization, Evolutionary architecture
- **Practical Relevance:** What distinguishes senior architectural judgment from box-drawing.
- **Code / Demo:** Trade-off matrix comparing 2 candidate architectures
- **Diagram:** Inline SVG: End-to-end topology highlighting bottleneck red paths
- **Lab / Activity:** Break-It Fault Injector lab in Workbench Playground
- **Knowledge Check & Assessment:** 3 failure-mode review exercises
- **Interview Mapping:** high-level-design: defending trade-offs
- **Glossary Terms:** SPOF, Fan-Out, Trade-Off Matrix
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-24: Low-Level Object and Component Design (LLD)

- **Domain:** DOM-14 (System Design)
- **Difficulty:** Intermediate
- **Estimated Time:** 16 hours
- **Target Audience:** Developers preparing for machine-coding and LLD interviews.
- **Prerequisites:** CRS-06, CRS-11
- **Expected Prior Knowledge:** SOLID, design patterns, data structures, and concurrency basics.
- **Skills Gained:** Class modeling, UML diagrams, Concurrency safety, Extensible APIs
- **Related Courses:** CRS-11, CRS-36
- **Next Recommended Course:** CRS-25

Apply UML class/sequence diagrams, state machines, interfaces, concurrency safety, and extensibility to classic LLD systems.

### Measurable Learning Outcomes

1. Decompose object models cleanly with clear invariants, ownership, and interfaces.
2. Diagram class relationships and call sequences using readable UML conventions.
3. Design thread-safe, extensible components tested against new feature variations.

**Final Project / Capstone:** Implement a thread-safe Ticket/Parking reservation engine supporting swappable pricing and spot-allocation strategies.

### MOD-24-01: Modeling and Classic LLD Systems

#### LES-099: UML Class Diagrams, Sequence Diagrams, Interfaces and State Machines

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-050
- **Learning Objectives:** Distinguish association, aggregation, composition, and inheritance cleanly in UML. Model critical multi-step concurrency flows with sequence diagrams and transition guards.
- **Concepts Covered:** UML class/sequence, Contract interfaces, Invariants, Entity vs value object
- **Practical Relevance:** Communicates design intent quickly before writing hundreds of lines of code.
- **Code / Demo:** Mermaid class + sequence diagram source examples
- **Diagram:** Mermaid: Reservation hold-confirm-expire state & sequence
- **Lab / Activity:** Draw UML model for an ATM withdrawal flow
- **Knowledge Check & Assessment:** 3 relationship-type identifications
- **Interview Mapping:** low-level-design: value object vs entity
- **Glossary Terms:** UML, Value Object, Invariant
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-100: LLD Walkthrough: Parking Lot, Elevator Scheduler and LRU/TTL Cache

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-027, LES-099
- **Learning Objectives:** Apply Strategy for pricing/elevator dispatch and doubly-linked list + hash map for LRU. Handle concurrent spot claims and TTL expiration without deadlocks or leaks.
- **Concepts Covered:** Allocation strategy, Thread-safe locking, Lazy vs active expiry, Extensibility
- **Practical Relevance:** Teaches clean OOP modeling under strict time constraints.
- **Code / Demo:** Clean TypeScript interfaces + LRU/TTL cache snippet
- **Diagram:** Inline SVG: ParkingLot -> Floor -> Spot + Strategy plug-ins
- **Lab / Activity:** Extend Parking Lot with EV charging pricing strategy
- **Knowledge Check & Assessment:** 3 concurrency race checks
- **Interview Mapping:** low-level-design: parking lot; elevator; LRU cache
- **Glossary Terms:** TTL, Strategy Pattern
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-101: LLD Walkthrough: Rate Limiter, Logger, Splitwise and Booking Engine

- **Type:** `programming` | **Difficulty:** Advanced | **Est. Time:** 70 min | **Prereqs:** LES-086, LES-100
- **Learning Objectives:** Design pluggable rate-limiters, async structured loggers, and debt-simplification graphs. Model temporary seat holds with expiry timers and atomic confirm transitions.
- **Concepts Covered:** Hold-TTL reservation, Sink/formatter pipeline, Min-cash-flow heuristic, Testable clocks
- **Practical Relevance:** Mirrors real reusable libraries built inside backend platforms.
- **Code / Demo:** Injected Clock interface + SeatHoldManager transition snippet
- **Diagram:** Inline SVG: Hold -> Confirm vs Timeout -> Release flow
- **Lab / Activity:** Write unit tests using a fake clock for seat hold expiry
- **Knowledge Check & Assessment:** 3 extensibility change prompts
- **Interview Mapping:** low-level-design: booking hold; splitwise; rate limiter
- **Glossary Terms:** Fake Clock, Seat Hold, Sink Pipeline
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-36: Architectural Styles, DDD and Enterprise System Evolution

- **Domain:** DOM-22 (Software Architecture and Enterprise Systems)
- **Difficulty:** Expert
- **Estimated Time:** 16 hours
- **Target Audience:** Senior, Staff, and Principal engineer candidates.
- **Prerequisites:** CRS-22, CRS-23, CRS-27
- **Expected Prior Knowledge:** Distributed systems, APIs, CI/CD, and system design trade-offs.
- **Skills Gained:** Architectural judgment, DDD boundaries, Migration planning, Governance
- **Related Courses:** CRS-39
- **Next Recommended Course:** CRS-37

Compare monoliths, modular monoliths, microservices, SOA, layered/hexagonal/clean architecture, DDD, API gateways, service meshes, and strangler migrations.

### Measurable Learning Outcomes

1. Decide honestly when a modular monolith beats microservices (Conway Law and ops tax).
2. Define DDD bounded contexts, aggregates, and domain events preventing distributed tangles.
3. Execute safe legacy modernizations via Strangler Fig, dual writes, and dark launches.

**Final Project / Capstone:** Write an RFC evaluating modular monolith vs microservice extraction for a growing checkout domain.

### MOD-36-01: Styles, Boundaries and Modernization

#### LES-131: Monoliths, Modular Monoliths, Microservices, SOA and Hexagonal Architecture

- **Type:** `architecture` | **Difficulty:** Advanced | **Est. Time:** 60 min | **Prereqs:** LES-046, LES-098
- **Learning Objectives:** Weigh deployment independence against network latency, distributed tracing, and team overhead. Isolate core domain logic from DB/HTTP frameworks via ports and adapters (Hexagonal/Clean).
- **Concepts Covered:** Modular monolith, Distributed monolith trap, Conway Law, Ports & adapters, API Gateway/Service mesh
- **Practical Relevance:** Prevents premature microservices rewrites that stall small teams for months.
- **Code / Demo:** Folder boundary comparison: tangled MVC vs modular ports/adapters
- **Diagram:** Inline SVG: Hexagonal core surrounded by HTTP/DB/Queue adapters
- **Lab / Activity:** Decide monolith vs microservice for 3 org-size scenarios
- **Knowledge Check & Assessment:** 3 service-boundary smell checks
- **Interview Mapping:** high-level-design: monolith vs microservices
- **Glossary Terms:** Modular Monolith, Conway Law, Hexagonal Architecture
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-132: Domain-Driven Design (Bounded Contexts, Aggregates, Events) and Legacy Migration

- **Type:** `architecture` | **Difficulty:** Expert | **Est. Time:** 65 min | **Prereqs:** LES-131, LES-094
- **Learning Objectives:** Separate colliding terms (e.g., Account in Billing vs Auth) into clean bounded contexts. Plan low-risk legacy rewrites using Strangler Fig, anti-corruption layers, and shadow traffic.
- **Concepts Covered:** Ubiquitous language, Bounded context, Aggregate root, Anti-corruption layer, Strangler Fig
- **Practical Relevance:** Enables incremental modernization without risky big-bang cutovers.
- **Code / Demo:** Shadow-read diff verification checklist
- **Diagram:** Inline SVG: Proxy gradually shifting routes from legacy monolith to new service
- **Lab / Activity:** Draft a 4-phase Strangler Fig extraction plan
- **Knowledge Check & Assessment:** 3 big-bang rewrite risks
- **Interview Mapping:** behavioral-leadership: migrating legacy systems; DDD
- **Glossary Terms:** Bounded Context, Aggregate, Strangler Fig
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-37: Core Web, Storage, Social and Messaging Case Studies (12 Systems)

- **Domain:** DOM-23 (Real-World System Design Case Studies)
- **Difficulty:** Advanced
- **Estimated Time:** 24 hours
- **Target Audience:** System design learners practicing foundational-to-core production architectures.
- **Prerequisites:** CRS-23, CRS-31
- **Expected Prior Knowledge:** Capacity math, caching, SQL/NoSQL, replication, queues, and APIs.
- **Skills Gained:** End-to-end HLD, Scaling trade-offs, Failure handling
- **Related Courses:** CRS-38
- **Next Recommended Course:** CRS-38

Structured case-study syllabus for the first 12 required systems (URL Shortener through Netflix-like streaming). Maps directly onto existing catalog IDs and deep guides.

### Measurable Learning Outcomes

1. Produce end-to-end designs covering requirements, math, APIs, schemas, read/write paths, failures, and trade-offs for 12 core platforms.

**Final Project / Capstone:** Complete 3 mock timed 45-minute designs from this track with written self-rubric scores.

### MOD-37-01: Utility, Rate Control and Storage Systems (Cases 1-6)

#### LES-133: Case Study 01: URL Shortener (Base62, Redirect Caching & Analytics)

- **Type:** `case-study` | **Difficulty:** Beginner | **Est. Time:** 60 min | **Prereqs:** LES-097, LES-021
- **Learning Objectives:** Size keyspace/collisions and design 301 vs 302 redirect caching trade-offs.
- **Concepts Covered:** Base62, KGS/counter, Read-heavy cache, Async click log
- **Practical Relevance:** Classic baseline HLD exercise (catalog p-1).
- **Code / Demo:** API + schema contract spec
- **Diagram:** Workbench preset + HLD flow
- **Lab / Activity:** deep-url-shortener
- **Knowledge Check & Assessment:** Full 13-part rubric review
- **Interview Mapping:** high-level-design: p-1
- **Glossary Terms:** Base62, 301 vs 302
- **Existing Repo Asset:** Deep case `deep-url-shortener`

#### LES-134: Case Study 02: Pastebin (Text Blobs, Expiration & Access Control)

- **Type:** `case-study` | **Difficulty:** Beginner | **Est. Time:** 55 min | **Prereqs:** LES-133
- **Learning Objectives:** Separate metadata DB from object storage blobs and design lazy/active TTL cleanup.
- **Concepts Covered:** Object storage, Key generation, TTL garbage collection
- **Practical Relevance:** Introduces hybrid metadata + blob design (catalog p-2).
- **Code / Demo:** Metadata DDL + API contract
- **Diagram:** HLD metadata vs blob flow
- **Lab / Activity:** Written design exercise
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-2
- **Glossary Terms:** Blob Storage, TTL
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-135: Case Study 03: Distributed Rate Limiter (Edge Placement & Atomicity)

- **Type:** `case-study` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-086, LES-090
- **Learning Objectives:** Design Lua/atomic Redis limiters balancing fail-open vs fail-closed outage behavior.
- **Concepts Covered:** Token bucket, Redis race safety, Edge sync, Fail-open
- **Practical Relevance:** Protects APIs from abuse and storms (catalog p-3).
- **Code / Demo:** Atomic token bucket pseudocode
- **Diagram:** Workbench preset + Redis Lua flow
- **Lab / Activity:** deep-rate-limiter + rate-limiter-lab
- **Knowledge Check & Assessment:** Full 13-part rubric review
- **Interview Mapping:** high-level-design: p-3
- **Glossary Terms:** Fail-Open, Atomic Lua
- **Existing Repo Asset:** Deep case `deep-rate-limiter`

#### LES-136: Case Study 04: Notification Platform (Multi-Channel Fanout & Retries)

- **Type:** `case-study` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-120
- **Learning Objectives:** Isolate push/SMS/email workers, user preferences, rate caps, and deduplication.
- **Concepts Covered:** Channel isolation, Priority queues, DLQ, Idempotency
- **Practical Relevance:** Teaches reliable async fan-out (catalog p-4).
- **Code / Demo:** Notification event schema
- **Diagram:** Multi-channel queue fanout
- **Lab / Activity:** deep-notification
- **Knowledge Check & Assessment:** Full 13-part rubric review
- **Interview Mapping:** high-level-design: p-4
- **Glossary Terms:** Fan-Out, Dead-Letter Queue
- **Existing Repo Asset:** Deep case `deep-notification`

#### LES-137: Case Study 05: File Storage Service (Chunking, Hashing & Resume)

- **Type:** `case-study` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-081, LES-066
- **Learning Objectives:** Split large files into content-addressed chunks supporting resume and deduplication.
- **Concepts Covered:** Chunking, SHA-256 dedupe, Resumable upload, Metadata sync
- **Practical Relevance:** Foundation for media and backup platforms (catalog p-5).
- **Code / Demo:** Chunk manifest schema
- **Diagram:** Client chunker -> API -> Object store
- **Lab / Activity:** Written upload resume flow
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-5
- **Glossary Terms:** Content Addressing, Deduplication
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-138: Case Study 06: Cloud Drive Sync Engine (Dropbox-like Deltas & Conflicts)

- **Type:** `case-study` | **Difficulty:** Advanced | **Est. Time:** 70 min | **Prereqs:** LES-137
- **Learning Objectives:** Sync block deltas across offline devices and resolve concurrent edit conflicts without data loss.
- **Concepts Covered:** Block sync, Conflict copies, Long-poll/watch, Delta compression
- **Practical Relevance:** Adds stateful client sync (catalog p-24).
- **Code / Demo:** Sync cursor API spec
- **Diagram:** Block store + watcher notification flow
- **Lab / Activity:** Written conflict resolution trace
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-24
- **Glossary Terms:** Delta Sync, Conflict Copy
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-37-02: Social, Messaging, Geospatial and Video (Cases 7-12)

#### LES-139: Case Study 07: Social Media Feed (Fan-Out on Write vs Read & Celebrity Skew)

- **Type:** `case-study` | **Difficulty:** Advanced | **Est. Time:** 70 min | **Prereqs:** LES-080, LES-119
- **Learning Objectives:** Combine push timeline caching for normal users with pull merge for celebrity accounts.
- **Concepts Covered:** Hybrid fan-out, Hot celebrity key, Ranking pipeline
- **Practical Relevance:** Teaches skewed social graph trade-offs (catalog p-6/p-35).
- **Code / Demo:** Timeline merge pseudocode
- **Diagram:** Push vs Pull hybrid diagram
- **Lab / Activity:** Written fan-out math check
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: feed fanout
- **Glossary Terms:** Hybrid Fan-Out
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-140: Case Study 08: Instagram-like Photo Sharing Platform (Media + Feed)

- **Type:** `case-study` | **Difficulty:** Advanced | **Est. Time:** 70 min | **Prereqs:** LES-139, LES-075
- **Learning Objectives:** Handle multi-resolution image transcoding, CDN caching, likes counters, and feeds.
- **Concepts Covered:** Transcoding pipeline, Sharded counters, CDN edge
- **Practical Relevance:** Combines blob media + social graph (catalog p-6).
- **Code / Demo:** Post/follow/feed schemas
- **Diagram:** Upload -> Transcode -> CDN + Feed
- **Lab / Activity:** Written shard counter design
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-6
- **Glossary Terms:** Sharded Counter
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-141: Case Study 09: WhatsApp-like Messaging Platform (1:1, Groups, Presence)

- **Type:** `case-study` | **Difficulty:** Advanced | **Est. Time:** 75 min | **Prereqs:** LES-073, LES-065
- **Learning Objectives:** Design sticky WebSocket gateways, per-chat ordering, delivery receipts, and offline queues.
- **Concepts Covered:** Session routing, Sent/delivered/read, Group fan-out cap, E2EE note
- **Practical Relevance:** Core real-time stateful architecture (catalog p-7).
- **Code / Demo:** Message ACK state schema
- **Diagram:** Chat gateway + session registry + inbox
- **Lab / Activity:** deep-whatsapp
- **Knowledge Check & Assessment:** Full 13-part rubric review
- **Interview Mapping:** high-level-design: p-7
- **Glossary Terms:** Presence, E2EE
- **Existing Repo Asset:** Deep case `deep-whatsapp`

#### LES-142: Case Study 10: Uber-like Ride-Hailing Platform (Location + Dispatch)

- **Type:** `case-study` | **Difficulty:** Advanced | **Est. Time:** 75 min | **Prereqs:** LES-125, LES-141
- **Learning Objectives:** Ingest high-frequency driver GPS pings, index nearby candidates, and assign atomic ride matches.
- **Concepts Covered:** Geohash/H3 updates, ETA service, Atomic trip lock
- **Practical Relevance:** Geospatial + real-time matching (catalog p-8/p-20).
- **Code / Demo:** Trip state machine & geo update API
- **Diagram:** Driver ping -> Geo index -> Dispatch -> Trip DB
- **Lab / Activity:** deep-uber
- **Knowledge Check & Assessment:** Full 13-part rubric review
- **Interview Mapping:** high-level-design: p-8
- **Glossary Terms:** Dispatch Lock, ETA
- **Existing Repo Asset:** Deep case `deep-uber`

#### LES-143: Case Study 11: YouTube-like Video Platform (Upload, Transcode & Metadata)

- **Type:** `case-study` | **Difficulty:** Advanced | **Est. Time:** 75 min | **Prereqs:** LES-075, LES-137
- **Learning Objectives:** Design chunked uploads, DAG transcoding into ABR chunks (HLS/DASH), and view-count aggregation.
- **Concepts Covered:** DAG transcode, HLS/DASH ABR, CDN caching, Eventual view counts
- **Practical Relevance:** Heavy async media pipeline (catalog p-9).
- **Code / Demo:** Transcode job DAG schema
- **Diagram:** Upload -> Segment/Transcode -> Object/CDN
- **Lab / Activity:** Written ABR storage math
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-9
- **Glossary Terms:** ABR Streaming, HLS
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-144: Case Study 12: Netflix-like Streaming Platform (Playback, Open Connect & Resiliency)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 75 min | **Prereqs:** LES-143, LES-095
- **Learning Objectives:** Design personalized catalog resilience, DRM license flow, and ISP-edge CDN steering.
- **Concepts Covered:** Edge PoP steering, DRM/signed URLs, Graceful fallback UI, Multi-region chaos
- **Practical Relevance:** Global scale streaming resiliency (catalog p-13).
- **Code / Demo:** Playback manifest/steering contract
- **Diagram:** Workbench preset + multi-CDN flow
- **Lab / Activity:** deep-video-streaming
- **Knowledge Check & Assessment:** Full 13-part rubric review
- **Interview Mapping:** high-level-design: p-13
- **Glossary Terms:** DRM, Open Connect
- **Existing Repo Asset:** Deep case `deep-video-streaming`

---

## CRS-38: Commerce, Collaborative, Distributed Data, AI and Platform Case Studies (13 Systems)

- **Domain:** DOM-23 (Real-World System Design Case Studies)
- **Difficulty:** Expert
- **Estimated Time:** 28 hours
- **Target Audience:** Senior, Staff, and Architect candidates mastering high-stakes systems.
- **Prerequisites:** CRS-22, CRS-33, CRS-35, CRS-37
- **Expected Prior Knowledge:** Transactions/locks, Raft, Sagas, search, RAG, and streaming.
- **Skills Gained:** Financial correctness, Collaborative sync, Observability & CDN scale
- **Related Courses:** CRS-36, CRS-39
- **Next Recommended Course:** CRS-39

Syllabus specifications for core systems 13 through 25 (E-Commerce through Global CDN), cross-mapped to the 40-item catalog.

### Measurable Learning Outcomes

1. Solve high-consistency commerce, collaborative editing, storage engine, analytics, and AI platform designs with concrete failure defenses.

**Final Project / Capstone:** Defend one full architecture spec under simulated interviewer follow-up fault injections.

### MOD-38-01: Commerce, Booking, Collab, Search and DBs (Cases 13-19)

#### LES-145: Case Study 13: E-Commerce Platform (Catalog, Cart, Inventory & Orders)

- **Type:** `case-study` | **Difficulty:** Advanced | **Est. Time:** 75 min | **Prereqs:** LES-062, LES-094
- **Learning Objectives:** Prevent overselling during flash sales while keeping catalog browsing fast via caching/search.
- **Concepts Covered:** Hot SKU contention, Inventory reserve TTL, Saga checkout
- **Practical Relevance:** Balances read scale with strict order integrity (catalog p-11/p-38).
- **Code / Demo:** Inventory reservation SQL check
- **Diagram:** Browse vs Checkout split path
- **Lab / Activity:** deep-ecommerce
- **Knowledge Check & Assessment:** Full 13-part rubric review
- **Interview Mapping:** high-level-design: p-11
- **Glossary Terms:** Inventory Hold
- **Existing Repo Asset:** Deep case `deep-ecommerce`

#### LES-146: Case Study 14: Ticket Booking Platform (Virtual Queue & Seat Locking)

- **Type:** `case-study` | **Difficulty:** Advanced | **Est. Time:** 70 min | **Prereqs:** LES-145, LES-101
- **Learning Objectives:** Absorb concert-drop spikes with a virtual waiting room and atomic seat holds.
- **Concepts Covered:** Waiting room token, Optimistic vs pessimistic lock, Seat-map cache
- **Practical Relevance:** Extreme flash-crowd concurrency (catalog p-10/p-34).
- **Code / Demo:** Conditional UPDATE seat lock
- **Diagram:** Waiting queue -> Seat API -> Payment
- **Lab / Activity:** Written spike-load trace
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-10
- **Glossary Terms:** Virtual Waiting Room
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-147: Case Study 15: Google Docs Collaborative Editor (OT vs CRDT & Snapshots)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 75 min | **Prereqs:** LES-091, LES-141
- **Learning Objectives:** Compare OT central server ordering vs CRDT commutative merges and compact snapshots.
- **Concepts Covered:** OT vs CRDT, Cursor presence, Op log compaction, Offline reconnect
- **Practical Relevance:** Real-time concurrent state convergence (catalog p-12).
- **Code / Demo:** Sequence op payload structure
- **Diagram:** Client op log <-> Collab coordinator <-> Snapshot store
- **Lab / Activity:** Trace concurrent insert convergence
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-12
- **Glossary Terms:** OT, CRDT
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-148: Case Study 16: Web Search Engine (Crawler, Indexer & Ranked Serving)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 75 min | **Prereqs:** LES-124
- **Learning Objectives:** Design polite distributed crawling, dedupe, sharded inverted index build, and fast scatter-gather ranking.
- **Concepts Covered:** Politeness frontier, SimHash dedupe, Tiered index, Snippet cache
- **Practical Relevance:** Large-scale indexing & IR architecture (catalog p-14/p-23).
- **Code / Demo:** Frontier queue + postings shard sketch
- **Diagram:** Crawler -> Parser -> Indexer -> Query Aggregator
- **Lab / Activity:** Written crawl-rate storage math
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-14
- **Glossary Terms:** URL Frontier, SimHash
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-149: Case Study 17: Distributed Key-Value Database (Ring, WAL, Quorums & Repair)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 75 min | **Prereqs:** LES-061, LES-090, LES-092
- **Learning Objectives:** Combine consistent hashing, sloppy quorums, LSM nodes, Merkle anti-entropy, and gossip failure detection.
- **Concepts Covered:** Vnodes, Hinted handoff, SSTable node engine, Merkle tree sync
- **Practical Relevance:** Unifies storage & distributed systems (catalog p-15/p-27).
- **Code / Demo:** Coordinator PUT/GET quorum flow
- **Diagram:** Coordinator -> Hash ring replicas -> LSM local store
- **Lab / Activity:** Written node-replacement recovery trace
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-15
- **Glossary Terms:** Hinted Handoff, Anti-Entropy
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-150: Case Study 18: Payment Processing Platform (Idempotency, PSPs & Reconciliation)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 75 min | **Prereqs:** LES-086, LES-094
- **Learning Objectives:** Guarantee zero double charges across flaky third-party PSPs with outbox + daily reconciliation.
- **Concepts Covered:** State machine, Idempotency, Webhook verification, Reconciliation ledger
- **Practical Relevance:** Mission-critical financial correctness (catalog p-17).
- **Code / Demo:** Payment transition table DDL
- **Diagram:** Client -> Payment API -> Ledger + PSP + Recon
- **Lab / Activity:** Trace timeout during PSP capture
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-17
- **Glossary Terms:** Reconciliation, PSP
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-151: Case Study 19: Banking Transaction Platform (Double-Entry Ledger & Isolation)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 75 min | **Prereqs:** LES-150, LES-062
- **Learning Objectives:** Design immutable double-entry postings, ordered account locking, and auditable corrections via reversal entries.
- **Concepts Covered:** Double-entry accounting, Immutability, Deadlock avoidance, Regulatory audit
- **Practical Relevance:** Balances sum-to-zero invariants strictly (catalog p-18/p-19).
- **Code / Demo:** Debit/credit ledger posting transaction SQL
- **Diagram:** Transfer -> Immutable ledger entries -> Balance view
- **Lab / Activity:** Trace reversal entry vs destructive UPDATE
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-18
- **Glossary Terms:** Double-Entry Ledger
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-38-02: Delivery, AI, Analytics, Observability, SaaS and CDN (Cases 20-25)

#### LES-152: Case Study 20: Food Delivery Platform (3-Sided Marketplace & Order Tracking)

- **Type:** `case-study` | **Difficulty:** Advanced | **Est. Time:** 70 min | **Prereqs:** LES-142
- **Learning Objectives:** Coordinate customer, restaurant prep time, and courier routing with live ETA updates.
- **Concepts Covered:** 3-sided state machine, Prep-time prediction, Dispatch batching
- **Practical Relevance:** Multi-actor workflow orchestration (catalog p-21).
- **Code / Demo:** Order/kitchen/courier event table
- **Diagram:** Customer/Kitchen/Courier event loop
- **Lab / Activity:** Written late-kitchen reroute scenario
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-21
- **Glossary Terms:** Dispatch Batching
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-153: Case Study 21: ChatGPT-like AI Platform (Gateway, Streaming, KV Serving & RAG)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 75 min | **Prereqs:** LES-128, LES-129, LES-130
- **Learning Objectives:** Design token-budget rate limiting, SSE streaming, GPU pool routing, conversation history, and safety filters.
- **Concepts Covered:** Token-based quotas, Prefill/decode pools, SSE streaming, Safety guardrails
- **Practical Relevance:** Flagship modern AI system design (catalog p-16/p-37).
- **Code / Demo:** Streaming completion + quota contract
- **Diagram:** Gateway -> Guardrail -> Router -> GPU Pool + History
- **Lab / Activity:** deep-ai-rag
- **Knowledge Check & Assessment:** Full 13-part rubric review
- **Interview Mapping:** high-level-design: p-16
- **Glossary Terms:** Token Quota, Prefill Pool
- **Existing Repo Asset:** Deep case `deep-ai-rag`

#### LES-154: Case Study 22: Real-Time Analytics Platform (Streaming Windows & OLAP Serving)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 70 min | **Prereqs:** LES-121, LES-122
- **Learning Objectives:** Ingest high-volume click/metric events through Kafka, stream aggregation, and low-latency OLAP cubes.
- **Concepts Covered:** Lambda vs Kappa, Window aggregation, Late events, Rollups
- **Practical Relevance:** Powers dashboards and fraud signals (catalog p-36).
- **Code / Demo:** Event rollup aggregation sketch
- **Diagram:** Events -> Kafka -> Stream Proc -> OLAP -> UI
- **Lab / Activity:** Written late-event handling choice
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-36
- **Glossary Terms:** Kappa Architecture
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-155: Case Study 23: Logging and Monitoring Platform (Ingest, Index, Alert & Retention)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 75 min | **Prereqs:** LES-111, LES-124
- **Learning Objectives:** Separate hot log search from cold object retention and evaluate alerts reliably without overload.
- **Concepts Covered:** Agent batching, Cardinality limits, Hot/warm/cold tiers, Rule evaluator
- **Practical Relevance:** Internal observability backbone (catalog p-26).
- **Code / Demo:** Tiered retention policy config
- **Diagram:** Agents -> Ingest -> Hot Index / Cold S3 + Alerting
- **Lab / Activity:** Written retention-cost estimate
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-26
- **Glossary Terms:** Hot-Warm-Cold Tiering
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-156: Case Study 24: Multi-Tenant SaaS Platform (Isolation, Noisy Neighbors & Billing)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 70 min | **Prereqs:** LES-064, LES-086, LES-103
- **Learning Objectives:** Choose silo, bridge, or pool tenant isolation, prevent noisy neighbors, and meter usage accurately.
- **Concepts Covered:** Tenant RLS, Per-tenant rate limit, Sharding by tier, Usage metering
- **Practical Relevance:** Core B2B SaaS architecture (catalog p-33).
- **Code / Demo:** RLS tenant scoping + quota table
- **Diagram:** Silo vs Bridge vs Pool isolation comparison
- **Lab / Activity:** Pick isolation tier for enterprise vs free tenants
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: p-33
- **Glossary Terms:** Noisy Neighbor, Silo Isolation
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-157: Case Study 25: Global Content Delivery Platform (Anycast, PoPs & Cache Purge)

- **Type:** `case-study` | **Difficulty:** Expert | **Est. Time:** 70 min | **Prereqs:** LES-075, LES-069
- **Learning Objectives:** Route users via Anycast/GeoDNS to healthy edge PoPs, collapse origin thundering herds, and propagate purges fast.
- **Concepts Covered:** Anycast BGP, Request collapsing, Surrogate keys, Fast purge bus
- **Practical Relevance:** Global edge delivery mechanics (catalog p-13/p-30).
- **Code / Demo:** Surrogate-key purge propagation sketch
- **Diagram:** User -> Anycast PoP -> Origin Shield -> Origin
- **Lab / Activity:** Written PoP failover routing check
- **Knowledge Check & Assessment:** Self-rubric checklist
- **Interview Mapping:** high-level-design: CDN internals
- **Glossary Terms:** Surrogate Key, Request Collapsing
- **Existing Repo Asset:** Planned (syllabus blueprint ready)
