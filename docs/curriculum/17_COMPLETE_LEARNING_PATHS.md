# 17. Complete Learning Paths

Project: Design for Scale
Phase: Step 03 (Canonical Source: `docs/curriculum/curriculum-data.json`)

All **11 learning paths** share foundational courses cleanly and preserve topological prerequisite ordering (verified with 0 ordering warnings by `docs/curriculum/validate.mjs`). Note that experienced learners may test out of early foundation courses (`CRS-01`..`CRS-03`) once self-checks pass.

| Path ID | Path Name | Courses | Total Hours |
| --- | --- | ---: | ---: |
| `PATH-01` | Complete Computer Science Foundation | 11 | 218h |
| `PATH-02` | Full-Stack Software Engineer | 21 | 390h |
| `PATH-03` | Backend Engineer | 23 | 418h |
| `PATH-04` | Database Engineer | 18 | 352h |
| `PATH-05` | Distributed Systems Engineer | 27 | 510h |
| `PATH-06` | System Design Interview Preparation | 28 | 526h |
| `PATH-07` | Cloud and DevOps Engineer | 21 | 388h |
| `PATH-08` | Site Reliability Engineer | 21 | 398h |
| `PATH-09` | AI Infrastructure Engineer | 21 | 390h |
| `PATH-10` | Senior and Staff Software Engineer | 28 | 510h |
| `PATH-11` | Principal Engineer and Software Architect | 39 | 694h |

## PATH-01: Complete Computer Science Foundation

- **Target Learner:** Absolute beginners and self-taught learners seeking strong university-equivalent CS basics.
- **Entry Requirements:** Basic computer literacy.
- **Courses:** 11 | **Lessons:** 52 | **Estimated Total Time:** 218 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-04` -> `CRS-05` -> `CRS-06` -> `CRS-07` -> `CRS-08` -> `CRS-09` -> `CRS-13` -> `CRS-16`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
5. `CRS-05`: Probability, Statistics and Performance Mathematics (14h, Intermediate)
6. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
7. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
8. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
9. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
10. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
11. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)

**Key Milestones:**
- Binary & CLI fluency (CRS-01)
- Memory & Complexity (CRS-06)
- Graphs & OS Internals (CRS-07/09)
- SQL & Networking (CRS-13/16)

- **Capstone:** Trace a program from source code -> process -> SQL query -> network socket.
- **Completion Criteria:** Pass all module knowledge checks, 3 coding/lab exercises, and 1 written architecture trace.

## PATH-02: Full-Stack Software Engineer

- **Target Learner:** Aspiring engineers building and shipping complete web applications end to end.
- **Entry Requirements:** Basic computer literacy (starts from CRS-01).
- **Courses:** 21 | **Lessons:** 91 | **Estimated Total Time:** 390 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-03` -> `CRS-04` -> `CRS-06` -> `CRS-10` -> `CRS-11` -> `CRS-12` -> `CRS-13` -> `CRS-16` -> `CRS-17` -> `CRS-18` -> `CRS-02` -> `CRS-08` -> `CRS-09` -> `CRS-07` -> `CRS-14` -> `CRS-19` -> `CRS-20` -> `CRS-25` -> `CRS-26` -> `CRS-29`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
3. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
4. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
5. `CRS-10`: Programming Paradigms, OOP, SOLID and Clean Code (16h, Intermediate)
6. `CRS-11`: Software Design Patterns and Anti-Patterns (14h, Intermediate)
7. `CRS-12`: Software Engineering, Git, Testing and Delivery Practices (16h, Intermediate)
8. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
9. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
10. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
11. `CRS-18`: Browser Architecture, HTTP Lifecycle and Web Security (14h, Intermediate)
12. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
13. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
14. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
15. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
16. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
17. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
18. `CRS-20`: API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks (14h, Intermediate)
19. `CRS-25`: Cloud Architecture Fundamentals (AWS, Azure and GCP) (16h, Intermediate)
20. `CRS-26`: Containers, Docker and Kubernetes Orchestration (20h, Intermediate)
21. `CRS-29`: Cryptography, Auth Security and OWASP Application Defense (16h, Intermediate)

**Key Milestones:**
- Clean OOP & Testing (CRS-12)
- Browser/Web Security (CRS-18)
- Auth & APIs (CRS-20)
- Cloud Deploy & OWASP (CRS-29)

- **Capstone:** Ship a full-stack multi-tenant task platform with auth, DB indexes, REST API, tests, and container spec.
- **Completion Criteria:** Complete all core labs, security audit exercise, and capstone specification.

## PATH-03: Backend Engineer

- **Target Learner:** Developers specializing in APIs, databases, caching, authentication, queues, and reliability.
- **Entry Requirements:** Comfortable writing functions and basic scripts (can skip CRS-01 if experienced).
- **Courses:** 23 | **Lessons:** 96 | **Estimated Total Time:** 418 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-04` -> `CRS-05` -> `CRS-06` -> `CRS-07` -> `CRS-08` -> `CRS-09` -> `CRS-10` -> `CRS-11` -> `CRS-12` -> `CRS-13` -> `CRS-14` -> `CRS-15` -> `CRS-16` -> `CRS-17` -> `CRS-18` -> `CRS-19` -> `CRS-20` -> `CRS-21` -> `CRS-31` -> `CRS-29`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
5. `CRS-05`: Probability, Statistics and Performance Mathematics (14h, Intermediate)
6. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
7. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
8. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
9. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
10. `CRS-10`: Programming Paradigms, OOP, SOLID and Clean Code (16h, Intermediate)
11. `CRS-11`: Software Design Patterns and Anti-Patterns (14h, Intermediate)
12. `CRS-12`: Software Engineering, Git, Testing and Delivery Practices (16h, Intermediate)
13. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
14. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
15. `CRS-15`: Non-Relational, Specialized and Modern Storage Systems (12h, Intermediate)
16. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
17. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
18. `CRS-18`: Browser Architecture, HTTP Lifecycle and Web Security (14h, Intermediate)
19. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
20. `CRS-20`: API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks (14h, Intermediate)
21. `CRS-21`: Distributed Systems Fundamentals, Replication and Consistency (22h, Advanced)
22. `CRS-31`: Message Queues, Event Streaming, Kafka and Event-Driven Design (16h, Advanced)
23. `CRS-29`: Cryptography, Auth Security and OWASP Application Defense (16h, Intermediate)

**Key Milestones:**
- DB Internals (CRS-14)
- Production APIs & Auth (CRS-20)
- Replication & Caching (CRS-21)
- Event-Driven Messaging (CRS-31)

- **Capstone:** Design an idempotent payment & notification backend with PostgreSQL, Redis, and Kafka.
- **Completion Criteria:** Complete B-Tree/ACID, Caching, Rate Limiter, and Message Queue labs + capstone RFC.

## PATH-04: Database Engineer

- **Target Learner:** Backend engineers going deep on SQL, storage engines, transactions, sharding, and analytics.
- **Entry Requirements:** Programming fundamentals and discrete math basics.
- **Courses:** 18 | **Lessons:** 81 | **Estimated Total Time:** 352 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-04` -> `CRS-06` -> `CRS-07` -> `CRS-08` -> `CRS-09` -> `CRS-13` -> `CRS-14` -> `CRS-15` -> `CRS-16` -> `CRS-17` -> `CRS-21` -> `CRS-22` -> `CRS-19` -> `CRS-31` -> `CRS-32`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
5. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
6. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
7. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
8. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
9. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
10. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
11. `CRS-15`: Non-Relational, Specialized and Modern Storage Systems (12h, Intermediate)
12. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
13. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
14. `CRS-21`: Distributed Systems Fundamentals, Replication and Consistency (22h, Advanced)
15. `CRS-22`: Consensus, Distributed Transactions, Clocks and Fault Tolerance (24h, Expert)
16. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
17. `CRS-31`: Message Queues, Event Streaming, Kafka and Event-Driven Design (16h, Advanced)
18. `CRS-32`: Data Engineering Pipelines, Warehouses and Lakehouses (14h, Advanced)

**Key Milestones:**
- SQL & Modeling (CRS-13)
- B-Tree/LSM & MVCC (CRS-14)
- Quorums & Consensus (CRS-22)
- Columnar OLAP (CRS-32)

- **Capstone:** Diagnose a high-write orders DB slowdown, pick shard keys, and architect its lakehouse analytics pipeline.
- **Completion Criteria:** Pass EXPLAIN plan audit, write-skew trace, and quorum overlap verification.

## PATH-05: Distributed Systems Engineer

- **Target Learner:** Intermediate/senior engineers building replicated, fault-tolerant distributed software.
- **Entry Requirements:** Solid OS concurrency, databases, and TCP/IP networking.
- **Courses:** 27 | **Lessons:** 126 | **Estimated Total Time:** 510 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-04` -> `CRS-05` -> `CRS-06` -> `CRS-07` -> `CRS-08` -> `CRS-09` -> `CRS-10` -> `CRS-13` -> `CRS-14` -> `CRS-15` -> `CRS-16` -> `CRS-17` -> `CRS-18` -> `CRS-19` -> `CRS-20` -> `CRS-21` -> `CRS-22` -> `CRS-23` -> `CRS-31` -> `CRS-33` -> `CRS-34` -> `CRS-35` -> `CRS-37` -> `CRS-38`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
5. `CRS-05`: Probability, Statistics and Performance Mathematics (14h, Intermediate)
6. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
7. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
8. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
9. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
10. `CRS-10`: Programming Paradigms, OOP, SOLID and Clean Code (16h, Intermediate)
11. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
12. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
13. `CRS-15`: Non-Relational, Specialized and Modern Storage Systems (12h, Intermediate)
14. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
15. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
16. `CRS-18`: Browser Architecture, HTTP Lifecycle and Web Security (14h, Intermediate)
17. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
18. `CRS-20`: API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks (14h, Intermediate)
19. `CRS-21`: Distributed Systems Fundamentals, Replication and Consistency (22h, Advanced)
20. `CRS-22`: Consensus, Distributed Transactions, Clocks and Fault Tolerance (24h, Expert)
21. `CRS-23`: High-Level System Design Methodology (18h, Advanced)
22. `CRS-31`: Message Queues, Event Streaming, Kafka and Event-Driven Design (16h, Advanced)
23. `CRS-33`: Search Engines, Inverted Indexes and Geospatial Systems (12h, Advanced)
24. `CRS-34`: AI, Machine Learning and LLM Foundations for Engineers (14h, Intermediate)
25. `CRS-35`: GPU Infrastructure, Inference Serving, RAG, Agents and AI Security (18h, Advanced)
26. `CRS-37`: Core Web, Storage, Social and Messaging Case Studies (12 Systems) (24h, Advanced)
27. `CRS-38`: Commerce, Collaborative, Distributed Data, AI and Platform Case Studies (13 Systems) (28h, Expert)

**Key Milestones:**
- OS & DB Internals (CRS-09/14)
- Quorums & PACELC (CRS-21)
- Raft & Sagas (CRS-22)
- Distributed KV & Analytics Cases (CRS-38)

- **Capstone:** Complete distributed KV database, payment ledger, and split-brain failover design specs.
- **Completion Criteria:** Pass Quorum/CAP, Consistent Hashing, and Message Queue labs + 3 deep distributed case rubrics.

## PATH-06: System Design Interview Preparation

- **Target Learner:** Engineers preparing systematically for LLD, HLD, and senior architecture interview rounds.
- **Entry Requirements:** Working software development experience (core programming + SQL).
- **Courses:** 28 | **Lessons:** 129 | **Estimated Total Time:** 526 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-04` -> `CRS-05` -> `CRS-06` -> `CRS-07` -> `CRS-08` -> `CRS-09` -> `CRS-10` -> `CRS-11` -> `CRS-13` -> `CRS-14` -> `CRS-15` -> `CRS-16` -> `CRS-17` -> `CRS-19` -> `CRS-20` -> `CRS-21` -> `CRS-22` -> `CRS-23` -> `CRS-24` -> `CRS-31` -> `CRS-33` -> `CRS-34` -> `CRS-35` -> `CRS-37` -> `CRS-38`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
5. `CRS-05`: Probability, Statistics and Performance Mathematics (14h, Intermediate)
6. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
7. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
8. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
9. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
10. `CRS-10`: Programming Paradigms, OOP, SOLID and Clean Code (16h, Intermediate)
11. `CRS-11`: Software Design Patterns and Anti-Patterns (14h, Intermediate)
12. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
13. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
14. `CRS-15`: Non-Relational, Specialized and Modern Storage Systems (12h, Intermediate)
15. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
16. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
17. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
18. `CRS-20`: API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks (14h, Intermediate)
19. `CRS-21`: Distributed Systems Fundamentals, Replication and Consistency (22h, Advanced)
20. `CRS-22`: Consensus, Distributed Transactions, Clocks and Fault Tolerance (24h, Expert)
21. `CRS-23`: High-Level System Design Methodology (18h, Advanced)
22. `CRS-24`: Low-Level Object and Component Design (LLD) (16h, Intermediate)
23. `CRS-31`: Message Queues, Event Streaming, Kafka and Event-Driven Design (16h, Advanced)
24. `CRS-33`: Search Engines, Inverted Indexes and Geospatial Systems (12h, Advanced)
25. `CRS-34`: AI, Machine Learning and LLM Foundations for Engineers (14h, Intermediate)
26. `CRS-35`: GPU Infrastructure, Inference Serving, RAG, Agents and AI Security (18h, Advanced)
27. `CRS-37`: Core Web, Storage, Social and Messaging Case Studies (12 Systems) (24h, Advanced)
28. `CRS-38`: Commerce, Collaborative, Distributed Data, AI and Platform Case Studies (13 Systems) (28h, Expert)

**Key Milestones:**
- Estimation & Core HLD (CRS-23)
- Classic LLD Systems (CRS-24)
- Core 12 Case Studies (CRS-37)
- High-Stakes 13 Case Studies (CRS-38)

- **Capstone:** Complete 6 timed 45-minute mock designs graded honestly with the 0 to 10 rubric.
- **Completion Criteria:** Finish CRS-23/24/37/38 core specs + 6 timed Mock Studio sessions.

## PATH-07: Cloud and DevOps Engineer

- **Target Learner:** Engineers building CI/CD, container platforms, IaC, and secure cloud infrastructure.
- **Entry Requirements:** Basic CLI usage and programming literacy.
- **Courses:** 21 | **Lessons:** 89 | **Estimated Total Time:** 388 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-08` -> `CRS-09` -> `CRS-10` -> `CRS-12` -> `CRS-16` -> `CRS-17` -> `CRS-25` -> `CRS-26` -> `CRS-27` -> `CRS-18` -> `CRS-04` -> `CRS-06` -> `CRS-07` -> `CRS-13` -> `CRS-14` -> `CRS-19` -> `CRS-29` -> `CRS-30`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
5. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
6. `CRS-10`: Programming Paradigms, OOP, SOLID and Clean Code (16h, Intermediate)
7. `CRS-12`: Software Engineering, Git, Testing and Delivery Practices (16h, Intermediate)
8. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
9. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
10. `CRS-25`: Cloud Architecture Fundamentals (AWS, Azure and GCP) (16h, Intermediate)
11. `CRS-26`: Containers, Docker and Kubernetes Orchestration (20h, Intermediate)
12. `CRS-27`: Infrastructure as Code, GitOps, Deployments and Platform Engineering (14h, Advanced)
13. `CRS-18`: Browser Architecture, HTTP Lifecycle and Web Security (14h, Intermediate)
14. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
15. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
16. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
17. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
18. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
19. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
20. `CRS-29`: Cryptography, Auth Security and OWASP Application Defense (16h, Intermediate)
21. `CRS-30`: Infrastructure, Container, Cloud and Supply Chain Security (12h, Advanced)

**Key Milestones:**
- Linux & Containers (CRS-09)
- Multi-AZ Cloud (CRS-25)
- Kubernetes (CRS-26)
- IaC, GitOps & Hardening (CRS-27/30)

- **Capstone:** Design a zero-downtime canary Kubernetes deployment with Terraform state, VPC isolation, and supply-chain gates.
- **Completion Criteria:** Pass networking/CIDR lab, Dockerfile hardening exercise, and canary rollout spec.

## PATH-08: Site Reliability Engineer

- **Target Learner:** Backend, Ops, and DevOps engineers focused on reliability, SLOs, observability, and incident response.
- **Entry Requirements:** Linux, networking, and basic backend experience.
- **Courses:** 21 | **Lessons:** 91 | **Estimated Total Time:** 398 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-04` -> `CRS-05` -> `CRS-06` -> `CRS-07` -> `CRS-08` -> `CRS-09` -> `CRS-10` -> `CRS-12` -> `CRS-13` -> `CRS-14` -> `CRS-16` -> `CRS-17` -> `CRS-19` -> `CRS-21` -> `CRS-25` -> `CRS-26` -> `CRS-27` -> `CRS-28`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
5. `CRS-05`: Probability, Statistics and Performance Mathematics (14h, Intermediate)
6. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
7. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
8. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
9. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
10. `CRS-10`: Programming Paradigms, OOP, SOLID and Clean Code (16h, Intermediate)
11. `CRS-12`: Software Engineering, Git, Testing and Delivery Practices (16h, Intermediate)
12. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
13. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
14. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
15. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
16. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
17. `CRS-21`: Distributed Systems Fundamentals, Replication and Consistency (22h, Advanced)
18. `CRS-25`: Cloud Architecture Fundamentals (AWS, Azure and GCP) (16h, Intermediate)
19. `CRS-26`: Containers, Docker and Kubernetes Orchestration (20h, Intermediate)
20. `CRS-27`: Infrastructure as Code, GitOps, Deployments and Platform Engineering (14h, Advanced)
21. `CRS-28`: Observability, SLOs, Incidents and Resilience Engineering (16h, Advanced)

**Key Milestones:**
- Tail Latency & Little Law (CRS-05)
- Linux/K8s Diagnostics (CRS-09/26)
- Distributed Failures (CRS-21)
- SLOs, Tracing & Chaos (CRS-28)

- **Capstone:** Write an SLO burn-rate policy, OpenTelemetry trace plan, GameDay plan, and blameless postmortem.
- **Completion Criteria:** Complete Load Balancer, Fault Injector, and Rate Limiter labs + SRE capstone.

## PATH-09: AI Infrastructure Engineer

- **Target Learner:** Backend and platform engineers building production LLM serving, RAG, vector, and agent systems.
- **Entry Requirements:** Strong programming, probability intuition, and systems fundamentals.
- **Courses:** 21 | **Lessons:** 88 | **Estimated Total Time:** 390 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-04` -> `CRS-05` -> `CRS-06` -> `CRS-07` -> `CRS-08` -> `CRS-09` -> `CRS-10` -> `CRS-13` -> `CRS-14` -> `CRS-16` -> `CRS-17` -> `CRS-18` -> `CRS-19` -> `CRS-21` -> `CRS-29` -> `CRS-33` -> `CRS-34` -> `CRS-35`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
5. `CRS-05`: Probability, Statistics and Performance Mathematics (14h, Intermediate)
6. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
7. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
8. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
9. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
10. `CRS-10`: Programming Paradigms, OOP, SOLID and Clean Code (16h, Intermediate)
11. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
12. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
13. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
14. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
15. `CRS-18`: Browser Architecture, HTTP Lifecycle and Web Security (14h, Intermediate)
16. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
17. `CRS-21`: Distributed Systems Fundamentals, Replication and Consistency (22h, Advanced)
18. `CRS-29`: Cryptography, Auth Security and OWASP Application Defense (16h, Intermediate)
19. `CRS-33`: Search Engines, Inverted Indexes and Geospatial Systems (12h, Advanced)
20. `CRS-34`: AI, Machine Learning and LLM Foundations for Engineers (14h, Intermediate)
21. `CRS-35`: GPU Infrastructure, Inference Serving, RAG, Agents and AI Security (18h, Advanced)

**Key Milestones:**
- GPU & Memory Bandwidth (CRS-02)
- Search & Vector Foundations (CRS-33)
- ML/LLM Core (CRS-34)
- Inference Serving, RAG & Guardrails (CRS-35)

- **Capstone:** Architect a multi-tenant RAG + streaming LLM platform with GPU VRAM math, ACL filtering, and prompt-injection defense.
- **Completion Criteria:** Pass VRAM sizing worksheet, hybrid RAG ACL review, and agent safety audit.

## PATH-10: Senior and Staff Software Engineer

- **Target Learner:** Experienced engineers scaling technical influence across multiple systems and teams.
- **Entry Requirements:** Strong backend, database, and production delivery background.
- **Courses:** 28 | **Lessons:** 112 | **Estimated Total Time:** 510 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-04` -> `CRS-05` -> `CRS-06` -> `CRS-07` -> `CRS-08` -> `CRS-09` -> `CRS-10` -> `CRS-11` -> `CRS-12` -> `CRS-13` -> `CRS-14` -> `CRS-15` -> `CRS-16` -> `CRS-17` -> `CRS-19` -> `CRS-20` -> `CRS-21` -> `CRS-22` -> `CRS-23` -> `CRS-25` -> `CRS-26` -> `CRS-27` -> `CRS-28` -> `CRS-36` -> `CRS-39`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
5. `CRS-05`: Probability, Statistics and Performance Mathematics (14h, Intermediate)
6. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
7. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
8. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
9. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
10. `CRS-10`: Programming Paradigms, OOP, SOLID and Clean Code (16h, Intermediate)
11. `CRS-11`: Software Design Patterns and Anti-Patterns (14h, Intermediate)
12. `CRS-12`: Software Engineering, Git, Testing and Delivery Practices (16h, Intermediate)
13. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
14. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
15. `CRS-15`: Non-Relational, Specialized and Modern Storage Systems (12h, Intermediate)
16. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
17. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
18. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
19. `CRS-20`: API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks (14h, Intermediate)
20. `CRS-21`: Distributed Systems Fundamentals, Replication and Consistency (22h, Advanced)
21. `CRS-22`: Consensus, Distributed Transactions, Clocks and Fault Tolerance (24h, Expert)
22. `CRS-23`: High-Level System Design Methodology (18h, Advanced)
23. `CRS-25`: Cloud Architecture Fundamentals (AWS, Azure and GCP) (16h, Intermediate)
24. `CRS-26`: Containers, Docker and Kubernetes Orchestration (20h, Intermediate)
25. `CRS-27`: Infrastructure as Code, GitOps, Deployments and Platform Engineering (14h, Advanced)
26. `CRS-28`: Observability, SLOs, Incidents and Resilience Engineering (16h, Advanced)
27. `CRS-36`: Architectural Styles, DDD and Enterprise System Evolution (16h, Expert)
28. `CRS-39`: Technical Communication, Design Docs and Staff/Principal Leadership (14h, Advanced)

**Key Milestones:**
- Distributed Consensus (CRS-22)
- Observability & Reliability (CRS-28)
- Enterprise Boundaries & DDD (CRS-36)
- RFCs, ADRs & Leadership (CRS-39)

- **Capstone:** Author a multi-team technical RFC with 3 ADRs, rollout plan, SLOs, and authentic STAR stories.
- **Completion Criteria:** Pass architecture style critique, incident command scenario, and leadership capstone.

## PATH-11: Principal Engineer and Software Architect

- **Target Learner:** Staff engineers and architects leading company-wide platform evolution and strategy.
- **Entry Requirements:** Senior/Staff engineering experience across distributed production platforms.
- **Courses:** 39 | **Lessons:** 160 | **Estimated Total Time:** 694 hours
- **Ordered Sequence:** `CRS-01` -> `CRS-02` -> `CRS-03` -> `CRS-04` -> `CRS-05` -> `CRS-06` -> `CRS-07` -> `CRS-08` -> `CRS-09` -> `CRS-10` -> `CRS-11` -> `CRS-12` -> `CRS-13` -> `CRS-14` -> `CRS-15` -> `CRS-16` -> `CRS-17` -> `CRS-18` -> `CRS-19` -> `CRS-20` -> `CRS-21` -> `CRS-22` -> `CRS-23` -> `CRS-24` -> `CRS-25` -> `CRS-26` -> `CRS-27` -> `CRS-28` -> `CRS-29` -> `CRS-30` -> `CRS-31` -> `CRS-32` -> `CRS-33` -> `CRS-34` -> `CRS-35` -> `CRS-36` -> `CRS-37` -> `CRS-38` -> `CRS-39`

**Ordered Course Titles:**
1. `CRS-01`: Computing Fundamentals, Data Representation and Command Line (14h, Beginner)
2. `CRS-02`: CPU Architecture, Memory Hierarchy and Parallel Hardware (18h, Intermediate)
3. `CRS-03`: Core Programming Concepts and Problem Solving (24h, Beginner)
4. `CRS-04`: Discrete Mathematics, Logic and Graph Theory (20h, Intermediate)
5. `CRS-05`: Probability, Statistics and Performance Mathematics (14h, Intermediate)
6. `CRS-06`: Complexity Analysis, Linear Structures and Hash Tables (22h, Intermediate)
7. `CRS-07`: Trees, Heaps, Graphs, Dynamic Programming and Strings (30h, Advanced)
8. `CRS-08`: Processes, Threads, Scheduling and Concurrency (20h, Intermediate)
9. `CRS-09`: Virtual Memory, File Systems, Linux Internals and Containers (18h, Intermediate)
10. `CRS-10`: Programming Paradigms, OOP, SOLID and Clean Code (16h, Intermediate)
11. `CRS-11`: Software Design Patterns and Anti-Patterns (14h, Intermediate)
12. `CRS-12`: Software Engineering, Git, Testing and Delivery Practices (16h, Intermediate)
13. `CRS-13`: Relational Modeling and SQL Mastery (20h, Intermediate)
14. `CRS-14`: Database Internals, Indexing, Transactions and Scaling (24h, Advanced)
15. `CRS-15`: Non-Relational, Specialized and Modern Storage Systems (12h, Intermediate)
16. `CRS-16`: Network Protocols, Addressing and Transport Internals (18h, Intermediate)
17. `CRS-17`: Application Protocols, Load Balancing, CDNs and Troubleshooting (14h, Intermediate)
18. `CRS-18`: Browser Architecture, HTTP Lifecycle and Web Security (14h, Intermediate)
19. `CRS-19`: Backend Services, Authentication and Reliable Request Handling (22h, Intermediate)
20. `CRS-20`: API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks (14h, Intermediate)
21. `CRS-21`: Distributed Systems Fundamentals, Replication and Consistency (22h, Advanced)
22. `CRS-22`: Consensus, Distributed Transactions, Clocks and Fault Tolerance (24h, Expert)
23. `CRS-23`: High-Level System Design Methodology (18h, Advanced)
24. `CRS-24`: Low-Level Object and Component Design (LLD) (16h, Intermediate)
25. `CRS-25`: Cloud Architecture Fundamentals (AWS, Azure and GCP) (16h, Intermediate)
26. `CRS-26`: Containers, Docker and Kubernetes Orchestration (20h, Intermediate)
27. `CRS-27`: Infrastructure as Code, GitOps, Deployments and Platform Engineering (14h, Advanced)
28. `CRS-28`: Observability, SLOs, Incidents and Resilience Engineering (16h, Advanced)
29. `CRS-29`: Cryptography, Auth Security and OWASP Application Defense (16h, Intermediate)
30. `CRS-30`: Infrastructure, Container, Cloud and Supply Chain Security (12h, Advanced)
31. `CRS-31`: Message Queues, Event Streaming, Kafka and Event-Driven Design (16h, Advanced)
32. `CRS-32`: Data Engineering Pipelines, Warehouses and Lakehouses (14h, Advanced)
33. `CRS-33`: Search Engines, Inverted Indexes and Geospatial Systems (12h, Advanced)
34. `CRS-34`: AI, Machine Learning and LLM Foundations for Engineers (14h, Intermediate)
35. `CRS-35`: GPU Infrastructure, Inference Serving, RAG, Agents and AI Security (18h, Advanced)
36. `CRS-36`: Architectural Styles, DDD and Enterprise System Evolution (16h, Expert)
37. `CRS-37`: Core Web, Storage, Social and Messaging Case Studies (12 Systems) (24h, Advanced)
38. `CRS-38`: Commerce, Collaborative, Distributed Data, AI and Platform Case Studies (13 Systems) (28h, Expert)
39. `CRS-39`: Technical Communication, Design Docs and Staff/Principal Leadership (14h, Advanced)

**Key Milestones:**
- All Core CS & Distributed Systems
- Cloud, Security & AI Infrastructure
- All 25 Core Case Studies
- Technical Strategy & Governance

- **Capstone:** Deliver a multi-year platform evolution strategy balancing cost, reliability, security, and org Conway boundaries.
- **Completion Criteria:** Complete all 39 courses, core capstones, and principal-level architecture review.
