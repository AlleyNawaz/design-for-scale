# 03. Complete Course Catalog

Project: Design for Scale
Phase: Step 03 (Canonical Source: `docs/curriculum/curriculum-data.json`)

Design for Scale comprises **39 structured courses** totaling **694 estimated study hours** across **59 modules** and **160 specific lessons**.

| Course ID | Course Title | Domain | Difficulty | Modules | Lessons | Hours | Prerequisites |
| --- | --- | --- | --- | ---: | ---: | ---: | --- |
| `CRS-01` | Computing Fundamentals, Data Representation and Command Line | `DOM-01` | Beginner | 2 | 6 | 14h | None |
| `CRS-02` | CPU Architecture, Memory Hierarchy and Parallel Hardware | `DOM-02` | Intermediate | 2 | 6 | 18h | CRS-01 |
| `CRS-03` | Core Programming Concepts and Problem Solving | `DOM-03` | Beginner | 2 | 6 | 24h | CRS-01 |
| `CRS-04` | Discrete Mathematics, Logic and Graph Theory | `DOM-04` | Intermediate | 2 | 4 | 20h | CRS-01 |
| `CRS-05` | Probability, Statistics and Performance Mathematics | `DOM-04` | Intermediate | 1 | 2 | 14h | CRS-04 |
| `CRS-06` | Complexity Analysis, Linear Structures and Hash Tables | `DOM-05` | Intermediate | 2 | 5 | 22h | CRS-03, CRS-04 |
| `CRS-07` | Trees, Heaps, Graphs, Dynamic Programming and Strings | `DOM-05` | Advanced | 2 | 5 | 30h | CRS-06 |
| `CRS-08` | Processes, Threads, Scheduling and Concurrency | `DOM-06` | Intermediate | 2 | 5 | 20h | CRS-02, CRS-03 |
| `CRS-09` | Virtual Memory, File Systems, Linux Internals and Containers | `DOM-06` | Intermediate | 2 | 4 | 18h | CRS-08 |
| `CRS-10` | Programming Paradigms, OOP, SOLID and Clean Code | `DOM-07` | Intermediate | 2 | 4 | 16h | CRS-03 |
| `CRS-11` | Software Design Patterns and Anti-Patterns | `DOM-07` | Intermediate | 1 | 3 | 14h | CRS-10 |
| `CRS-12` | Software Engineering, Git, Testing and Delivery Practices | `DOM-08` | Intermediate | 2 | 4 | 16h | CRS-03, CRS-10 |
| `CRS-13` | Relational Modeling and SQL Mastery | `DOM-09` | Intermediate | 2 | 4 | 20h | CRS-03, CRS-04 |
| `CRS-14` | Database Internals, Indexing, Transactions and Scaling | `DOM-09` | Advanced | 2 | 6 | 24h | CRS-07, CRS-09, CRS-13 |
| `CRS-15` | Non-Relational, Specialized and Modern Storage Systems | `DOM-09` | Intermediate | 1 | 2 | 12h | CRS-14 |
| `CRS-16` | Network Protocols, Addressing and Transport Internals | `DOM-10` | Intermediate | 2 | 5 | 18h | CRS-01 |
| `CRS-17` | Application Protocols, Load Balancing, CDNs and Troubleshooting | `DOM-10` | Intermediate | 2 | 4 | 14h | CRS-16 |
| `CRS-18` | Browser Architecture, HTTP Lifecycle and Web Security | `DOM-11` | Intermediate | 1 | 3 | 14h | CRS-03, CRS-17 |
| `CRS-19` | Backend Services, Authentication and Reliable Request Handling | `DOM-12` | Intermediate | 2 | 5 | 22h | CRS-08, CRS-14, CRS-17 |
| `CRS-20` | API Engineering: REST, GraphQL, gRPC, Rate Limiting and Webhooks | `DOM-12` | Intermediate | 1 | 3 | 14h | CRS-19 |
| `CRS-21` | Distributed Systems Fundamentals, Replication and Consistency | `DOM-13` | Advanced | 1 | 4 | 22h | CRS-08, CRS-14, CRS-17 |
| `CRS-22` | Consensus, Distributed Transactions, Clocks and Fault Tolerance | `DOM-13` | Expert | 2 | 5 | 24h | CRS-21 |
| `CRS-23` | High-Level System Design Methodology | `DOM-14` | Advanced | 1 | 3 | 18h | CRS-05, CRS-15, CRS-20, CRS-21 |
| `CRS-24` | Low-Level Object and Component Design (LLD) | `DOM-14` | Intermediate | 1 | 3 | 16h | CRS-06, CRS-11 |
| `CRS-25` | Cloud Architecture Fundamentals (AWS, Azure and GCP) | `DOM-15` | Intermediate | 1 | 3 | 16h | CRS-09, CRS-17 |
| `CRS-26` | Containers, Docker and Kubernetes Orchestration | `DOM-16` | Intermediate | 1 | 3 | 20h | CRS-09, CRS-25 |
| `CRS-27` | Infrastructure as Code, GitOps, Deployments and Platform Engineering | `DOM-16` | Advanced | 1 | 2 | 14h | CRS-12, CRS-26 |
| `CRS-28` | Observability, SLOs, Incidents and Resilience Engineering | `DOM-17` | Advanced | 2 | 4 | 16h | CRS-05, CRS-21, CRS-26 |
| `CRS-29` | Cryptography, Auth Security and OWASP Application Defense | `DOM-18` | Intermediate | 2 | 3 | 16h | CRS-18, CRS-19 |
| `CRS-30` | Infrastructure, Container, Cloud and Supply Chain Security | `DOM-18` | Advanced | 1 | 2 | 12h | CRS-25, CRS-26, CRS-29 |
| `CRS-31` | Message Queues, Event Streaming, Kafka and Event-Driven Design | `DOM-19` | Advanced | 1 | 3 | 16h | CRS-19, CRS-21 |
| `CRS-32` | Data Engineering Pipelines, Warehouses and Lakehouses | `DOM-20` | Advanced | 1 | 2 | 14h | CRS-14, CRS-31 |
| `CRS-33` | Search Engines, Inverted Indexes and Geospatial Systems | `DOM-20` | Advanced | 1 | 2 | 12h | CRS-07, CRS-14 |
| `CRS-34` | AI, Machine Learning and LLM Foundations for Engineers | `DOM-21` | Intermediate | 1 | 2 | 14h | CRS-03, CRS-05 |
| `CRS-35` | GPU Infrastructure, Inference Serving, RAG, Agents and AI Security | `DOM-21` | Advanced | 1 | 3 | 18h | CRS-02, CRS-21, CRS-33, CRS-34 |
| `CRS-36` | Architectural Styles, DDD and Enterprise System Evolution | `DOM-22` | Expert | 1 | 2 | 16h | CRS-22, CRS-23, CRS-27 |
| `CRS-37` | Core Web, Storage, Social and Messaging Case Studies (12 Systems) | `DOM-23` | Advanced | 2 | 12 | 24h | CRS-23, CRS-31 |
| `CRS-38` | Commerce, Collaborative, Distributed Data, AI and Platform Case Studies (13 Systems) | `DOM-23` | Expert | 2 | 13 | 28h | CRS-22, CRS-33, CRS-35, CRS-37 |
| `CRS-39` | Technical Communication, Design Docs and Staff/Principal Leadership | `DOM-24` | Advanced | 1 | 3 | 14h | CRS-12, CRS-28, CRS-36 |

## Course Design Standards

- Every course specifies measurable outcomes, target audience, prior knowledge, skills gained, related courses, next recommended course, and a capstone or final project.
- Every module contains at least 1 specific lesson with explicit learning objectives (zero empty modules).
- Every course belongs to at least one learning path (zero orphan courses).
- Shared foundations (e.g., `CRS-01`, `CRS-03`, `CRS-04`, `CRS-08`, `CRS-13`, `CRS-16`) are reused across paths instead of duplicated.
