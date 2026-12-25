# 07. Databases and Networking Syllabus

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`

Covers relational modeling, SQL mastery, B+Tree/LSM storage internals, ACID/MVCC, sharding, NoSQL families, TCP/IP, CIDR, DNS, TLS 1.3, HTTP/1.1-3, WebSockets, load balancers, CDNs, and browser/web engineering.

**Scope:** DOM-09, DOM-10, DOM-11 | **Courses:** 6 | **Lessons:** 24 | **Estimated Time:** 102 hours

---
## CRS-13: Relational Modeling and SQL Mastery

- **Domain:** DOM-09 (Databases and Database Internals)
- **Difficulty:** Intermediate
- **Estimated Time:** 20 hours
- **Target Audience:** Beginners, full-stack developers, and backend engineers.
- **Prerequisites:** CRS-03, CRS-04
- **Expected Prior Knowledge:** Sets, relations, boolean logic, and basic programming data types.
- **Skills Gained:** Schema design, SQL fluency, Normalization, Analytical SQL
- **Related Courses:** CRS-14, CRS-15
- **Next Recommended Course:** CRS-14

Master ER modeling, normalization (1NF to BCNF), deliberate denormalization, keys, constraints, joins, CTEs, subqueries, and window functions.

### Measurable Learning Outcomes

1. Model business requirements into normalized relational tables with appropriate keys and constraints.
2. Write complex SQL queries using multi-table joins, aggregations, CTEs, and window functions accurately.
3. Decide when controlled denormalization is justified over normalized joins.

**Final Project / Capstone:** Design and query a complete e-commerce relational schema (orders, inventory, payments, refunds) with 12 analytical queries.

### MOD-13-01: Relational Theory and Schema Design

#### LES-055: Relational Model, Keys, Foreign Keys and Integrity Constraints

- **Type:** `database` | **Difficulty:** Beginner | **Est. Time:** 50 min | **Prereqs:** LES-020
- **Learning Objectives:** Choose natural vs surrogate primary keys (UUIDv7 vs BIGINT). Enforce invariants at the database layer using UNIQUE, CHECK, NOT NULL, and FK constraints.
- **Concepts Covered:** Tables/tuples, Primary/foreign/composite keys, Referential integrity, Cascade traps
- **Practical Relevance:** Prevents orphan rows, duplicate payments, and negative balances under concurrent traffic.
- **Code / Demo:** PostgreSQL DDL for users, orders, and ledger entries
- **Diagram:** Inline SVG: ER diagram showing 1:N and M:N junction table
- **Lab / Activity:** Design schema constraints for a ticket booking domain
- **Knowledge Check & Assessment:** 4 schema constraint bugs to spot
- **Interview Mapping:** dbms-sql: UUID vs auto-increment key
- **Glossary Terms:** Primary Key, Foreign Key, Surrogate Key
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-056: Normalization (1NF, 2NF, 3NF, BCNF) vs Controlled Denormalization

- **Type:** `database` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-055
- **Learning Objectives:** Eliminate update, insertion, and deletion anomalies using 1NF to BCNF. Justify targeted denormalization (like cached order totals) with clear sync rules.
- **Concepts Covered:** Functional dependency, 1NF/2NF/3NF/BCNF, Anomalies, Read-heavy denormalization
- **Practical Relevance:** Balances write correctness against read latency on real product schemas.
- **Code / Demo:** SQL refactor splitting unnormalized orders table into 3NF
- **Diagram:** Inline SVG: Anomalous flat table splitting into 3 linked tables
- **Lab / Activity:** Normalize a noisy invoice spreadsheet to 3NF
- **Knowledge Check & Assessment:** 3 normal-form violation identifications
- **Interview Mapping:** dbms-sql: when to denormalize
- **Glossary Terms:** Normalization, BCNF, Denormalization
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-13-02: Querying Data Fluently with SQL

#### LES-057: SQL Joins, NULL Three-Valued Logic, Grouping and Subqueries

- **Type:** `database` | **Difficulty:** Beginner | **Est. Time:** 60 min | **Prereqs:** LES-055
- **Learning Objectives:** Predict row counts for INNER, LEFT, RIGHT, FULL, and CROSS joins including duplicates. Avoid NOT IN bugs caused by SQL NULL three-valued logic.
- **Concepts Covered:** Join types, WHERE vs HAVING, Correlated subqueries, EXISTS vs IN, Three-valued logic
- **Practical Relevance:** Fixes silent wrong-result analytics bugs in production dashboards.
- **Code / Demo:** PostgreSQL sample dataset + join/EXISTS query outputs
- **Diagram:** Inline SVG: Join row matching matrix including NULL
- **Lab / Activity:** Write 6 multi-table reporting queries (code-exercise)
- **Knowledge Check & Assessment:** 3 NULL logic output traps
- **Interview Mapping:** dbms-sql: WHERE vs HAVING; NOT IN with NULL
- **Glossary Terms:** INNER JOIN, LEFT JOIN, Correlated Subquery
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-058: CTEs, Recursive Queries and Window Functions

- **Type:** `database` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-057
- **Learning Objectives:** Use ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, and running sums cleanly. Query hierarchical org charts or comment trees using recursive CTEs.
- **Concepts Covered:** CTEs, Recursive CTE, PARTITION BY, Frame clauses, Top-N per group
- **Practical Relevance:** Replaces slow application loops with crisp single-pass SQL queries.
- **Code / Demo:** Top-3 orders per customer + running balance SQL
- **Diagram:** Inline SVG: Window frame sliding inside partition
- **Lab / Activity:** Solve rolling 7-day revenue & gap-and-island queries
- **Knowledge Check & Assessment:** 3 window function output checks
- **Interview Mapping:** dbms-sql: RANK vs DENSE_RANK vs ROW_NUMBER
- **Glossary Terms:** CTE, Window Function, PARTITION BY
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-14: Database Internals, Indexing, Transactions and Scaling

- **Domain:** DOM-09 (Databases and Database Internals)
- **Difficulty:** Advanced
- **Estimated Time:** 24 hours
- **Target Audience:** Backend engineers, database engineers, and system designers.
- **Prerequisites:** CRS-07, CRS-09, CRS-13
- **Expected Prior Knowledge:** SQL, trees, virtual memory/page cache, and fsync durability.
- **Skills Gained:** Index design, Query tuning, Transaction safety, Sharding strategy
- **Related Courses:** CRS-15, CRS-21
- **Next Recommended Course:** CRS-15

Understand how databases execute queries, store pages in B-Trees and LSM trees, enforce ACID/MVCC isolation, log WAL recovery, pool connections, replicate, and shard.

### Measurable Learning Outcomes

1. Predict when B-Tree vs LSM-Tree storage engines excel for read-heavy vs write-heavy loads.
2. Interpret EXPLAIN ANALYZE output to spot seq scans, bad cardinality estimates, and missing composite indexes.
3. Diagnose dirty reads, non-repeatable reads, phantom reads, and write skew under MVCC isolation.
4. Design replication, partitioning, sharding, backup, and connection-pooling strategies.

**Final Project / Capstone:** Diagnose a slow high-write orders database using EXPLAIN plans, index tuning, isolation fix, and sharding key choice.

### MOD-14-01: Storage Engines, Indexing and Query Execution

#### LES-059: How a Relational Database Executes a SQL Query and Uses Buffer Pools

- **Type:** `database` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-041, LES-057
- **Learning Objectives:** Trace parsing, planning, optimization, execution, and buffer-pool page fetching. Read EXPLAIN ANALYZE nodes (Seq Scan, Index Scan, Nested Loop, Hash Join).
- **Concepts Covered:** Parser/planner/executor, Slotted pages, Buffer pool, Cost-based optimizer, Cardinality stats
- **Practical Relevance:** Turns slow query debugging from guesswork into systematic engineering.
- **Code / Demo:** Annotated PostgreSQL EXPLAIN ANALYZE output comparison
- **Diagram:** Inline SVG: SQL text -> AST -> Query Plan -> Buffer Pool -> Disk
- **Lab / Activity:** Identify 3 bottlenecks inside sample EXPLAIN plans
- **Knowledge Check & Assessment:** 4 join-algorithm choice prompts
- **Interview Mapping:** dbms-sql: query lifecycle; Hash Join vs Nested Loop
- **Glossary Terms:** Buffer Pool, EXPLAIN ANALYZE, Cost-Based Optimizer
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-060: How B-Tree and B+Tree Indexes Reduce Disk Reads

- **Type:** `database` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-030, LES-059
- **Learning Objectives:** Trace internal page splits during inserts and why wide fanout yields shallow 3-to-4 level trees. Design leftmost-prefix composite indexes and covering (index-only) indexes.
- **Concepts Covered:** B+Tree fanout, Clustered vs secondary index, Composite leftmost prefix, Covering index, Write overhead
- **Practical Relevance:** Most production latency wins come from choosing the right composite index.
- **Code / Demo:** SQL CREATE INDEX choices + selectivity math
- **Diagram:** Inline SVG: Root -> Internal -> Doubly-linked Leaf pages
- **Lab / Activity:** LAB-DB-01 (browser-simulation: btree-acid-lab.tsx)
- **Knowledge Check & Assessment:** 4 composite index matching exercises
- **Interview Mapping:** dbms-sql: B+Tree vs Hash index; composite column order
- **Glossary Terms:** B+Tree, Covering Index, Selectivity
- **Existing Repo Asset:** Level 4 lesson `btree-lsm-indexes` | Browser lab `btree-acid-lab`

#### LES-061: LSM Trees, SSTables, Memtables, Compaction and Write-Ahead Logging

- **Type:** `database` | **Difficulty:** Advanced | **Est. Time:** 65 min | **Prereqs:** LES-034, LES-060
- **Learning Objectives:** Trace append-only writes through WAL, memtable, immutable SSTables, and Bloom filters. Explain read/write/space amplification trade-offs vs B+Trees and crash recovery via WAL.
- **Concepts Covered:** WAL, Memtable, SSTable, Tombstones, Size-tiered vs leveled compaction, ARIES recovery
- **Practical Relevance:** Explains RocksDB, Cassandra, LevelDB, and modern high-ingest telemetry databases.
- **Code / Demo:** Pseudocode LSM put/get/compact trace with Bloom filter
- **Diagram:** Inline SVG: Write -> WAL + Memtable -> flush L0 -> compact L1/L2
- **Lab / Activity:** LAB-DB-01 (LSM vs B-Tree write amp comparison)
- **Knowledge Check & Assessment:** 3 crash-recovery WAL scenarios
- **Interview Mapping:** dbms-sql: LSM vs B-Tree; WAL purpose
- **Glossary Terms:** LSM Tree, SSTable, WAL, Compaction
- **Existing Repo Asset:** Level 4 lesson `btree-lsm-indexes`

### MOD-14-02: Transactions, Replication and Scaling

#### LES-062: ACID Transactions, Locks, MVCC and Isolation Anomalies

- **Type:** `database` | **Difficulty:** Advanced | **Est. Time:** 70 min | **Prereqs:** LES-038, LES-061
- **Learning Objectives:** Demonstrate dirty read, non-repeatable read, phantom read, lost update, and write skew. Explain how MVCC snapshots let readers run without blocking writers (and vacuum bloat cost).
- **Concepts Covered:** ACID, 2PL locking, MVCC row versions, Snapshot Isolation vs Serializable, FOR UPDATE
- **Practical Relevance:** Prevents double-spending, oversold seats, and silent lost updates.
- **Code / Demo:** Two-session SQL interleaving showing write skew & SELECT FOR UPDATE fix
- **Diagram:** Inline SVG: MVCC tuple versions with xmin/xmax visibility
- **Lab / Activity:** LAB-DB-01 (browser-simulation: ACID pane in btree-acid-lab.tsx)
- **Knowledge Check & Assessment:** 5 anomaly-to-isolation-level checks
- **Interview Mapping:** dbms-sql: isolation levels; MVCC tradeoffs
- **Glossary Terms:** ACID, MVCC, Write Skew, Serializable
- **Existing Repo Asset:** Level 4 lesson `acid-mvcc-isolation` | Browser lab `btree-acid-lab`

#### LES-063: Connection Pooling, Read Replicas, Partitioning and Sharding

- **Type:** `database` | **Difficulty:** Advanced | **Est. Time:** 65 min | **Prereqs:** LES-062
- **Learning Objectives:** Size connection pools (PgBouncer) to avoid memory blowup and context-switch thrashing. Compare range, list, and hash partitioning/sharding and handle hot keys and cross-shard queries.
- **Concepts Covered:** Connection pooling, Sync vs async replication, Replication lag, Hot shards, Resharding, Backups/PITR
- **Practical Relevance:** Defines the exact playbook when a single primary database hits CPU or disk limits.
- **Code / Demo:** Shard key comparison matrix + PITR backup policy
- **Diagram:** Inline SVG: App -> PgBouncer -> Primary + async Read Replicas
- **Lab / Activity:** Pick shard keys for 4 real apps and identify hot-spot risks
- **Knowledge Check & Assessment:** 3 replica-lag bug fixes (read-your-writes)
- **Interview Mapping:** dbms-sql: sharding trade-offs; connection pool sizing
- **Glossary Terms:** Connection Pool, Sharding, PITR, Read-Your-Writes
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-064: Database Security, Least Privilege, Encryption and Audit Trails

- **Type:** `database` | **Difficulty:** Intermediate | **Est. Time:** 45 min | **Prereqs:** LES-055
- **Learning Objectives:** Separate migration roles, app read/write roles, and analytics read-only roles. Apply TLS in transit, encryption at rest, parameterized queries, and append-only audit logs.
- **Concepts Covered:** RBAC/RLS, SQL injection defense, Encryption vs tokenization, Audit logging
- **Practical Relevance:** Prevents catastrophic credential leaks and multi-tenant data exposure.
- **Code / Demo:** PostgreSQL Row-Level Security policy example
- **Diagram:** Inline SVG: Scoped app role vs read-only analytics boundary
- **Lab / Activity:** Review a permissive DB role config and tighten it
- **Knowledge Check & Assessment:** 3 security misconfiguration prompts
- **Interview Mapping:** security: parameterized queries & RLS
- **Glossary Terms:** Row-Level Security, Least Privilege
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-15: Non-Relational, Specialized and Modern Storage Systems

- **Domain:** DOM-09 (Databases and Database Internals)
- **Difficulty:** Intermediate
- **Estimated Time:** 12 hours
- **Target Audience:** Backend and system design engineers selecting databases pragmatically.
- **Prerequisites:** CRS-14
- **Expected Prior Knowledge:** Relational modeling, LSM/B-Tree trade-offs, and sharding basics.
- **Skills Gained:** Polyglot persistence, Data access modeling, Engine selection
- **Related Courses:** CRS-23, CRS-33
- **Next Recommended Course:** CRS-16

Compare key-value, document, wide-column, graph, time-series, object, and NewSQL stores based on access patterns and consistency guarantees.

### Measurable Learning Outcomes

1. Select the right storage engine category from exact query patterns and failure requirements.
2. Explain why NoSQL databases trade joins and multi-row transactions for horizontal scale.

**Final Project / Capstone:** Create a justified multi-store architecture for an e-commerce platform (orders, catalog, sessions, media, analytics).

### MOD-15-01: NoSQL Families and Selection Trade-Offs

#### LES-065: Key-Value, Document and Wide-Column Stores (Redis, MongoDB, Cassandra)

- **Type:** `database` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-061, LES-063
- **Learning Objectives:** Model access-pattern-first schemas for document and wide-column partition/clustering keys. Distinguish in-memory key-value stores (Redis) from durable distributed KV/wide-column engines.
- **Concepts Covered:** Key-value, Document embedding vs referencing, Wide-column partition keys, TTL
- **Practical Relevance:** Prevents misusing MongoDB like PostgreSQL or Cassandra for ad-hoc joins.
- **Code / Demo:** Message timeline table design in wide-column CQL style
- **Diagram:** Inline SVG: Row-oriented vs document vs wide-column storage layouts
- **Lab / Activity:** Compare schema choices for chat messages vs invoices
- **Knowledge Check & Assessment:** 4 workload-to-engine matching prompts
- **Interview Mapping:** dbms-sql: SQL vs NoSQL trade-offs
- **Glossary Terms:** Document Store, Wide-Column Store, Partition Key
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-066: Graph, Time-Series, Object Storage and Distributed SQL (NewSQL)

- **Type:** `database` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-065
- **Learning Objectives:** Identify when graph traversals, time-series compression, or blob object storage beat general DBs. Explain how NewSQL systems (Spanner/CockroachDB) combine SQL ACID with horizontal sharding.
- **Concepts Covered:** Index-free adjacency, Time-series downsampling, Object storage (S3), NewSQL basics
- **Practical Relevance:** Avoids storing gigabyte videos inside relational BLOB columns.
- **Code / Demo:** Decision rubric table across 8 storage categories
- **Diagram:** Inline SVG: Consistency vs scale vs query flexibility matrix
- **Lab / Activity:** Map 5 real sub-features to optimal storage engines
- **Knowledge Check & Assessment:** 3 storage anti-pattern scenarios
- **Interview Mapping:** high-level-design: why store media in object storage
- **Glossary Terms:** Object Storage, Time-Series DB, NewSQL
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-16: Network Protocols, Addressing and Transport Internals

- **Domain:** DOM-10 (Computer Networking)
- **Difficulty:** Intermediate
- **Estimated Time:** 18 hours
- **Target Audience:** Developers, backend engineers, DevOps, and SRE learners.
- **Prerequisites:** CRS-01
- **Expected Prior Knowledge:** Binary numbers, ports/processes basics, and CLI usage.
- **Skills Gained:** Subnetting, Protocol tracing, TCP/UDP selection, DNS reasoning
- **Related Courses:** CRS-17, CRS-18
- **Next Recommended Course:** CRS-17

Teach OSI and TCP/IP layers, IP/CIDR subnetting, ARP, routing, NAT, firewalls, DNS resolution, TCP handshakes/congestion control, UDP, and sockets.

### Measurable Learning Outcomes

1. Calculate IPv4 CIDR subnet ranges and usable host counts without guesswork.
2. Trace DNS resolution step by step from browser cache through root, TLD, and authoritative servers.
3. Explain TCP three-way handshake, flow control, congestion control, retransmissions, and TIME_WAIT.

**Final Project / Capstone:** Trace every packet header and state transition between two hosts across NAT, DNS, and TCP.

### MOD-16-01: Layers, Addressing and Routing

#### LES-067: OSI Model, TCP/IP Stack, MAC Addresses, ARP and Switching

- **Type:** `networking` | **Difficulty:** Beginner | **Est. Time:** 50 min | **Prereqs:** LES-002
- **Learning Objectives:** Map real protocols (Ethernet, IP, TCP, TLS, HTTP) to layers and encapsulation headers. Explain how ARP resolves a local IP address into a MAC address inside a LAN.
- **Concepts Covered:** Encapsulation/MTU, OSI vs TCP/IP, MAC address, ARP cache, L2 switch
- **Practical Relevance:** Explains packet fragmentation, duplicate-IP outages, and local container bridges.
- **Code / Demo:** Packet header size overhead calculation for 1500-byte MTU
- **Diagram:** Inline SVG: Encapsulated Ethernet/IP/TCP/HTTP frame layers
- **Lab / Activity:** Label layers for 6 real debugging events
- **Knowledge Check & Assessment:** 3 MTU/ARP questions
- **Interview Mapping:** computer-networking: OSI vs TCP/IP; ARP
- **Glossary Terms:** OSI Model, MAC Address, ARP, MTU
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-068: IPv4/IPv6, CIDR Subnetting, DHCP, NAT, Routing and Firewalls

- **Type:** `networking` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-067
- **Learning Objectives:** Compute network ID, broadcast address, and host capacity for CIDR blocks like /24 or /26. Explain how DHCP assigns leases, NAT maps private IPs, and stateful firewalls filter flows.
- **Concepts Covered:** CIDR, Private RFC1918 ranges, IPv6 basics, NAT/PAT, BGP/OSPF intuition, Security groups
- **Practical Relevance:** Essential for designing AWS/GCP VPCs, Kubernetes pod CIDRs, and egress limits.
- **Code / Demo:** CIDR mask breakdown helper script
- **Diagram:** Inline SVG: Private VPC subnet -> NAT Gateway -> Internet
- **Lab / Activity:** LAB-NET-01 (browser-simulation: cidr-tcp-lab.tsx)
- **Knowledge Check & Assessment:** 4 CIDR subnet math exercises
- **Interview Mapping:** computer-networking: CIDR math & NAT
- **Glossary Terms:** CIDR, NAT, DHCP, BGP
- **Existing Repo Asset:** Browser lab `cidr-tcp-lab`

#### LES-069: How DNS Resolves a Domain Name (Recursive, Authoritative, TTL)

- **Type:** `networking` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-068
- **Learning Objectives:** Trace stub resolver -> recursive resolver -> root -> TLD -> authoritative nameserver. Compare A, AAAA, CNAME, MX, TXT, and Alias records plus TTL failover trade-offs.
- **Concepts Covered:** DNS hierarchy, Record types, Negative caching, TTL trade-off, Anycast DNS
- **Practical Relevance:** Explains slow blue-green cutovers, stale DNS caches, and global routing.
- **Code / Demo:** Annotated dig +trace output walkthrough
- **Diagram:** Inline SVG: Recursive DNS lookup ladder
- **Lab / Activity:** LAB-NET-02 (DNS stage in networking-lab.tsx)
- **Knowledge Check & Assessment:** 4 DNS record & TTL failure questions
- **Interview Mapping:** computer-networking: DNS resolution steps
- **Glossary Terms:** DNS, CNAME, TTL, Anycast
- **Existing Repo Asset:** Level 4 lesson `life-of-a-web-request` | Browser lab `networking-lab`

### MOD-16-02: Transport Layer: TCP, UDP and Sockets

#### LES-070: TCP Connection Establishment, Reliability, Flow and Congestion Control

- **Type:** `networking` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-068
- **Learning Objectives:** Walk through SYN, SYN-ACK, ACK and FIN/TIME_WAIT teardown states. Distinguish flow control (rwnd) from congestion control (cwnd, slow start, AIMD).
- **Concepts Covered:** 3-way handshake, Seq/ACK numbers, Retransmission, Head-of-line blocking, TIME_WAIT, BBR/Cubic intro
- **Practical Relevance:** Explains sudden latency spikes on lossy mobile links and ephemeral port exhaustion.
- **Code / Demo:** TCP throughput estimate via bandwidth-delay product
- **Diagram:** Inline SVG: Sequence/ACK ladder + congestion window sawtooth
- **Lab / Activity:** LAB-NET-01 (TCP state pane in cidr-tcp-lab.tsx)
- **Knowledge Check & Assessment:** 4 TCP handshake & loss scenarios
- **Interview Mapping:** computer-networking: 3-way handshake & TIME_WAIT
- **Glossary Terms:** TCP, Slow Start, TIME_WAIT, Congestion Window
- **Existing Repo Asset:** Level 4 lesson `life-of-a-web-request` | Browser lab `cidr-tcp-lab`

#### LES-071: UDP, QUIC Basics and Network Socket Programming

- **Type:** `networking` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-070
- **Learning Objectives:** Choose TCP vs UDP/QUIC for VoIP, gaming, DNS, streaming, and payments. Trace bind, listen, accept, read, write, and non-blocking epoll/kqueue event loops.
- **Concepts Covered:** UDP header simplicity, QUIC streams, Socket API, Blocking vs non-blocking I/O, epoll
- **Practical Relevance:** Explains how Node/Nginx/Go handle tens of thousands of idle sockets without 10k OS threads.
- **Code / Demo:** Small echo server comparison (blocking vs event-loop note)
- **Diagram:** Inline SVG: Thread-per-conn vs epoll multiplexing
- **Lab / Activity:** Match 5 apps to TCP, UDP, or QUIC with reasons
- **Knowledge Check & Assessment:** 3 socket/epoll scaling prompts
- **Interview Mapping:** computer-networking: TCP vs UDP; epoll C10K problem
- **Glossary Terms:** UDP, QUIC, epoll, Socket
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-17: Application Protocols, Load Balancing, CDNs and Troubleshooting

- **Domain:** DOM-10 (Computer Networking)
- **Difficulty:** Intermediate
- **Estimated Time:** 14 hours
- **Target Audience:** Backend, platform, SRE, and system design learners.
- **Prerequisites:** CRS-16
- **Expected Prior Knowledge:** DNS, TCP, UDP, and basic client-server request models.
- **Skills Gained:** TLS debugging, HTTP tuning, LB configuration, Edge caching, Packet triage
- **Related Courses:** CRS-18, CRS-19
- **Next Recommended Course:** CRS-18

Cover TLS 1.3, HTTP/1.1 vs HTTP/2 vs HTTP/3, WebSockets/SSE, forward/reverse proxies, L4/L7 load balancers, CDNs, and packet troubleshooting.

### Measurable Learning Outcomes

1. Explain TLS 1.3 handshake key exchange, certificates, and why HTTPS stops tampering.
2. Compare HTTP/1.1 keep-alive, HTTP/2 multiplexing, HTTP/3 QUIC, SSE, and WebSockets.
3. Design L4 vs L7 load balancing with health checks, TLS termination, and CDN caching headers.

**Final Project / Capstone:** Diagnose a slow global API using curl timing breakdown, Cache-Control headers, and L7 balancer health rules.

### MOD-17-01: TLS, HTTP Evolution and Real-Time Transports

#### LES-072: TLS 1.3 Handshake, Certificates and HTTP/1.1 vs HTTP/2 vs HTTP/3

- **Type:** `networking` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-070, LES-071
- **Learning Objectives:** Trace TLS 1.3 1-RTT asymmetric key exchange switching to fast symmetric encryption. Explain HTTP/2 stream multiplexing and why HTTP/3 eliminates TCP head-of-line blocking.
- **Concepts Covered:** TLS 1.3, X.509 cert chain, SNI, HTTP status/headers, HTTP/2 multiplexing, HTTP/3 QUIC
- **Practical Relevance:** Explains cert expiration outages, cold-connection latency, and API round-trip overhead.
- **Code / Demo:** Annotated curl -w timing breakdown command
- **Diagram:** Inline SVG: DNS + TCP + TLS 1.3 + HTTP/2 frame timeline
- **Lab / Activity:** LAB-NET-02 (browser-simulation: networking-lab.tsx)
- **Knowledge Check & Assessment:** 4 protocol upgrade & TLS prompts
- **Interview Mapping:** computer-networking: HTTP/2 vs HTTP/3; TLS handshake
- **Glossary Terms:** TLS 1.3, HTTP/2, HTTP/3, SNI
- **Existing Repo Asset:** Level 4 lesson `life-of-a-web-request` | Browser lab `networking-lab`

#### LES-073: Long Polling, Server-Sent Events (SSE) and WebSockets

- **Type:** `networking` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-072
- **Learning Objectives:** Select short polling, long polling, SSE, or WebSockets based on directionality and proxy support. Plan heartbeats, reconnection backoff, and sticky state for persistent connections.
- **Concepts Covered:** Long polling, SSE, WebSocket upgrade, Pub/sub fanout, Connection limits
- **Practical Relevance:** Powers chat apps, live dashboards, AI token streaming (SSE), and collaborative docs.
- **Code / Demo:** Minimal SSE stream response vs WebSocket handshake headers
- **Diagram:** Inline SVG: Four real-time transport exchange timelines
- **Lab / Activity:** Choose real-time transport for 4 product features
- **Knowledge Check & Assessment:** 3 disconnect/reconnect edge cases
- **Interview Mapping:** web-backend: SSE vs WebSockets
- **Glossary Terms:** WebSocket, SSE, Long Polling
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-17-02: Proxies, Load Balancers, CDNs and Debugging

#### LES-074: Proxies, Reverse Proxies, L4 vs L7 Load Balancing and Health Checks

- **Type:** `system-design` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-072
- **Learning Objectives:** Compare round robin, least connections, weighted, and IP-hash routing under skewed loads. Explain active vs passive health checks, circuit draining, and L4 vs L7 trade-offs.
- **Concepts Covered:** Forward vs reverse proxy, L4 vs L7, TLS termination, Health probes, Connection draining
- **Practical Relevance:** Every horizontally scaled API relies on safe balancer routing and deploy draining.
- **Code / Demo:** Readable Nginx upstream config with timeouts & keepalive
- **Diagram:** Inline SVG: Clients -> L4/L7 LB -> healthy backend pool
- **Lab / Activity:** LAB-LB-01 (browser-simulation: load-balancing-lab.tsx)
- **Knowledge Check & Assessment:** 3 LB algorithm & retry-storm checks
- **Interview Mapping:** high-level-design: L4 vs L7 load balancer
- **Glossary Terms:** Reverse Proxy, L4 Load Balancer, L7 Load Balancer
- **Existing Repo Asset:** Level 4 lesson `load-balancing-scaling` | Browser lab `load-balancing-lab`

#### LES-075: CDNs, Edge Caching, Packet Loss and Network Troubleshooting

- **Type:** `networking` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-074
- **Learning Objectives:** Configure Cache-Control, ETag, stale-while-revalidate, and cache-key safety. Isolate DNS, TCP timeout, TLS mismatch, and packet-loss issues systematically.
- **Concepts Covered:** PoP/Edge caching, Cache invalidation/versioned assets, Origin shield, traceroute/mtr/tcpdump
- **Practical Relevance:** Cuts global TTFB dramatically while shielding origin servers from traffic spikes.
- **Code / Demo:** HTTP cache header examples for immutable vs dynamic APIs
- **Diagram:** Inline SVG: User -> nearest CDN PoP -> Origin Shield -> Origin
- **Lab / Activity:** Diagnose 3 broken Cache-Control/latency cases
- **Knowledge Check & Assessment:** 4 troubleshooting command selections
- **Interview Mapping:** computer-networking: CDN pull vs push; debug slow request
- **Glossary Terms:** CDN, Cache-Control, ETag, Origin Shield
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-18: Browser Architecture, HTTP Lifecycle and Web Security

- **Domain:** DOM-11 (Web and Internet Engineering)
- **Difficulty:** Intermediate
- **Estimated Time:** 14 hours
- **Target Audience:** Full-stack, frontend, and backend engineers building web applications.
- **Prerequisites:** CRS-03, CRS-17
- **Expected Prior Knowledge:** Closures, HTTP headers, JSON, and TLS basics.
- **Skills Gained:** Event loop mastery, CORS debugging, Web performance, Browser security
- **Related Courses:** CRS-19, CRS-29
- **Next Recommended Course:** CRS-19

Explain browser rendering pipeline, DOM/CSSOM, JS event loop, cookies/storage, Same-Origin Policy, CORS, rendering modes (CSR/SSR/SSG), performance, and web security.

### Measurable Learning Outcomes

1. Trace rendering from HTML bytes through DOM, CSSOM, layout, paint, and compositing.
2. Debug microtask vs macrotask execution order and CORS preflight failures confidently.
3. Compare CSR, SSR, and SSG trade-offs and defend against XSS, CSRF, and clickjacking.

**Final Project / Capstone:** Audit a sample web login/settings flow for cookies, CORS, CSRF, XSS, Core Web Vitals, and caching headers.

### MOD-18-01: Browser Internals and Application Architecture

#### LES-076: Browser Rendering Pipeline: DOM, CSSOM, Layout, Paint and Compositing

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-072
- **Learning Objectives:** Explain why layout thrashing and unoptimized images harm LCP and CLS. Distinguish compositor-only transforms from layout-triggering CSS properties.
- **Concepts Covered:** Critical rendering path, Render-blocking resources, Reflow vs repaint, Core Web Vitals
- **Practical Relevance:** Directly governs perceived app speed on mid-range mobile devices.
- **Code / Demo:** HTML script defer/async comparison & CLS aspect-ratio fix
- **Diagram:** Inline SVG: Bytes -> DOM + CSSOM -> Layout -> Paint -> Composite
- **Lab / Activity:** Identify 3 LCP/CLS bottlenecks in a mock page spec
- **Knowledge Check & Assessment:** 3 rendering-blocking order checks
- **Interview Mapping:** web-backend: critical rendering path
- **Glossary Terms:** DOM, CSSOM, LCP, CLS
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-077: JavaScript Event Loop, Microtasks, Cookies, Storage and CORS

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-014, LES-076
- **Learning Objectives:** Predict execution order across call stack, Promise microtasks, and timer macrotasks. Configure HttpOnly/Secure/SameSite cookies safely and debug OPTIONS preflight CORS errors.
- **Concepts Covered:** Event loop, Microtasks vs macrotasks, Same-Origin Policy, CORS, localStorage vs cookies
- **Practical Relevance:** Explains frozen UI threads, stolen tokens, and failed cross-origin API calls.
- **Code / Demo:** Event loop output trace + safe Set-Cookie/CORS headers
- **Diagram:** Inline SVG: Call stack, Microtask queue, Macrotask queue loop
- **Lab / Activity:** Predict 4 event-loop traces and fix 2 broken CORS configs
- **Knowledge Check & Assessment:** 4 cookie attribute security choices
- **Interview Mapping:** web-backend: CORS preflight; JS event loop
- **Glossary Terms:** Event Loop, CORS, SameSite Cookie
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-078: CSR, SSR, SSG, Web Performance and Frontend Security Basics

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-077
- **Learning Objectives:** Choose CSR, SSR, or SSG based on SEO, freshness, personalization, and TTFB. Prevent XSS via output escaping/CSP and CSRF via SameSite cookies and origin checks.
- **Concepts Covered:** Hydration, Streaming SSR, Bundle splitting, CSP, XSS/CSRF basics
- **Practical Relevance:** Guides architecture choices for docs platforms, dashboards, and storefronts.
- **Code / Demo:** CSP header + safe template escaping comparison
- **Diagram:** Inline SVG: CSR vs SSR vs SSG request-to-interactive timelines
- **Lab / Activity:** Select rendering mode for 4 distinct apps with justification
- **Knowledge Check & Assessment:** 3 XSS/CSRF mitigation questions
- **Interview Mapping:** web-backend: SSR vs CSR; security: XSS vs CSRF
- **Glossary Terms:** SSR, SSG, CSP, XSS, CSRF
- **Existing Repo Asset:** Planned (syllabus blueprint ready)
