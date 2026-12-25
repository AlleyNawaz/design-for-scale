# 14. Complete Lesson Inventory

Project: Design for Scale
Phase: Step 03 (Canonical Source: `docs/curriculum/curriculum-data.json`)

Master flat inventory of all **160 specific lessons**. Existing authored assets are explicitly distinguished from syllabus blueprints ready for Step 04 lesson writing.

- **Authored Level 4 lessons linked:** 13 / 13 existing repo lessons
- **Deep Case Studies linked:** 8 / 8 existing deep case guides
- **Blueprint-only lessons remaining to write in Step 04:** 131

| Lesson ID | Specific Title | Domain | Course | Module | Type | Difficulty | Time | Prereqs | Status |
| --- | --- | --- | --- | --- | --- | --- | ---: | --- | --- |
| `LES-001` | How CPU, RAM, Storage and Peripherals Run a Program | `DOM-01` | `CRS-01` | `MOD-01-01` | `conceptual` | Beginner | 45m | None | Authored (L4: `cpu-memory-storage`) |
| `LES-002` | Binary, Hexadecimal, Bits, Bytes and Integer Representation | `DOM-01` | `CRS-01` | `MOD-01-01` | `conceptual` | Beginner | 60m | LES-001 | Blueprint Ready |
| `LES-003` | Character Encoding, ASCII, Unicode, UTF-8 and File Formats | `DOM-01` | `CRS-01` | `MOD-01-01` | `conceptual` | Beginner | 50m | LES-002 | Blueprint Ready |
| `LES-004` | How Compilers, Interpreters and Virtual Machines Execute Code | `DOM-01` | `CRS-01` | `MOD-01-02` | `conceptual` | Beginner | 50m | LES-001 | Blueprint Ready |
| `LES-005` | Command-Line Fundamentals, Pipes, Redirection and Filesystems | `DOM-01` | `CRS-01` | `MOD-01-02` | `lab` | Beginner | 60m | LES-001 | Blueprint Ready |
| `LES-006` | Environment Variables, Configuration and Inspecting Processes | `DOM-01` | `CRS-01` | `MOD-01-02` | `conceptual` | Beginner | 45m | LES-005 | Blueprint Ready |
| `LES-007` | Registers, ALU, Control Unit and the Fetch-Decode-Execute Cycle | `DOM-02` | `CRS-02` | `MOD-02-01` | `conceptual` | Intermediate | 55m | LES-002 | Authored (L4: `cpu-memory-storage`) |
| `LES-008` | Assembly Fundamentals, Calling Conventions and Stack Frames | `DOM-02` | `CRS-02` | `MOD-02-01` | `programming` | Intermediate | 60m | LES-007 | Blueprint Ready |
| `LES-009` | Pipelining, Hazards and Branch Prediction | `DOM-02` | `CRS-02` | `MOD-02-01` | `conceptual` | Advanced | 55m | LES-007 | Blueprint Ready |
| `LES-010` | L1/L2/L3 Cache Hierarchy, Cache Lines and False Sharing | `DOM-02` | `CRS-02` | `MOD-02-02` | `conceptual` | Intermediate | 60m | LES-007 | Blueprint Ready |
| `LES-011` | Interrupts, DMA, Storage Devices (NVMe/SSD/HDD) and I/O Latency | `DOM-02` | `CRS-02` | `MOD-02-02` | `conceptual` | Intermediate | 50m | LES-010 | Blueprint Ready |
| `LES-012` | Multicore Processors, SIMD and GPU Architecture Fundamentals | `DOM-02` | `CRS-02` | `MOD-02-02` | `conceptual` | Intermediate | 55m | LES-010 | Blueprint Ready |
| `LES-013` | Variables, Types, Expressions, Operators and Conditionals | `DOM-03` | `CRS-03` | `MOD-03-01` | `programming` | Beginner | 50m | LES-002 | Blueprint Ready |
| `LES-014` | Loops, Iteration Patterns, Functions, Scope and Closures | `DOM-03` | `CRS-03` | `MOD-03-01` | `programming` | Beginner | 60m | LES-013 | Blueprint Ready |
| `LES-015` | Arrays, Strings and Immutability Across Languages | `DOM-03` | `CRS-03` | `MOD-03-01` | `programming` | Beginner | 50m | LES-014 | Blueprint Ready |
| `LES-016` | Pointers, References, Stack vs Heap and Garbage Collection Basics | `DOM-03` | `CRS-03` | `MOD-03-02` | `programming` | Intermediate | 65m | LES-015 | Blueprint Ready |
| `LES-017` | Recursion, Base Cases and Converting Recursion to Iteration | `DOM-03` | `CRS-03` | `MOD-03-02` | `programming` | Beginner | 55m | LES-014 | Blueprint Ready |
| `LES-018` | Error Handling, Modules, File I/O, Debugging and Basic Testing | `DOM-03` | `CRS-03` | `MOD-03-02` | `programming` | Beginner | 60m | LES-016 | Blueprint Ready |
| `LES-019` | Propositional Logic, Boolean Algebra and De Morgan Laws | `DOM-04` | `CRS-04` | `MOD-04-01` | `conceptual` | Beginner | 50m | None | Blueprint Ready |
| `LES-020` | Sets, Relations, Functions and Mathematical Induction | `DOM-04` | `CRS-04` | `MOD-04-01` | `conceptual` | Intermediate | 55m | LES-019 | Blueprint Ready |
| `LES-021` | Combinatorics, Modular Arithmetic and Recurrence Relations | `DOM-04` | `CRS-04` | `MOD-04-01` | `conceptual` | Intermediate | 60m | LES-020 | Blueprint Ready |
| `LES-022` | Graphs, Trees, DAGs, Connectivity and Real Engineering Models | `DOM-04` | `CRS-04` | `MOD-04-02` | `conceptual` | Intermediate | 50m | LES-020 | Blueprint Ready |
| `LES-023` | Probability, Bayes Rule and the Birthday Paradox in Distributed IDs | `DOM-04` | `CRS-05` | `MOD-05-01` | `conceptual` | Intermediate | 55m | LES-021 | Blueprint Ready |
| `LES-024` | Mean vs Percentiles, Tail Latency Amplification and Little Law | `DOM-04` | `CRS-05` | `MOD-05-01` | `system-design` | Intermediate | 60m | LES-023 | Authored (L4: `estimation-littles-law`) |
| `LES-025` | Big O, Big Omega, Big Theta and Amortized Complexity | `DOM-05` | `CRS-06` | `MOD-06-01` | `algorithm` | Beginner | 50m | LES-021 | Blueprint Ready |
| `LES-026` | Dynamic Arrays, Linked Lists, Stacks, Queues and Deques | `DOM-05` | `CRS-06` | `MOD-06-01` | `algorithm` | Beginner | 60m | LES-025, LES-016 | Blueprint Ready |
| `LES-027` | Hash Tables, Hash Functions, Collision Handling and Sets/Maps | `DOM-05` | `CRS-06` | `MOD-06-01` | `algorithm` | Intermediate | 65m | LES-025 | Blueprint Ready |
| `LES-028` | Binary Search, Sorting Algorithms and Divide-and-Conquer | `DOM-05` | `CRS-06` | `MOD-06-02` | `algorithm` | Intermediate | 70m | LES-026 | Blueprint Ready |
| `LES-029` | Two Pointers, Sliding Window, Prefix Sums and Bit Manipulation | `DOM-05` | `CRS-06` | `MOD-06-02` | `algorithm` | Intermediate | 60m | LES-027, LES-028 | Blueprint Ready |
| `LES-030` | Binary Trees, BSTs, AVL Trees and Red-Black Trees | `DOM-05` | `CRS-07` | `MOD-07-01` | `algorithm` | Intermediate | 65m | LES-017, LES-028 | Blueprint Ready |
| `LES-031` | Heaps, Priority Queues, Tries and Union-Find (Disjoint Sets) | `DOM-05` | `CRS-07` | `MOD-07-01` | `algorithm` | Intermediate | 65m | LES-030 | Blueprint Ready |
| `LES-032` | Graph Traversal (BFS, DFS), Topological Sort and Shortest Paths | `DOM-05` | `CRS-07` | `MOD-07-02` | `algorithm` | Intermediate | 70m | LES-022, LES-031 | Blueprint Ready |
| `LES-033` | Backtracking, Greedy Algorithms and Dynamic Programming | `DOM-05` | `CRS-07` | `MOD-07-02` | `algorithm` | Advanced | 75m | LES-017, LES-025 | Blueprint Ready |
| `LES-034` | String Algorithms, Pattern Matching and Randomized Structures | `DOM-05` | `CRS-07` | `MOD-07-02` | `algorithm` | Advanced | 60m | LES-027, LES-031 | Blueprint Ready |
| `LES-035` | Kernel Space, User Space, System Calls, Processes and Threads | `DOM-06` | `CRS-08` | `MOD-08-01` | `os` | Intermediate | 60m | LES-007, LES-016 | Authored (L4: `processes-threads-virtual-memory`) |
| `LES-036` | CPU Scheduling Algorithms, Preemption and Throughput vs Latency | `DOM-06` | `CRS-08` | `MOD-08-01` | `os` | Intermediate | 55m | LES-035 | Blueprint Ready |
| `LES-037` | Concurrency vs Parallelism, Race Conditions, Mutexes and Semaphores | `DOM-06` | `CRS-08` | `MOD-08-02` | `os` | Intermediate | 65m | LES-035 | Blueprint Ready |
| `LES-038` | Deadlocks, Livelocks, Starvation and Lock-Ordering Prevention | `DOM-06` | `CRS-08` | `MOD-08-02` | `os` | Intermediate | 55m | LES-037 | Blueprint Ready |
| `LES-039` | Signals, Inter-Process Communication (Pipes, Shared Memory, Sockets) | `DOM-06` | `CRS-08` | `MOD-08-02` | `os` | Intermediate | 50m | LES-035 | Blueprint Ready |
| `LES-040` | Virtual Memory, Page Tables, TLB, Page Faults and Replacement | `DOM-06` | `CRS-09` | `MOD-09-01` | `os` | Intermediate | 65m | LES-010, LES-035 | Authored (L4: `processes-threads-virtual-memory`) |
| `LES-041` | File Systems, Inodes, File Descriptors, Journaling and fsync | `DOM-06` | `CRS-09` | `MOD-09-01` | `os` | Intermediate | 60m | LES-011, LES-035 | Blueprint Ready |
| `LES-042` | Linux Diagnostics: Processes, Memory, I/O and Networking Tools | `DOM-06` | `CRS-09` | `MOD-09-02` | `lab` | Intermediate | 55m | LES-005, LES-041 | Blueprint Ready |
| `LES-043` | Linux Namespaces, Cgroups and How Containers Actually Work | `DOM-06` | `CRS-09` | `MOD-09-02` | `os` | Intermediate | 55m | LES-040, LES-041 | Blueprint Ready |
| `LES-044` | Procedural, Object-Oriented, Functional and Declarative Paradigms | `DOM-07` | `CRS-10` | `MOD-10-01` | `programming` | Intermediate | 50m | LES-014 | Blueprint Ready |
| `LES-045` | Encapsulation, Abstraction, Inheritance, Polymorphism and Composition | `DOM-07` | `CRS-10` | `MOD-10-01` | `programming` | Beginner | 60m | LES-044 | Blueprint Ready |
| `LES-046` | SOLID Principles, Dependency Injection, Coupling and Cohesion | `DOM-07` | `CRS-10` | `MOD-10-02` | `architecture` | Intermediate | 60m | LES-045 | Blueprint Ready |
| `LES-047` | DRY, KISS, YAGNI, Clean Code Organization and Safe Refactoring | `DOM-07` | `CRS-10` | `MOD-10-02` | `programming` | Intermediate | 50m | LES-046 | Blueprint Ready |
| `LES-048` | Creational Patterns: Factory, Builder, Prototype and Singleton Risks | `DOM-07` | `CRS-11` | `MOD-11-01` | `programming` | Intermediate | 55m | LES-046 | Blueprint Ready |
| `LES-049` | Structural Patterns: Adapter, Decorator, Facade, Proxy and Composite | `DOM-07` | `CRS-11` | `MOD-11-01` | `programming` | Intermediate | 55m | LES-048 | Blueprint Ready |
| `LES-050` | Behavioral Patterns, State Machines and Common Anti-Patterns | `DOM-07` | `CRS-11` | `MOD-11-01` | `programming` | Intermediate | 60m | LES-049 | Blueprint Ready |
| `LES-051` | SDLC, Requirements Engineering, Agile, Scrum and Kanban | `DOM-08` | `CRS-12` | `MOD-12-01` | `conceptual` | Beginner | 45m | LES-018 | Blueprint Ready |
| `LES-052` | Git Internals, Branching Strategies, Rebasing, PRs and Code Reviews | `DOM-08` | `CRS-12` | `MOD-12-01` | `lab` | Intermediate | 60m | LES-005 | Blueprint Ready |
| `LES-053` | Unit, Integration, Contract and E2E Testing with TDD | `DOM-08` | `CRS-12` | `MOD-12-02` | `programming` | Intermediate | 60m | LES-046 | Blueprint Ready |
| `LES-054` | CI/CD Basics, Semantic Versioning, Tech Debt and Maintenance | `DOM-08` | `CRS-12` | `MOD-12-02` | `conceptual` | Intermediate | 50m | LES-052, LES-053 | Blueprint Ready |
| `LES-055` | Relational Model, Keys, Foreign Keys and Integrity Constraints | `DOM-09` | `CRS-13` | `MOD-13-01` | `database` | Beginner | 50m | LES-020 | Blueprint Ready |
| `LES-056` | Normalization (1NF, 2NF, 3NF, BCNF) vs Controlled Denormalization | `DOM-09` | `CRS-13` | `MOD-13-01` | `database` | Intermediate | 55m | LES-055 | Blueprint Ready |
| `LES-057` | SQL Joins, NULL Three-Valued Logic, Grouping and Subqueries | `DOM-09` | `CRS-13` | `MOD-13-02` | `database` | Beginner | 60m | LES-055 | Blueprint Ready |
| `LES-058` | CTEs, Recursive Queries and Window Functions | `DOM-09` | `CRS-13` | `MOD-13-02` | `database` | Intermediate | 60m | LES-057 | Blueprint Ready |
| `LES-059` | How a Relational Database Executes a SQL Query and Uses Buffer Pools | `DOM-09` | `CRS-14` | `MOD-14-01` | `database` | Intermediate | 60m | LES-041, LES-057 | Blueprint Ready |
| `LES-060` | How B-Tree and B+Tree Indexes Reduce Disk Reads | `DOM-09` | `CRS-14` | `MOD-14-01` | `database` | Intermediate | 65m | LES-030, LES-059 | Authored (L4: `btree-lsm-indexes`) |
| `LES-061` | LSM Trees, SSTables, Memtables, Compaction and Write-Ahead Logging | `DOM-09` | `CRS-14` | `MOD-14-01` | `database` | Advanced | 65m | LES-034, LES-060 | Authored (L4: `btree-lsm-indexes`) |
| `LES-062` | ACID Transactions, Locks, MVCC and Isolation Anomalies | `DOM-09` | `CRS-14` | `MOD-14-02` | `database` | Advanced | 70m | LES-038, LES-061 | Authored (L4: `acid-mvcc-isolation`) |
| `LES-063` | Connection Pooling, Read Replicas, Partitioning and Sharding | `DOM-09` | `CRS-14` | `MOD-14-02` | `database` | Advanced | 65m | LES-062 | Blueprint Ready |
| `LES-064` | Database Security, Least Privilege, Encryption and Audit Trails | `DOM-09` | `CRS-14` | `MOD-14-02` | `database` | Intermediate | 45m | LES-055 | Blueprint Ready |
| `LES-065` | Key-Value, Document and Wide-Column Stores (Redis, MongoDB, Cassandra) | `DOM-09` | `CRS-15` | `MOD-15-01` | `database` | Intermediate | 60m | LES-061, LES-063 | Blueprint Ready |
| `LES-066` | Graph, Time-Series, Object Storage and Distributed SQL (NewSQL) | `DOM-09` | `CRS-15` | `MOD-15-01` | `database` | Intermediate | 55m | LES-065 | Blueprint Ready |
| `LES-067` | OSI Model, TCP/IP Stack, MAC Addresses, ARP and Switching | `DOM-10` | `CRS-16` | `MOD-16-01` | `networking` | Beginner | 50m | LES-002 | Blueprint Ready |
| `LES-068` | IPv4/IPv6, CIDR Subnetting, DHCP, NAT, Routing and Firewalls | `DOM-10` | `CRS-16` | `MOD-16-01` | `networking` | Intermediate | 60m | LES-067 | Blueprint Ready |
| `LES-069` | How DNS Resolves a Domain Name (Recursive, Authoritative, TTL) | `DOM-10` | `CRS-16` | `MOD-16-01` | `networking` | Intermediate | 50m | LES-068 | Authored (L4: `life-of-a-web-request`) |
| `LES-070` | TCP Connection Establishment, Reliability, Flow and Congestion Control | `DOM-10` | `CRS-16` | `MOD-16-02` | `networking` | Intermediate | 65m | LES-068 | Authored (L4: `life-of-a-web-request`) |
| `LES-071` | UDP, QUIC Basics and Network Socket Programming | `DOM-10` | `CRS-16` | `MOD-16-02` | `networking` | Intermediate | 50m | LES-070 | Blueprint Ready |
| `LES-072` | TLS 1.3 Handshake, Certificates and HTTP/1.1 vs HTTP/2 vs HTTP/3 | `DOM-10` | `CRS-17` | `MOD-17-01` | `networking` | Intermediate | 65m | LES-070, LES-071 | Authored (L4: `life-of-a-web-request`) |
| `LES-073` | Long Polling, Server-Sent Events (SSE) and WebSockets | `DOM-10` | `CRS-17` | `MOD-17-01` | `networking` | Intermediate | 50m | LES-072 | Blueprint Ready |
| `LES-074` | Proxies, Reverse Proxies, L4 vs L7 Load Balancing and Health Checks | `DOM-10` | `CRS-17` | `MOD-17-02` | `system-design` | Intermediate | 60m | LES-072 | Authored (L4: `load-balancing-scaling`) |
| `LES-075` | CDNs, Edge Caching, Packet Loss and Network Troubleshooting | `DOM-10` | `CRS-17` | `MOD-17-02` | `networking` | Intermediate | 55m | LES-074 | Blueprint Ready |
| `LES-076` | Browser Rendering Pipeline: DOM, CSSOM, Layout, Paint and Compositing | `DOM-11` | `CRS-18` | `MOD-18-01` | `conceptual` | Intermediate | 50m | LES-072 | Blueprint Ready |
| `LES-077` | JavaScript Event Loop, Microtasks, Cookies, Storage and CORS | `DOM-11` | `CRS-18` | `MOD-18-01` | `programming` | Intermediate | 60m | LES-014, LES-076 | Blueprint Ready |
| `LES-078` | CSR, SSR, SSG, Web Performance and Frontend Security Basics | `DOM-11` | `CRS-18` | `MOD-18-01` | `architecture` | Intermediate | 55m | LES-077 | Blueprint Ready |
| `LES-079` | Application Server Request Lifecycle, Routing, Middleware and Errors | `DOM-12` | `CRS-19` | `MOD-19-01` | `programming` | Intermediate | 55m | LES-074, LES-049 | Blueprint Ready |
| `LES-080` | Caching Strategies, Eviction Policies and Preventing Stampedes | `DOM-12` | `CRS-19` | `MOD-19-01` | `system-design` | Intermediate | 65m | LES-063, LES-079 | Authored (L4: `caching-eviction-stampedes`) |
| `LES-081` | Background Jobs, Cron Schedules, Presigned Uploads and Backend Testing | `DOM-12` | `CRS-19` | `MOD-19-01` | `programming` | Intermediate | 55m | LES-079 | Blueprint Ready |
| `LES-082` | Sessions, JWTs, Refresh Token Rotation and Authorization (RBAC/ABAC) | `DOM-12` | `CRS-19` | `MOD-19-02` | `networking` | Intermediate | 65m | LES-077, LES-079 | Blueprint Ready |
| `LES-083` | OAuth 2.0 Authorization Code + PKCE and OpenID Connect (OIDC) | `DOM-12` | `CRS-19` | `MOD-19-02` | `networking` | Advanced | 60m | LES-082 | Blueprint Ready |
| `LES-084` | REST API Design, Versioning, Cursor Pagination and OpenAPI Specs | `DOM-12` | `CRS-20` | `MOD-20-01` | `architecture` | Intermediate | 55m | LES-079 | Blueprint Ready |
| `LES-085` | GraphQL, gRPC/Protobuf and Choosing Between API Protocols | `DOM-12` | `CRS-20` | `MOD-20-01` | `architecture` | Intermediate | 60m | LES-084 | Blueprint Ready |
| `LES-086` | Idempotency Keys, Rate Limiting Algorithms and Signed Webhooks | `DOM-12` | `CRS-20` | `MOD-20-01` | `system-design` | Intermediate | 65m | LES-084, LES-062 | Authored (L4: `api-idempotency-rate-limiting`) |
| `LES-087` | Fallacies of Distributed Computing, Partial Failures and Timeouts | `DOM-13` | `CRS-21` | `MOD-21-01` | `distributed` | Intermediate | 50m | LES-070, LES-086 | Blueprint Ready |
| `LES-088` | Leader-Follower, Multi-Leader and Leaderless Replication with Quorums | `DOM-13` | `CRS-21` | `MOD-21-01` | `distributed` | Advanced | 65m | LES-063, LES-087 | Authored (L4: `replication-quorums-cap`) |
| `LES-089` | Consistency Models, CAP Theorem and PACELC Trade-Offs | `DOM-13` | `CRS-21` | `MOD-21-01` | `distributed` | Advanced | 65m | LES-088 | Authored (L4: `replication-quorums-cap`) |
| `LES-090` | Consistent Hashing, Partition Rebalancing and Virtual Nodes | `DOM-13` | `CRS-21` | `MOD-21-01` | `distributed` | Advanced | 55m | LES-027, LES-088 | Blueprint Ready |
| `LES-091` | Physical Clock Skew, Lamport Timestamps, Vector Clocks and HLC | `DOM-13` | `CRS-22` | `MOD-22-01` | `distributed` | Advanced | 60m | LES-089 | Blueprint Ready |
| `LES-092` | Consensus with Raft, Paxos Intuition, Leader Election and Split-Brain | `DOM-13` | `CRS-22` | `MOD-22-01` | `distributed` | Expert | 75m | LES-091 | Authored (L4: `consensus-raft-split-brain`) |
| `LES-093` | Distributed Locks, Leases, Gossip Protocols and Service Discovery | `DOM-13` | `CRS-22` | `MOD-22-01` | `distributed` | Advanced | 55m | LES-092 | Blueprint Ready |
| `LES-094` | Two-Phase Commit (2PC), Sagas, Outbox Pattern, CQRS and Event Sourcing | `DOM-13` | `CRS-22` | `MOD-22-02` | `distributed` | Expert | 70m | LES-086, LES-092 | Blueprint Ready |
| `LES-095` | Backpressure, Load Shedding, Circuit Breakers and Bulkheads | `DOM-13` | `CRS-22` | `MOD-22-02` | `distributed` | Advanced | 55m | LES-087 | Blueprint Ready |
| `LES-096` | Scoping Functional, Non-Functional Requirements and Constraints | `DOM-14` | `CRS-23` | `MOD-23-01` | `system-design` | Intermediate | 45m | LES-051 | Blueprint Ready |
| `LES-097` | Back-of-the-Envelope Traffic, Storage, Cache and Bandwidth Estimation | `DOM-14` | `CRS-23` | `MOD-23-01` | `system-design` | Intermediate | 60m | LES-024, LES-096 | Authored (L4: `estimation-littles-law`) |
| `LES-098` | Service Boundaries, Data Flow Paths, Bottlenecks and Trade-Offs | `DOM-14` | `CRS-23` | `MOD-23-01` | `system-design` | Advanced | 65m | LES-097, LES-088 | Blueprint Ready |
| `LES-099` | UML Class Diagrams, Sequence Diagrams, Interfaces and State Machines | `DOM-14` | `CRS-24` | `MOD-24-01` | `architecture` | Intermediate | 50m | LES-050 | Blueprint Ready |
| `LES-100` | LLD Walkthrough: Parking Lot, Elevator Scheduler and LRU/TTL Cache | `DOM-14` | `CRS-24` | `MOD-24-01` | `programming` | Intermediate | 65m | LES-027, LES-099 | Blueprint Ready |
| `LES-101` | LLD Walkthrough: Rate Limiter, Logger, Splitwise and Booking Engine | `DOM-14` | `CRS-24` | `MOD-24-01` | `programming` | Advanced | 70m | LES-086, LES-100 | Blueprint Ready |
| `LES-102` | Cloud Service Models (IaaS, PaaS, SaaS), Regions, AZs and Compute | `DOM-15` | `CRS-25` | `MOD-25-01` | `architecture` | Beginner | 50m | LES-043, LES-068 | Blueprint Ready |
| `LES-103` | Cloud Networking (VPC, Subnets, IAM), Storage and Managed Databases | `DOM-15` | `CRS-25` | `MOD-25-01` | `architecture` | Intermediate | 55m | LES-102 | Blueprint Ready |
| `LES-104` | Auto Scaling, Cost Management (FinOps) and Multi-Region DR Strategies | `DOM-15` | `CRS-25` | `MOD-25-01` | `architecture` | Advanced | 55m | LES-103 | Blueprint Ready |
| `LES-105` | Docker Images, Layers, Multi-Stage Builds and Container Networking | `DOM-16` | `CRS-26` | `MOD-26-01` | `lab` | Intermediate | 55m | LES-043 | Blueprint Ready |
| `LES-106` | Kubernetes Control Plane, Worker Nodes, Pods and Scheduling | `DOM-16` | `CRS-26` | `MOD-26-01` | `architecture` | Intermediate | 60m | LES-092, LES-105 | Blueprint Ready |
| `LES-107` | Deployments, Services, Ingress, ConfigMaps, Secrets, Probes and Helm | `DOM-16` | `CRS-26` | `MOD-26-01` | `architecture` | Intermediate | 60m | LES-106 | Blueprint Ready |
| `LES-108` | Infrastructure as Code (Terraform), State Locking and GitOps | `DOM-16` | `CRS-27` | `MOD-27-01` | `architecture` | Intermediate | 55m | LES-054, LES-106 | Blueprint Ready |
| `LES-109` | Rolling, Blue-Green, Canary Deployments and Platform Engineering | `DOM-16` | `CRS-27` | `MOD-27-01` | `architecture` | Advanced | 55m | LES-107, LES-108 | Blueprint Ready |
| `LES-110` | SLIs, SLOs, SLAs, Error Budgets and Availability Calculations | `DOM-17` | `CRS-28` | `MOD-28-01` | `conceptual` | Intermediate | 55m | LES-024 | Blueprint Ready |
| `LES-111` | Metrics, Structured Logs, Distributed Tracing and Smart Alerting | `DOM-17` | `CRS-28` | `MOD-28-01` | `architecture` | Intermediate | 60m | LES-110, LES-079 | Blueprint Ready |
| `LES-112` | Incident Management, Root Cause Analysis and Blameless Postmortems | `DOM-17` | `CRS-28` | `MOD-28-02` | `conceptual` | Intermediate | 50m | LES-111 | Blueprint Ready |
| `LES-113` | Disaster Recovery Drills and Chaos Engineering Experiments | `DOM-17` | `CRS-28` | `MOD-28-02` | `architecture` | Advanced | 50m | LES-104, LES-112 | Blueprint Ready |
| `LES-114` | CIA Triad, STRIDE Threat Modeling and Trust Boundaries | `DOM-18` | `CRS-29` | `MOD-29-01` | `conceptual` | Intermediate | 50m | LES-082 | Blueprint Ready |
| `LES-115` | Hashing, Salted Passwords, Encryption, Signatures and PKI | `DOM-18` | `CRS-29` | `MOD-29-01` | `conceptual` | Intermediate | 60m | LES-021, LES-072 | Blueprint Ready |
| `LES-116` | Defending Against SQL Injection, XSS, CSRF, SSRF and Access Flaws | `DOM-18` | `CRS-29` | `MOD-29-02` | `programming` | Intermediate | 65m | LES-064, LES-078, LES-115 | Blueprint Ready |
| `LES-117` | Secrets Management, Network Security, Zero Trust and mTLS | `DOM-18` | `CRS-30` | `MOD-30-01` | `architecture` | Advanced | 55m | LES-103, LES-115 | Blueprint Ready |
| `LES-118` | Container Security, Supply Chain Security (SBOM), SAST/DAST and CVEs | `DOM-18` | `CRS-30` | `MOD-30-01` | `architecture` | Advanced | 50m | LES-105, LES-117 | Blueprint Ready |
| `LES-119` | Queues vs Pub/Sub vs Event Logs (RabbitMQ vs Kafka Internals) | `DOM-19` | `CRS-31` | `MOD-31-01` | `distributed` | Intermediate | 60m | LES-081, LES-088 | Blueprint Ready |
| `LES-120` | At-Most-Once, At-Least-Once, Effectively-Once, Ordering and DLQs | `DOM-19` | `CRS-31` | `MOD-31-01` | `distributed` | Advanced | 60m | LES-119, LES-094 | Blueprint Ready |
| `LES-121` | Schema Evolution, Retention, Compaction and Stream Processing Intro | `DOM-19` | `CRS-31` | `MOD-31-01` | `distributed` | Advanced | 50m | LES-120 | Blueprint Ready |
| `LES-122` | OLTP vs OLAP, Columnar Storage (Parquet) and Star Schema Modeling | `DOM-20` | `CRS-32` | `MOD-32-01` | `database` | Intermediate | 55m | LES-058, LES-066 | Blueprint Ready |
| `LES-123` | ETL vs ELT, Warehouses, Data Lakes, Lakehouses and Quality Checks | `DOM-20` | `CRS-32` | `MOD-32-01` | `architecture` | Advanced | 60m | LES-121, LES-122 | Blueprint Ready |
| `LES-124` | Inverted Indexes, Tokenization, BM25 Ranking and Search Sharding | `DOM-20` | `CRS-33` | `MOD-33-01` | `database` | Advanced | 60m | LES-031, LES-063 | Blueprint Ready |
| `LES-125` | Geospatial Indexing: Geohash, Quadtrees, R-Trees and H3 Grids | `DOM-20` | `CRS-33` | `MOD-33-01` | `algorithm` | Advanced | 55m | LES-030, LES-124 | Blueprint Ready |
| `LES-126` | Supervised/Unsupervised ML, Training, Evaluation and Overfitting | `DOM-21` | `CRS-34` | `MOD-34-01` | `conceptual` | Beginner | 55m | LES-023 | Blueprint Ready |
| `LES-127` | Neural Networks, Transformers, Tokenization, Attention and Context Windows | `DOM-21` | `CRS-34` | `MOD-34-01` | `conceptual` | Intermediate | 60m | LES-012, LES-126 | Blueprint Ready |
| `LES-128` | GPU Serving, KV Cache, Continuous Batching, Quantization and Routing | `DOM-21` | `CRS-35` | `MOD-35-01` | `system-design` | Advanced | 65m | LES-012, LES-127 | Authored (L4: `serving-llms-kv-cache`) |
| `LES-129` | Embeddings, Vector Databases (HNSW/IVF) and Hybrid RAG Architecture | `DOM-21` | `CRS-35` | `MOD-35-01` | `system-design` | Advanced | 65m | LES-124, LES-127 | Deep Case (`deep-ai-rag`) |
| `LES-130` | AI Agents, Tool Calling, Evaluation, Monitoring and AI Security | `DOM-21` | `CRS-35` | `MOD-35-01` | `architecture` | Advanced | 60m | LES-116, LES-129 | Blueprint Ready |
| `LES-131` | Monoliths, Modular Monoliths, Microservices, SOA and Hexagonal Architecture | `DOM-22` | `CRS-36` | `MOD-36-01` | `architecture` | Advanced | 60m | LES-046, LES-098 | Blueprint Ready |
| `LES-132` | Domain-Driven Design (Bounded Contexts, Aggregates, Events) and Legacy Migration | `DOM-22` | `CRS-36` | `MOD-36-01` | `architecture` | Expert | 65m | LES-131, LES-094 | Blueprint Ready |
| `LES-133` | Case Study 01: URL Shortener (Base62, Redirect Caching & Analytics) | `DOM-23` | `CRS-37` | `MOD-37-01` | `case-study` | Beginner | 60m | LES-097, LES-021 | Deep Case (`deep-url-shortener`) |
| `LES-134` | Case Study 02: Pastebin (Text Blobs, Expiration & Access Control) | `DOM-23` | `CRS-37` | `MOD-37-01` | `case-study` | Beginner | 55m | LES-133 | Blueprint Ready |
| `LES-135` | Case Study 03: Distributed Rate Limiter (Edge Placement & Atomicity) | `DOM-23` | `CRS-37` | `MOD-37-01` | `case-study` | Intermediate | 65m | LES-086, LES-090 | Deep Case (`deep-rate-limiter`) |
| `LES-136` | Case Study 04: Notification Platform (Multi-Channel Fanout & Retries) | `DOM-23` | `CRS-37` | `MOD-37-01` | `case-study` | Intermediate | 65m | LES-120 | Deep Case (`deep-notification`) |
| `LES-137` | Case Study 05: File Storage Service (Chunking, Hashing & Resume) | `DOM-23` | `CRS-37` | `MOD-37-01` | `case-study` | Intermediate | 65m | LES-081, LES-066 | Blueprint Ready |
| `LES-138` | Case Study 06: Cloud Drive Sync Engine (Dropbox-like Deltas & Conflicts) | `DOM-23` | `CRS-37` | `MOD-37-01` | `case-study` | Advanced | 70m | LES-137 | Blueprint Ready |
| `LES-139` | Case Study 07: Social Media Feed (Fan-Out on Write vs Read & Celebrity Skew) | `DOM-23` | `CRS-37` | `MOD-37-02` | `case-study` | Advanced | 70m | LES-080, LES-119 | Blueprint Ready |
| `LES-140` | Case Study 08: Instagram-like Photo Sharing Platform (Media + Feed) | `DOM-23` | `CRS-37` | `MOD-37-02` | `case-study` | Advanced | 70m | LES-139, LES-075 | Blueprint Ready |
| `LES-141` | Case Study 09: WhatsApp-like Messaging Platform (1:1, Groups, Presence) | `DOM-23` | `CRS-37` | `MOD-37-02` | `case-study` | Advanced | 75m | LES-073, LES-065 | Deep Case (`deep-whatsapp`) |
| `LES-142` | Case Study 10: Uber-like Ride-Hailing Platform (Location + Dispatch) | `DOM-23` | `CRS-37` | `MOD-37-02` | `case-study` | Advanced | 75m | LES-125, LES-141 | Deep Case (`deep-uber`) |
| `LES-143` | Case Study 11: YouTube-like Video Platform (Upload, Transcode & Metadata) | `DOM-23` | `CRS-37` | `MOD-37-02` | `case-study` | Advanced | 75m | LES-075, LES-137 | Blueprint Ready |
| `LES-144` | Case Study 12: Netflix-like Streaming Platform (Playback, Open Connect & Resiliency) | `DOM-23` | `CRS-37` | `MOD-37-02` | `case-study` | Expert | 75m | LES-143, LES-095 | Deep Case (`deep-video-streaming`) |
| `LES-145` | Case Study 13: E-Commerce Platform (Catalog, Cart, Inventory & Orders) | `DOM-23` | `CRS-38` | `MOD-38-01` | `case-study` | Advanced | 75m | LES-062, LES-094 | Deep Case (`deep-ecommerce`) |
| `LES-146` | Case Study 14: Ticket Booking Platform (Virtual Queue & Seat Locking) | `DOM-23` | `CRS-38` | `MOD-38-01` | `case-study` | Advanced | 70m | LES-145, LES-101 | Blueprint Ready |
| `LES-147` | Case Study 15: Google Docs Collaborative Editor (OT vs CRDT & Snapshots) | `DOM-23` | `CRS-38` | `MOD-38-01` | `case-study` | Expert | 75m | LES-091, LES-141 | Blueprint Ready |
| `LES-148` | Case Study 16: Web Search Engine (Crawler, Indexer & Ranked Serving) | `DOM-23` | `CRS-38` | `MOD-38-01` | `case-study` | Expert | 75m | LES-124 | Blueprint Ready |
| `LES-149` | Case Study 17: Distributed Key-Value Database (Ring, WAL, Quorums & Repair) | `DOM-23` | `CRS-38` | `MOD-38-01` | `case-study` | Expert | 75m | LES-061, LES-090, LES-092 | Blueprint Ready |
| `LES-150` | Case Study 18: Payment Processing Platform (Idempotency, PSPs & Reconciliation) | `DOM-23` | `CRS-38` | `MOD-38-01` | `case-study` | Expert | 75m | LES-086, LES-094 | Blueprint Ready |
| `LES-151` | Case Study 19: Banking Transaction Platform (Double-Entry Ledger & Isolation) | `DOM-23` | `CRS-38` | `MOD-38-01` | `case-study` | Expert | 75m | LES-150, LES-062 | Blueprint Ready |
| `LES-152` | Case Study 20: Food Delivery Platform (3-Sided Marketplace & Order Tracking) | `DOM-23` | `CRS-38` | `MOD-38-02` | `case-study` | Advanced | 70m | LES-142 | Blueprint Ready |
| `LES-153` | Case Study 21: ChatGPT-like AI Platform (Gateway, Streaming, KV Serving & RAG) | `DOM-23` | `CRS-38` | `MOD-38-02` | `case-study` | Expert | 75m | LES-128, LES-129, LES-130 | Deep Case (`deep-ai-rag`) |
| `LES-154` | Case Study 22: Real-Time Analytics Platform (Streaming Windows & OLAP Serving) | `DOM-23` | `CRS-38` | `MOD-38-02` | `case-study` | Expert | 70m | LES-121, LES-122 | Blueprint Ready |
| `LES-155` | Case Study 23: Logging and Monitoring Platform (Ingest, Index, Alert & Retention) | `DOM-23` | `CRS-38` | `MOD-38-02` | `case-study` | Expert | 75m | LES-111, LES-124 | Blueprint Ready |
| `LES-156` | Case Study 24: Multi-Tenant SaaS Platform (Isolation, Noisy Neighbors & Billing) | `DOM-23` | `CRS-38` | `MOD-38-02` | `case-study` | Expert | 70m | LES-064, LES-086, LES-103 | Blueprint Ready |
| `LES-157` | Case Study 25: Global Content Delivery Platform (Anycast, PoPs & Cache Purge) | `DOM-23` | `CRS-38` | `MOD-38-02` | `case-study` | Expert | 70m | LES-075, LES-069 | Blueprint Ready |
| `LES-158` | Writing Technical Design Documents, RFCs and Architecture Decision Records | `DOM-24` | `CRS-39` | `MOD-39-01` | `architecture` | Intermediate | 55m | LES-051 | Authored (L4: `writing-rfcs-and-adrs`) |
| `LES-159` | Code Review Leadership, Mentorship, Estimation and Managing Technical Debt | `DOM-24` | `CRS-39` | `MOD-39-01` | `conceptual` | Advanced | 50m | LES-054, LES-158 | Blueprint Ready |
| `LES-160` | Staff/Principal Strategy, Conflict Resolution and Behavioral Interview Prep | `DOM-24` | `CRS-39` | `MOD-39-01` | `interview` | Expert | 60m | LES-112, LES-132, LES-159 | Blueprint Ready |
