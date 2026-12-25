# 20. Interview Preparation Mapping

Project: Design for Scale
Phase: Step 03 (Connects Curriculum to 19-Subject QBank)

This document maps the 24 domains and 39 courses directly onto Design for Scale Question Bank subjects (`src/data/qbank/taxonomy.ts`, target minimum 10,000 validated 15-section answers, matrix sum 10,200; **69 published today** in Batch B-001).

**Provenance Rule:** Every future interview question linked from a lesson must carry an honest provenance tag (`original_practice`, `commonly_reported`, `company_style_simulation`, `publicly_documented`, or `candidate_reported` with real source URL). Never label an original practice prompt as a leaked company question.

## 1. QBank Subject -> Curriculum Domain Map (All 19 Subjects)

| QBank Subject ID | Primary Teaching Domains |
| --- | --- |
| `ai-ml-systems` | DOM-21 |
| `api-design` | DOM-12 |
| `behavioral-leadership` | DOM-24 |
| `cloud-devops` | DOM-08, DOM-15, DOM-16 |
| `computer-networking` | DOM-10 |
| `cs-architecture` | DOM-01, DOM-02 |
| `data-engineering` | DOM-19, DOM-20 |
| `dbms-sql` | DOM-09 |
| `distributed-systems` | DOM-13, DOM-19, DOM-23 |
| `dsa` | DOM-04, DOM-05 |
| `high-level-design` | DOM-04, DOM-14, DOM-20, DOM-22, DOM-23 |
| `low-level-design` | DOM-07, DOM-14 |
| `oop` | DOM-07 |
| `operating-systems` | DOM-06 |
| `programming-languages` | DOM-03 |
| `security` | DOM-11, DOM-18 |
| `software-design-patterns` | DOM-07, DOM-08, DOM-22 |
| `sre` | DOM-17 |
| `web-backend` | DOM-11, DOM-12 |

## 2. Course -> Interview Question Area Map (All 39 Courses)

| Course ID | Course Title | Expected Interview Difficulty | Primary QBank Subject Links | Prerequisite Courses |
| --- | --- | --- | --- | --- |
| `CRS-01` | Computing Fundamentals, Data Representation and Command Line | Beginner | cs-architecture, Latency hierarchy basics, programming-languages, operating-systems, cloud-devops | None |
| `CRS-02` | CPU Architecture, Memory Hierarchy and Parallel Hardware | Intermediate | cs-architecture, instruction cycle, ai-ml-systems | CRS-01 |
| `CRS-03` | Core Programming Concepts and Problem Solving | Beginner | programming-languages, static vs dynamic typing, GC basics, dsa | CRS-01 |
| `CRS-04` | Discrete Mathematics, Logic and Graph Theory | Intermediate | cs-architecture, dbms-sql, high-level-design, dsa | CRS-01 |
| `CRS-05` | Probability, Statistics and Performance Mathematics | Intermediate | high-level-design, ai-ml-systems, sre | CRS-04 |
| `CRS-06` | Complexity Analysis, Linear Structures and Hash Tables | Intermediate | dsa, space complexity traps, monotonic stack, security, binary search off-by-one, bit manipulation | CRS-03, CRS-04 |
| `CRS-07` | Trees, Heaps, Graphs, Dynamic Programming and Strings | Advanced | dsa, Trie memory cost, topological sort, greedy vs DP, distributed-systems | CRS-06 |
| `CRS-08` | Processes, Threads, Scheduling and Concurrency | Intermediate | operating-systems, syscall overhead, spinlock trade-off, graceful shutdown | CRS-02, CRS-03 |
| `CRS-09` | Virtual Memory, File Systems, Linux Internals and Containers | Intermediate | operating-systems, copy-on-write, fsync durability, sre, cloud-devops | CRS-08 |
| `CRS-10` | Programming Paradigms, OOP, SOLID and Clean Code | Intermediate | programming-languages, oop, encapsulation, dependency inversion, software-design-patterns | CRS-03 |
| `CRS-11` | Software Design Patterns and Anti-Patterns | Intermediate | software-design-patterns, low-level-design | CRS-10 |
| `CRS-12` | Software Engineering, Git, Testing and Delivery Practices | Intermediate | behavioral-leadership, cloud-devops, software-design-patterns | CRS-03, CRS-10 |
| `CRS-13` | Relational Modeling and SQL Mastery | Intermediate | dbms-sql, NOT IN with NULL | CRS-03, CRS-04 |
| `CRS-14` | Database Internals, Indexing, Transactions and Scaling | Advanced | dbms-sql, Hash Join vs Nested Loop, composite column order, WAL purpose, MVCC tradeoffs, connection pool sizing, security | CRS-07, CRS-09, CRS-13 |
| `CRS-15` | Non-Relational, Specialized and Modern Storage Systems | Intermediate | dbms-sql, high-level-design | CRS-14 |
| `CRS-16` | Network Protocols, Addressing and Transport Internals | Intermediate | computer-networking, ARP, epoll C10K problem | CRS-01 |
| `CRS-17` | Application Protocols, Load Balancing, CDNs and Troubleshooting | Intermediate | computer-networking, TLS handshake, web-backend, high-level-design, debug slow request | CRS-16 |
| `CRS-18` | Browser Architecture, HTTP Lifecycle and Web Security | Intermediate | web-backend, JS event loop, security | CRS-03, CRS-17 |
| `CRS-19` | Backend Services, Authentication and Reliable Request Handling | Intermediate | web-backend, stampede fix, cron double-firing, security, IDOR prevention, why PKCE matters | CRS-08, CRS-14, CRS-17 |
| `CRS-20` | API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks | Intermediate | api-design, REST versioning, rate limiter math | CRS-19 |
| `CRS-21` | Distributed Systems Fundamentals, Replication and Consistency | Advanced | distributed-systems, PACELC | CRS-08, CRS-14, CRS-17 |
| `CRS-22` | Consensus, Distributed Transactions, Clocks and Fault Tolerance | Expert | distributed-systems, dual-write outbox, sre, bulkheads | CRS-21 |
| `CRS-23` | High-Level System Design Methodology | Advanced | high-level-design | CRS-05, CRS-15, CRS-20, CRS-21 |
| `CRS-24` | Low-Level Object and Component Design (LLD) | Intermediate | low-level-design, elevator, LRU cache, splitwise, rate limiter | CRS-06, CRS-11 |
| `CRS-25` | Cloud Architecture Fundamentals (AWS, Azure and GCP) | Intermediate | cloud-devops, IAM roles vs keys, FinOps levers | CRS-09, CRS-17 |
| `CRS-26` | Containers, Docker and Kubernetes Orchestration | Intermediate | cloud-devops, requests vs limits | CRS-09, CRS-25 |
| `CRS-27` | Infrastructure as Code, GitOps, Deployments and Platform Engineering | Advanced | cloud-devops, GitOps, zero-downtime migration | CRS-12, CRS-26 |
| `CRS-28` | Observability, SLOs, Incidents and Resilience Engineering | Advanced | sre, error budget policy, metric cardinality, behavioral-leadership | CRS-05, CRS-21, CRS-26 |
| `CRS-29` | Cryptography, Auth Security and OWASP Application Defense | Intermediate | security, Argon2 vs SHA-256, OWASP Top 10 | CRS-18, CRS-19 |
| `CRS-30` | Infrastructure, Container, Cloud and Supply Chain Security | Advanced | security, zero trust, hardening containers | CRS-25, CRS-26, CRS-29 |
| `CRS-31` | Message Queues, Event Streaming, Kafka and Event-Driven Design | Advanced | distributed-systems, consumer group limit, DLQ strategy, data-engineering, schema evolution | CRS-19, CRS-21 |
| `CRS-32` | Data Engineering Pipelines, Warehouses and Lakehouses | Advanced | data-engineering, star schema, idempotent ETL | CRS-14, CRS-31 |
| `CRS-33` | Search Engines, Inverted Indexes and Geospatial Systems | Advanced | high-level-design, BM25 vs exact match | CRS-07, CRS-14 |
| `CRS-34` | AI, Machine Learning and LLM Foundations for Engineers | Intermediate | ai-ml-systems, overfitting fixes | CRS-03, CRS-05 |
| `CRS-35` | GPU Infrastructure, Inference Serving, RAG, Agents and AI Security | Advanced | ai-ml-systems, quantization trade-offs, HNSW recall | CRS-02, CRS-21, CRS-33, CRS-34 |
| `CRS-36` | Architectural Styles, DDD and Enterprise System Evolution | Expert | high-level-design, behavioral-leadership, DDD | CRS-22, CRS-23, CRS-27 |
| `CRS-37` | Core Web, Storage, Social and Messaging Case Studies (12 Systems) | Advanced | high-level-design | CRS-23, CRS-31 |
| `CRS-38` | Commerce, Collaborative, Distributed Data, AI and Platform Case Studies (13 Systems) | Expert | high-level-design | CRS-22, CRS-33, CRS-35, CRS-37 |
| `CRS-39` | Technical Communication, Design Docs and Staff/Principal Leadership | Advanced | behavioral-leadership | CRS-12, CRS-28, CRS-36 |

## 3. Follow-Up & Mock Integration

- Courses `CRS-23`, `CRS-24`, `CRS-37`, and `CRS-38` feed directly into the 12 existing Mock Studio scenarios (`src/data/curriculum/interviews.ts`).
- Domain 24 (`CRS-39`) maps to `behavioral-leadership` questions using authentic candidate experiences rather than fabricated company scripts.
- All 27 company prep profiles (`src/data/qbank/companies.ts`) cross-filter QBank items mapped to these exact subject IDs.
