# 02. Curriculum Coverage Audit: Design for Scale

Audit date: 2026-12-25
Source inspected: `src/data/curriculum/*`, `src/data/roadmap/*`, `src/data/case-studies-deep.ts`, `src/components/labs/*`, `src/data/qbank/shards/*`

---

## 1. Educational Depth Scale Used

- **Level 0 (Empty):** Title, link, or metadata only.
- **Level 1 (Superficial):** Short blurb without real teaching.
- **Level 2 (Basic):** Core concept explained, missing internals/examples/exercises.
- **Level 3 (Substantial):** Clear explanations, examples, and practical code or lab.
- **Level 4 (University quality):** Complete beginner-to-technical explanation, internal mechanics, worked numerical example, SVG diagram, executable code + expected output, misconceptions, mistakes, solvable exercise, 5+ quiz questions, 5+ interview prompts, and supplementary references.

---

## 2. Exact Verified Coverage Statistics

- **Authored Level 4 lessons:** `13` (5 Foundations + 8 Systems), validated by `src/domain/content-audit.ts` with `0` missing fields (`13` SVG diagrams, `13` worked examples, `13` exercises, `65` quiz questions, `65` lesson interview prompts, `>= 2` references per lesson).
- **Indexed raw roadmap topic strings (27 sections):** `1,595` (mostly Level 0 syllabus titles unless paired with one of the 13 lessons).
- **Deep System Design Case Studies:** `8 / 40` (Level 3 to 4: full capacity math, APIs, SQL/NoSQL schemas, read/write paths, failures, security, observability, trade-offs). Remaining `32 / 40` are Level 0 catalog prompts.
- **Interactive Engineering Labs:** `12` functional client-side simulations.
- **External references inside lessons:** All 13 lessons teach core concepts internally and keep external references strictly supplementary (no lesson is external-links-only).

---

## 3. Domain-by-Domain Audit (All 27 Required Areas)

| # | Required Domain | Existing Authored Lesson(s) | Depth | Existing Lab(s) | QBank Published | Major Missing Teaching Content |
| --- | --- | --- | --- | --- | ---: | --- |
| 1 | Computer Architecture | `cpu-memory-storage` | Level 4 (1 lesson) | CPU Cycle & Two's Complement | 5 | Pipelining, branch prediction, IEEE 754, logic gates, DMA, NUMA, GPU architecture |
| 2 | Operating Systems | `processes-threads-virtual-memory` | Level 4 (1 lesson) | OS Scheduling & Deadlock | 6 | File systems/inodes, IPC (pipes/sockets), Linux commands, shell scripting, namespaces/cgroups deep lesson |
| 3 | Data Structures and Algorithms | None dedicated | Level 0 | Hash Table & Binary Search | 6 | Complete course modules: arrays, linked lists, trees, AVL/RB, heaps, tries, graphs, DP, sorting, complexity |
| 4 | Programming Fundamentals | None dedicated | Level 0 | None | 3 | Variables, recursion, pointers, stack/heap, compilation/linking, async event loops, error handling |
| 5 | Programming Languages | None dedicated | Level 0 | None | (shared w/ #4) | Static vs dynamic typing, GC deep dive, generics, closures, runtime internals |
| 6 | Object-Oriented Programming | None dedicated | Level 0 | None | 3 | Encapsulation, abstraction, inheritance, polymorphism, composition, SOLID full lessons |
| 7 | Software Engineering | `writing-rfcs-and-adrs` | Level 4 (1 lesson) | None | (shared w/ #8) | Testing pyramid, debugging, profiling, refactoring, clean/hexagonal architecture, DDD |
| 8 | Design Patterns | None dedicated | Level 0 | None | 3 | Creational, structural, and behavioral patterns with real backend code and pitfalls |
| 9 | Database Management Systems | `acid-mvcc-isolation` | Level 4 (1 lesson) | B-Tree & ACID | 5 | Relational model, ER modeling, normalization (1NF to BCNF), schema design, keys/constraints |
| 10 | SQL and Database Internals | `btree-lsm-indexes` | Level 4 (1 lesson) | B-Tree & ACID | (shared w/ #9) | Full SQL course (JOINs, CTEs, window functions), query planning, WAL recovery, buffer pool |
| 11 | NoSQL and Storage Systems | None dedicated | Level 0 | None | 0 dedicated | Key-value, document, wide-column, graph, time-series, search, vector DB comparison lessons |
| 12 | Computer Networking | `life-of-a-web-request` | Level 4 (1 lesson) | CIDR/TCP, Request/TLS | 4 | OSI/TCP-IP deep lessons, IPv6, NAT/ARP/DHCP, routing, congestion control, WebSockets/SSE |
| 13 | Web Fundamentals | `life-of-a-web-request` | Level 3 | Request/TLS | (shared w/ #14) | Browser rendering, DOM, storage, cookies, Same-Origin Policy, CORS, CSRF, XSS |
| 14 | Backend Engineering | `load-balancing-scaling` | Level 4 (1 lesson) | Load Balancer | 3 | Auth/sessions/OAuth/OIDC/JWT, middleware, background jobs, file uploads, streaming, logging |
| 15 | API Engineering | `api-idempotency-rate-limiting` | Level 4 (1 lesson) | Rate Limiter/Circuit Breaker | 3 | REST contracts, GraphQL, gRPC, versioning, cursor pagination, webhooks, OpenAPI |
| 16 | Distributed Systems | `replication-quorums-cap`, `consensus-raft-split-brain` | Level 4 (2 lessons) | Consistent Hashing, Quorum/CAP, Queue | 4 | Logical/vector clocks, 2PC/3PC/Sagas, outbox/inbox, gossip, leaderless repair, CRDTs |
| 17 | High-Level System Design | `estimation-littles-law` + 8 deep case guides | Level 3 to 4 | Topology Playground + Fault Injectors | 3 | Remaining 32 case study guides (Google Search, Dropbox, Stripe Ledger, Twitter, Ticketmaster, etc.) |
| 18 | Low-Level System Design | None dedicated | Level 0 | None | 3 | Parking lot, elevator, LRU, rate limiter, cache, logger, splitwise, booking engine LLD lessons |
| 19 | Scalability and Performance | `caching-eviction-stampedes` | Level 4 (1 lesson) | Caching, Load Balancer | (shared w/ #14) | CDN internals, connection pools, hot keys/partitions, tail latency amplification, profiling |
| 20 | Cloud Computing | None dedicated | Level 0 | None | 3 | IaaS/PaaS/SaaS, regions/AZs, VPC networking, IAM, object storage, serverless trade-offs |
| 21 | DevOps | None dedicated | Level 0 | None | (shared w/ #20) | Docker internals, Kubernetes objects/scheduling, CI/CD, IaC, blue-green/canary |
| 22 | Platform Engineering | None dedicated | Level 0 | None | 0 dedicated | Internal developer platforms, golden paths, self-service infra, secret distribution |
| 23 | Site Reliability Engineering | None dedicated | Level 0 | Fault Injectors | 3 | SLIs/SLOs/error budgets, observability (logs/metrics/traces), alerting, incident response, chaos |
| 24 | Cybersecurity | None dedicated | Level 0 | None | 3 | OWASP Top 10, SQLi, XSS, CSRF, SSRF, password hashing, encryption, key rotation, zero trust |
| 25 | Data Engineering | None dedicated | Level 0 | None | 3 | ETL/ELT, batch vs streaming, Parquet/Iceberg/Delta, Kafka internals, warehouse modeling |
| 26 | Search Systems | None dedicated | Level 0 | None | 0 dedicated | Inverted index, tokenization, BM25 ranking, autocomplete tries, sharded search architecture |
| 27 | AI and Machine Learning Systems | `serving-llms-kv-cache` + 1 deep case guide | Level 4 (1 lesson) | None | 3 | Embeddings, vector ANN (HNSW/IVF), hybrid RAG, eval harnesses, prompt-injection defense, training vs inference |

---

## 4. Recommended Course Hierarchy Moving Forward

Keep the existing 27-section roadmap preserved intact as the syllabus index, and progressively replace Level 0 topic placeholders with linked **Level 4 authored lessons** organized by priority:

1. **Core CS & Coding Foundations:** DSA (12 core lessons), Programming Languages/Memory (5), OOP + Design Patterns (6).
2. **Backend, Data & Networking:** SQL & Normalization (5), NoSQL/Storage Engines (4), Networking deep dive (4), Web Security/Auth (4).
3. **Production Engineering:** Cloud/Docker/Kubernetes (6), SRE/Observability (4), Data Engineering & Search (5), Low-Level Design (6).
4. **System Design Cases:** Remaining 32 deep guides inside `src/data/case-studies-deep.ts`.
