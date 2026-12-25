# 02. Complete Domain Catalog

Project: Design for Scale
Phase: Step 03 (Canonical Source: `docs/curriculum/curriculum-data.json`)

All 24 academic domains are preserved without removals. Each domain links directly to its courses, career stages, original 27-section roadmap anchors, and 19-subject Question Bank taxonomy.

| Domain ID | Domain Name | Stage Range | Courses | Lessons | Est. Hours | Roadmap Sections |
| --- | --- | --- | --- | ---: | ---: | --- |
| `DOM-01` | Computer and Digital Foundations | Stage 1 | CRS-01 | 6 | 14h | sec-01-computer-architecture, sec-04-programming-languages |
| `DOM-02` | Computer Architecture and Organization | Stage 2 | CRS-02 | 6 | 18h | sec-01-computer-architecture |
| `DOM-03` | Programming Fundamentals | Stage 1 to Stage 2 | CRS-03 | 6 | 24h | sec-04-programming-languages |
| `DOM-04` | Mathematics and Discrete Structures for Computer Science | Stage 2 | CRS-04, CRS-05 | 6 | 34h | sec-03-dsa, sec-14-scalability |
| `DOM-05` | Data Structures and Algorithms | Stage 2 to Stage 3 | CRS-06, CRS-07 | 10 | 52h | sec-03-dsa |
| `DOM-06` | Operating Systems | Stage 2 to Stage 4 | CRS-08, CRS-09 | 9 | 38h | sec-02-operating-systems, sec-18-devops-platform |
| `DOM-07` | Programming Paradigms and Software Design | Stage 3 | CRS-10, CRS-11 | 7 | 30h | sec-04-programming-languages, sec-05-oop, sec-06-design-patterns |
| `DOM-08` | Software Engineering and Development Practices | Stage 3 | CRS-12 | 4 | 16h | sec-18-devops-platform, sec-23-testing |
| `DOM-09` | Databases and Database Internals | Stage 2 to Stage 5 | CRS-13, CRS-14, CRS-15 | 12 | 56h | sec-07-database-fundamentals, sec-08-sql-vs-nosql |
| `DOM-10` | Computer Networking | Stage 2 to Stage 4 | CRS-16, CRS-17 | 9 | 32h | sec-09-networking |
| `DOM-11` | Web and Internet Engineering | Stage 3 | CRS-18 | 3 | 14h | sec-10-how-the-web-works |
| `DOM-12` | Backend Engineering | Stage 3 to Stage 4 | CRS-19, CRS-20 | 8 | 36h | sec-11-backend-engineering, sec-12-api-design |
| `DOM-13` | Distributed Systems | Stage 5 to Stage 7 | CRS-21, CRS-22 | 9 | 46h | sec-15-distributed-systems |
| `DOM-14` | System Design | Stage 6 to Stage 7 | CRS-23, CRS-24 | 6 | 34h | sec-13-hld-lld, sec-14-scalability, sec-26-interview-methodology |
| `DOM-15` | Cloud Computing | Stage 4 to Stage 5 | CRS-25 | 3 | 16h | sec-17-cloud-computing |
| `DOM-16` | DevOps and Platform Engineering | Stage 4 to Stage 6 | CRS-26, CRS-27 | 5 | 34h | sec-18-devops-platform |
| `DOM-17` | Site Reliability Engineering | Stage 5 to Stage 7 | CRS-28 | 4 | 16h | sec-20-sre-observability |
| `DOM-18` | Cybersecurity and Application Security | Stage 4 to Stage 7 | CRS-29, CRS-30 | 5 | 28h | sec-19-cybersecurity |
| `DOM-19` | Messaging and Event-Driven Architecture | Stage 4 to Stage 6 | CRS-31 | 3 | 16h | sec-16-message-queues |
| `DOM-20` | Data Engineering and Search Systems | Stage 5 to Stage 6 | CRS-32, CRS-33 | 4 | 26h | sec-21-data-engineering |
| `DOM-21` | AI and Machine Learning Infrastructure | Stage 5 to Stage 7 | CRS-34, CRS-35 | 5 | 32h | sec-22-ai-engineering |
| `DOM-22` | Software Architecture and Enterprise Systems | Stage 6 to Stage 8 | CRS-36 | 2 | 16h | sec-24-enterprise-architecture |
| `DOM-23` | Real-World System Design Case Studies | Stage 6 to Stage 8 | CRS-37, CRS-38 | 25 | 52h | sec-25-system-design-problems |
| `DOM-24` | Engineering Leadership and Technical Communication | Stage 7 to Stage 8 | CRS-39 | 3 | 14h | sec-27-behavioral-leadership |

## Domain Summaries

### DOM-01: Computer and Digital Foundations

Build accurate intuition for how hardware, software, binary data, files, and the command line work before writing complex systems.

- **Stages:** Stage 1
- **Courses:** `CRS-01` (Computing Fundamentals, Data Representation and Command Line)
- **Mapped QBank Subjects:** cs-architecture
- **Mapped Original Roadmap Sections:** sec-01-computer-architecture, sec-04-programming-languages

### DOM-02: Computer Architecture and Organization

Connect high-level code to CPU pipelines, registers, cache lines, virtual memory, storage latency, and GPU parallelism.

- **Stages:** Stage 2
- **Courses:** `CRS-02` (CPU Architecture, Memory Hierarchy and Parallel Hardware)
- **Mapped QBank Subjects:** cs-architecture
- **Mapped Original Roadmap Sections:** sec-01-computer-architecture

### DOM-03: Programming Fundamentals

Master language-independent program state, control flow, memory layout, recursion, debugging, and basic testing with multi-language examples.

- **Stages:** Stage 1 to Stage 2
- **Courses:** `CRS-03` (Core Programming Concepts and Problem Solving)
- **Mapped QBank Subjects:** programming-languages
- **Mapped Original Roadmap Sections:** sec-04-programming-languages

### DOM-04: Mathematics and Discrete Structures for Computer Science

Learn the logic, sets, graph theory, modular math, probability, and queueing intuition that directly power algorithms and capacity planning.

- **Stages:** Stage 2
- **Courses:** `CRS-04` (Discrete Mathematics, Logic and Graph Theory); `CRS-05` (Probability, Statistics and Performance Mathematics)
- **Mapped QBank Subjects:** dsa, high-level-design
- **Mapped Original Roadmap Sections:** sec-03-dsa, sec-14-scalability

### DOM-05: Data Structures and Algorithms

Understand memory layout, complexity bounds, core linear and non-linear structures, graph traversal, dynamic programming, and interview problem patterns.

- **Stages:** Stage 2 to Stage 3
- **Courses:** `CRS-06` (Complexity Analysis, Linear Structures and Hash Tables); `CRS-07` (Trees, Heaps, Graphs, Dynamic Programming and Strings)
- **Mapped QBank Subjects:** dsa
- **Mapped Original Roadmap Sections:** sec-03-dsa

### DOM-06: Operating Systems

Explore how kernels isolate processes, schedule threads, synchronize shared state, manage virtual memory, handle files, and power containers.

- **Stages:** Stage 2 to Stage 4
- **Courses:** `CRS-08` (Processes, Threads, Scheduling and Concurrency); `CRS-09` (Virtual Memory, File Systems, Linux Internals and Containers)
- **Mapped QBank Subjects:** operating-systems
- **Mapped Original Roadmap Sections:** sec-02-operating-systems, sec-18-devops-platform

### DOM-07: Programming Paradigms and Software Design

Apply procedural, object-oriented, functional, and declarative thinking alongside SOLID, coupling/cohesion, clean code, and design patterns.

- **Stages:** Stage 3
- **Courses:** `CRS-10` (Programming Paradigms, OOP, SOLID and Clean Code); `CRS-11` (Software Design Patterns and Anti-Patterns)
- **Mapped QBank Subjects:** oop, software-design-patterns, low-level-design
- **Mapped Original Roadmap Sections:** sec-04-programming-languages, sec-05-oop, sec-06-design-patterns

### DOM-08: Software Engineering and Development Practices

Learn requirements, Git collaboration, code reviews, automated testing pyramid, TDD, CI/CD basics, versioning, and managing technical debt.

- **Stages:** Stage 3
- **Courses:** `CRS-12` (Software Engineering, Git, Testing and Delivery Practices)
- **Mapped QBank Subjects:** software-design-patterns, cloud-devops
- **Mapped Original Roadmap Sections:** sec-18-devops-platform, sec-23-testing

### DOM-09: Databases and Database Internals

Progress from relational modeling and SQL mastery to B-Tree/LSM storage internals, MVCC, WAL recovery, replication, sharding, and NoSQL trade-offs.

- **Stages:** Stage 2 to Stage 5
- **Courses:** `CRS-13` (Relational Modeling and SQL Mastery); `CRS-14` (Database Internals, Indexing, Transactions and Scaling); `CRS-15` (Non-Relational, Specialized and Modern Storage Systems)
- **Mapped QBank Subjects:** dbms-sql
- **Mapped Original Roadmap Sections:** sec-07-database-fundamentals, sec-08-sql-vs-nosql

### DOM-10: Computer Networking

Understand OSI/TCP-IP layers, IP addressing, routing, DNS, TCP reliability, TLS 1.3, HTTP/1.1 to HTTP/3, WebSockets, proxies, load balancers, and CDNs.

- **Stages:** Stage 2 to Stage 4
- **Courses:** `CRS-16` (Network Protocols, Addressing and Transport Internals); `CRS-17` (Application Protocols, Load Balancing, CDNs and Troubleshooting)
- **Mapped QBank Subjects:** computer-networking
- **Mapped Original Roadmap Sections:** sec-09-networking

### DOM-11: Web and Internet Engineering

Connect browser rendering, the JavaScript event loop, cookies, CORS, SSR/SSG/CSR, web performance, and core browser security.

- **Stages:** Stage 3
- **Courses:** `CRS-18` (Browser Architecture, HTTP Lifecycle and Web Security)
- **Mapped QBank Subjects:** web-backend, security
- **Mapped Original Roadmap Sections:** sec-10-how-the-web-works

### DOM-12: Backend Engineering

Design reliable application servers, auth flows (sessions, JWT, OAuth 2.0, OIDC), rate limiters, background jobs, REST/GraphQL/gRPC APIs, and idempotency.

- **Stages:** Stage 3 to Stage 4
- **Courses:** `CRS-19` (Backend Services, Authentication and Reliable Request Handling); `CRS-20` (API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks)
- **Mapped QBank Subjects:** web-backend, api-design
- **Mapped Original Roadmap Sections:** sec-11-backend-engineering, sec-12-api-design

### DOM-13: Distributed Systems

Deeply reason about partial failures, replication, quorums, consistency models, CAP/PACELC, Raft/Paxos, distributed transactions, clocks, and resilience patterns.

- **Stages:** Stage 5 to Stage 7
- **Courses:** `CRS-21` (Distributed Systems Fundamentals, Replication and Consistency); `CRS-22` (Consensus, Distributed Transactions, Clocks and Fault Tolerance)
- **Mapped QBank Subjects:** distributed-systems
- **Mapped Original Roadmap Sections:** sec-15-distributed-systems

### DOM-14: System Design

Combine capacity estimation, HLD architecture reasoning, bottleneck analysis, and extensible LLD class/component design.

- **Stages:** Stage 6 to Stage 7
- **Courses:** `CRS-23` (High-Level System Design Methodology); `CRS-24` (Low-Level Object and Component Design (LLD))
- **Mapped QBank Subjects:** high-level-design, low-level-design
- **Mapped Original Roadmap Sections:** sec-13-hld-lld, sec-14-scalability, sec-26-interview-methodology

### DOM-15: Cloud Computing

Learn cloud-agnostic compute, storage, networking, IAM, serverless, cost, and DR fundamentals mapped cleanly across AWS, Azure, and GCP.

- **Stages:** Stage 4 to Stage 5
- **Courses:** `CRS-25` (Cloud Architecture Fundamentals (AWS, Azure and GCP))
- **Mapped QBank Subjects:** cloud-devops
- **Mapped Original Roadmap Sections:** sec-17-cloud-computing

### DOM-16: DevOps and Platform Engineering

Master Docker, Kubernetes orchestration, Helm, Terraform IaC, GitOps, safe deployment strategies, and internal developer platforms.

- **Stages:** Stage 4 to Stage 6
- **Courses:** `CRS-26` (Containers, Docker and Kubernetes Orchestration); `CRS-27` (Infrastructure as Code, GitOps, Deployments and Platform Engineering)
- **Mapped QBank Subjects:** cloud-devops
- **Mapped Original Roadmap Sections:** sec-18-devops-platform

### DOM-17: Site Reliability Engineering

Design SLIs, SLOs, error budgets, observability (metrics/logs/traces), alerting, incident response, postmortems, DR, and chaos experiments.

- **Stages:** Stage 5 to Stage 7
- **Courses:** `CRS-28` (Observability, SLOs, Incidents and Resilience Engineering)
- **Mapped QBank Subjects:** sre
- **Mapped Original Roadmap Sections:** sec-20-sre-observability

### DOM-18: Cybersecurity and Application Security

Protect applications, APIs, containers, clouds, and software supply chains using threat modeling, cryptography, OWASP defenses, and secrets hygiene.

- **Stages:** Stage 4 to Stage 7
- **Courses:** `CRS-29` (Cryptography, Auth Security and OWASP Application Defense); `CRS-30` (Infrastructure, Container, Cloud and Supply Chain Security)
- **Mapped QBank Subjects:** security
- **Mapped Original Roadmap Sections:** sec-19-cybersecurity

### DOM-19: Messaging and Event-Driven Architecture

Architect queues, pub/sub, Kafka/RabbitMQ topologies, delivery guarantees, partitioning, consumer groups, DLQs, schemas, and stream processing.

- **Stages:** Stage 4 to Stage 6
- **Courses:** `CRS-31` (Message Queues, Event Streaming, Kafka and Event-Driven Design)
- **Mapped QBank Subjects:** distributed-systems, data-engineering
- **Mapped Original Roadmap Sections:** sec-16-message-queues

### DOM-20: Data Engineering and Search Systems

Understand batch/stream ETL/ELT, columnar lakes/lakehouses, distributed processing, inverted indexes, BM25 ranking, and geospatial indexing.

- **Stages:** Stage 5 to Stage 6
- **Courses:** `CRS-32` (Data Engineering Pipelines, Warehouses and Lakehouses); `CRS-33` (Search Engines, Inverted Indexes and Geospatial Systems)
- **Mapped QBank Subjects:** data-engineering, high-level-design
- **Mapped Original Roadmap Sections:** sec-21-data-engineering

### DOM-21: AI and Machine Learning Infrastructure

Bridge ML/LLM fundamentals to GPU serving, KV cache, batching, quantization, embeddings, vector databases, RAG pipelines, AI agents, and safety.

- **Stages:** Stage 5 to Stage 7
- **Courses:** `CRS-34` (AI, Machine Learning and LLM Foundations for Engineers); `CRS-35` (GPU Infrastructure, Inference Serving, RAG, Agents and AI Security)
- **Mapped QBank Subjects:** ai-ml-systems
- **Mapped Original Roadmap Sections:** sec-22-ai-engineering

### DOM-22: Software Architecture and Enterprise Systems

Evaluate monoliths, modular monoliths, microservices, hexagonal/clean architecture, DDD bounded contexts, service meshes, ADRs, and legacy migrations.

- **Stages:** Stage 6 to Stage 8
- **Courses:** `CRS-36` (Architectural Styles, DDD and Enterprise System Evolution)
- **Mapped QBank Subjects:** high-level-design, software-design-patterns
- **Mapped Original Roadmap Sections:** sec-24-enterprise-architecture

### DOM-23: Real-World System Design Case Studies

Syllabus specifications for 25 core production system design case studies mapped directly to the existing 40-problem Design for Scale catalog (p-1..p-40).

- **Stages:** Stage 6 to Stage 8
- **Courses:** `CRS-37` (Core Web, Storage, Social and Messaging Case Studies (12 Systems)); `CRS-38` (Commerce, Collaborative, Distributed Data, AI and Platform Case Studies (13 Systems))
- **Mapped QBank Subjects:** high-level-design, distributed-systems
- **Mapped Original Roadmap Sections:** sec-25-system-design-problems

### DOM-24: Engineering Leadership and Technical Communication

Build Staff/Principal capabilities: RFCs, ADRs, design reviews, mentorship, planning, tech debt strategy, incident leadership, and behavioral interviews.

- **Stages:** Stage 7 to Stage 8
- **Courses:** `CRS-39` (Technical Communication, Design Docs and Staff/Principal Leadership)
- **Mapped QBank Subjects:** behavioral-leadership
- **Mapped Original Roadmap Sections:** sec-27-behavioral-leadership
