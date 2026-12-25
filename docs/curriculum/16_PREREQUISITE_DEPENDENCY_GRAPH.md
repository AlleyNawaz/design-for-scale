# 16. Prerequisite Dependency Graph

Project: Design for Scale
Phase: Step 03 (Validated Acyclic DAG via `docs/curriculum/validate.mjs`)

All course and lesson prerequisites form strict Directed Acyclic Graphs (DAGs). Kahn topological sort confirmed **0 missing references** and **0 circular cycles** across **76 course edges** and **238 lesson edges**.

## 1. Domain Dependency Graph

```mermaid
flowchart LR
  DOM-01["DOM-01: Computer and Digital Foundations"]
  DOM-02["DOM-02: Computer Architecture and Organization"]
  DOM-03["DOM-03: Programming Fundamentals"]
  DOM-04["DOM-04: Mathematics and Discrete Structures for Computer Science"]
  DOM-05["DOM-05: Data Structures and Algorithms"]
  DOM-06["DOM-06: Operating Systems"]
  DOM-07["DOM-07: Programming Paradigms and Software Design"]
  DOM-08["DOM-08: Software Engineering and Development Practices"]
  DOM-09["DOM-09: Databases and Database Internals"]
  DOM-10["DOM-10: Computer Networking"]
  DOM-11["DOM-11: Web and Internet Engineering"]
  DOM-12["DOM-12: Backend Engineering"]
  DOM-13["DOM-13: Distributed Systems"]
  DOM-14["DOM-14: System Design"]
  DOM-15["DOM-15: Cloud Computing"]
  DOM-16["DOM-16: DevOps and Platform Engineering"]
  DOM-17["DOM-17: Site Reliability Engineering"]
  DOM-18["DOM-18: Cybersecurity and Application Security"]
  DOM-19["DOM-19: Messaging and Event-Driven Architecture"]
  DOM-20["DOM-20: Data Engineering and Search Systems"]
  DOM-21["DOM-21: AI and Machine Learning Infrastructure"]
  DOM-22["DOM-22: Software Architecture and Enterprise Systems"]
  DOM-23["DOM-23: Real-World System Design Case Studies"]
  DOM-24["DOM-24: Engineering Leadership and Technical Communication"]
  DOM-01 --> DOM-02
  DOM-01 --> DOM-03
  DOM-01 --> DOM-04
  DOM-01 --> DOM-10
  DOM-02 --> DOM-06
  DOM-02 --> DOM-21
  DOM-03 --> DOM-05
  DOM-03 --> DOM-06
  DOM-03 --> DOM-07
  DOM-03 --> DOM-08
  DOM-03 --> DOM-09
  DOM-03 --> DOM-11
  DOM-03 --> DOM-21
  DOM-04 --> DOM-05
  DOM-04 --> DOM-09
  DOM-04 --> DOM-14
  DOM-04 --> DOM-17
  DOM-04 --> DOM-21
  DOM-05 --> DOM-09
  DOM-05 --> DOM-14
  DOM-05 --> DOM-20
  DOM-06 --> DOM-09
  DOM-06 --> DOM-12
  DOM-06 --> DOM-13
  DOM-06 --> DOM-15
  DOM-06 --> DOM-16
  DOM-07 --> DOM-08
  DOM-07 --> DOM-14
  DOM-08 --> DOM-16
  DOM-08 --> DOM-24
  DOM-09 --> DOM-12
  DOM-09 --> DOM-13
  DOM-09 --> DOM-14
  DOM-09 --> DOM-20
  DOM-10 --> DOM-11
  DOM-10 --> DOM-12
  DOM-10 --> DOM-13
  DOM-10 --> DOM-15
  DOM-11 --> DOM-18
  DOM-12 --> DOM-14
  DOM-12 --> DOM-18
  DOM-12 --> DOM-19
  DOM-13 --> DOM-14
  DOM-13 --> DOM-17
  DOM-13 --> DOM-19
  DOM-13 --> DOM-21
  DOM-13 --> DOM-22
  DOM-13 --> DOM-23
  DOM-14 --> DOM-22
  DOM-14 --> DOM-23
  DOM-15 --> DOM-16
  DOM-15 --> DOM-18
  DOM-16 --> DOM-17
  DOM-16 --> DOM-18
  DOM-16 --> DOM-22
  DOM-17 --> DOM-24
  DOM-19 --> DOM-20
  DOM-19 --> DOM-23
  DOM-20 --> DOM-21
  DOM-20 --> DOM-23
  DOM-21 --> DOM-23
  DOM-22 --> DOM-24
```

## 2. Course Prerequisite Graph (All 39 Courses)

```mermaid
flowchart TD
  CRS-01["CRS-01: Computing Fundamentals, Data Represent"]
  CRS-02["CRS-02: CPU Architecture, Memory Hierarchy and"]
  CRS-03["CRS-03: Core Programming Concepts and Problem "]
  CRS-04["CRS-04: Discrete Mathematics, Logic and Graph "]
  CRS-05["CRS-05: Probability, Statistics and Performanc"]
  CRS-06["CRS-06: Complexity Analysis, Linear Structures"]
  CRS-07["CRS-07: Trees, Heaps, Graphs, Dynamic Programm"]
  CRS-08["CRS-08: Processes, Threads, Scheduling and Con"]
  CRS-09["CRS-09: Virtual Memory, File Systems, Linux In"]
  CRS-10["CRS-10: Programming Paradigms, OOP, SOLID and "]
  CRS-11["CRS-11: Software Design Patterns and Anti-Patt"]
  CRS-12["CRS-12: Software Engineering, Git, Testing and"]
  CRS-13["CRS-13: Relational Modeling and SQL Mastery"]
  CRS-14["CRS-14: Database Internals, Indexing, Transact"]
  CRS-15["CRS-15: Non-Relational, Specialized and Modern"]
  CRS-16["CRS-16: Network Protocols, Addressing and Tran"]
  CRS-17["CRS-17: Application Protocols, Load Balancing,"]
  CRS-18["CRS-18: Browser Architecture, HTTP Lifecycle a"]
  CRS-19["CRS-19: Backend Services, Authentication and R"]
  CRS-20["CRS-20: API Engineering: REST, GraphQL, gRPC, "]
  CRS-21["CRS-21: Distributed Systems Fundamentals, Repl"]
  CRS-22["CRS-22: Consensus, Distributed Transactions, C"]
  CRS-23["CRS-23: High-Level System Design Methodology"]
  CRS-24["CRS-24: Low-Level Object and Component Design "]
  CRS-25["CRS-25: Cloud Architecture Fundamentals (AWS, "]
  CRS-26["CRS-26: Containers, Docker and Kubernetes Orch"]
  CRS-27["CRS-27: Infrastructure as Code, GitOps, Deploy"]
  CRS-28["CRS-28: Observability, SLOs, Incidents and Res"]
  CRS-29["CRS-29: Cryptography, Auth Security and OWASP "]
  CRS-30["CRS-30: Infrastructure, Container, Cloud and S"]
  CRS-31["CRS-31: Message Queues, Event Streaming, Kafka"]
  CRS-32["CRS-32: Data Engineering Pipelines, Warehouses"]
  CRS-33["CRS-33: Search Engines, Inverted Indexes and G"]
  CRS-34["CRS-34: AI, Machine Learning and LLM Foundatio"]
  CRS-35["CRS-35: GPU Infrastructure, Inference Serving,"]
  CRS-36["CRS-36: Architectural Styles, DDD and Enterpri"]
  CRS-37["CRS-37: Core Web, Storage, Social and Messagin"]
  CRS-38["CRS-38: Commerce, Collaborative, Distributed D"]
  CRS-39["CRS-39: Technical Communication, Design Docs a"]
  CRS-01 --> CRS-02
  CRS-01 --> CRS-03
  CRS-01 --> CRS-04
  CRS-04 --> CRS-05
  CRS-03 --> CRS-06
  CRS-04 --> CRS-06
  CRS-06 --> CRS-07
  CRS-02 --> CRS-08
  CRS-03 --> CRS-08
  CRS-08 --> CRS-09
  CRS-03 --> CRS-10
  CRS-10 --> CRS-11
  CRS-03 --> CRS-12
  CRS-10 --> CRS-12
  CRS-03 --> CRS-13
  CRS-04 --> CRS-13
  CRS-07 --> CRS-14
  CRS-09 --> CRS-14
  CRS-13 --> CRS-14
  CRS-14 --> CRS-15
  CRS-01 --> CRS-16
  CRS-16 --> CRS-17
  CRS-03 --> CRS-18
  CRS-17 --> CRS-18
  CRS-08 --> CRS-19
  CRS-14 --> CRS-19
  CRS-17 --> CRS-19
  CRS-19 --> CRS-20
  CRS-08 --> CRS-21
  CRS-14 --> CRS-21
  CRS-17 --> CRS-21
  CRS-21 --> CRS-22
  CRS-05 --> CRS-23
  CRS-15 --> CRS-23
  CRS-20 --> CRS-23
  CRS-21 --> CRS-23
  CRS-06 --> CRS-24
  CRS-11 --> CRS-24
  CRS-09 --> CRS-25
  CRS-17 --> CRS-25
  CRS-09 --> CRS-26
  CRS-25 --> CRS-26
  CRS-12 --> CRS-27
  CRS-26 --> CRS-27
  CRS-05 --> CRS-28
  CRS-21 --> CRS-28
  CRS-26 --> CRS-28
  CRS-18 --> CRS-29
  CRS-19 --> CRS-29
  CRS-25 --> CRS-30
  CRS-26 --> CRS-30
  CRS-29 --> CRS-30
  CRS-19 --> CRS-31
  CRS-21 --> CRS-31
  CRS-14 --> CRS-32
  CRS-31 --> CRS-32
  CRS-07 --> CRS-33
  CRS-14 --> CRS-33
  CRS-03 --> CRS-34
  CRS-05 --> CRS-34
  CRS-02 --> CRS-35
  CRS-21 --> CRS-35
  CRS-33 --> CRS-35
  CRS-34 --> CRS-35
  CRS-22 --> CRS-36
  CRS-23 --> CRS-36
  CRS-27 --> CRS-36
  CRS-23 --> CRS-37
  CRS-31 --> CRS-37
  CRS-22 --> CRS-38
  CRS-33 --> CRS-38
  CRS-35 --> CRS-38
  CRS-37 --> CRS-38
  CRS-12 --> CRS-39
  CRS-28 --> CRS-39
  CRS-36 --> CRS-39
```

## 3. Graph Validation Rules

1. No circular prerequisites at either course or lesson level.
2. Every prerequisite ID resolves to an existing course or lesson.
3. Every advanced course depends explicitly on the foundational courses whose concepts it assumes.
4. Shared foundations (`CRS-01`..`CRS-09`, `CRS-13`..`CRS-17`) are referenced instead of duplicated.
5. Every course appears in at least one learning path, ordered after all of its course prerequisites.
6. UI note: Prerequisite badges guide learners without hard-locking experienced engineers from jumping ahead.
