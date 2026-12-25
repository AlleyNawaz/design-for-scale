# 11. Security and Data Engineering Syllabus

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`

Covers STRIDE threat modeling, applied cryptography, OWASP Top 10 defenses, secrets/mTLS/supply-chain hardening, OLAP/Parquet/lakehouse pipelines, inverted-index search, and geospatial indexing.

**Scope:** DOM-18, DOM-20 | **Courses:** 4 | **Lessons:** 9 | **Estimated Time:** 54 hours

---
## CRS-29: Cryptography, Auth Security and OWASP Application Defense

- **Domain:** DOM-18 (Cybersecurity and Application Security)
- **Difficulty:** Intermediate
- **Estimated Time:** 16 hours
- **Target Audience:** All software, web, and backend engineers.
- **Prerequisites:** CRS-18, CRS-19
- **Expected Prior Knowledge:** HTTP/cookies, SQL queries, JWT/OAuth, and modular math intuition.
- **Skills Gained:** Crypto misuse prevention, Threat modeling, OWASP remediation
- **Related Courses:** CRS-30
- **Next Recommended Course:** CRS-30

Teach CIA triad, threat modeling, hashing/encryption/signatures/PKI, Argon2id password handling, and practical mitigation for OWASP Top 10 flaws.

### Measurable Learning Outcomes

1. Choose hashing, symmetric AEAD encryption, asymmetric signatures, and HMACs accurately.
2. Model concrete threats and trust boundaries using STRIDE before shipping sensitive endpoints.
3. Identify and fix SQLi, XSS, CSRF, SSRF, broken access control, and injection flaws.

**Final Project / Capstone:** Perform a STRIDE threat model and fix list on a multi-tenant file-sharing API.

### MOD-29-01: Applied Cryptography and Threat Modeling

#### LES-114: CIA Triad, STRIDE Threat Modeling and Trust Boundaries

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-082
- **Learning Objectives:** Draw data-flow trust boundaries separating untrusted inputs from privileged services. Enumerate Spoofing, Tampering, Repudiation, Info Disclosure, DoS, and Elevation risks.
- **Concepts Covered:** CIA triad, Defense in depth, Trust boundaries, STRIDE
- **Practical Relevance:** Prevents security vulnerabilities at design time when fixes are cheapest.
- **Code / Demo:** STRIDE checklist table for a webhook receiver
- **Diagram:** Inline SVG: DFD marking public internet / API / DB trust zones
- **Lab / Activity:** Threat-model a password reset flow (written-design)
- **Knowledge Check & Assessment:** 3 missing-trust-boundary checks
- **Interview Mapping:** security: threat modeling steps
- **Glossary Terms:** CIA Triad, STRIDE, Trust Boundary
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-115: Hashing, Salted Passwords, Encryption, Signatures and PKI

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-021, LES-072
- **Learning Objectives:** Explain why SHA-256 fails for passwords and why Argon2id/bcrypt/scrypt are required. Distinguish symmetric AEAD (AES-GCM), asymmetric (RSA/Ed25519), HMAC, and digital signatures.
- **Concepts Covered:** Collision resistance, Password KDF + salt, AEAD, Envelope encryption, PKI/CA
- **Practical Relevance:** Stops catastrophic mistakes like encrypting passwords with reversible AES or unsalted MD5.
- **Code / Demo:** Crypto primitive selection matrix (never roll your own)
- **Diagram:** Inline SVG: Envelope encryption wrapping DEK with KMS KEK
- **Lab / Activity:** Pick exact primitive for 5 security storage problems
- **Knowledge Check & Assessment:** 4 crypto misuse spots
- **Interview Mapping:** security: hashing vs encryption; Argon2 vs SHA-256
- **Glossary Terms:** Argon2id, AEAD, Envelope Encryption, PKI
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-29-02: OWASP Top 10 Defenses

#### LES-116: Defending Against SQL Injection, XSS, CSRF, SSRF and Access Flaws

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-064, LES-078, LES-115
- **Learning Objectives:** Eliminate SQLi via parameterization, XSS via contextual escaping/CSP, and SSRF via egress allow-lists. Spot subtle broken object-level authorization (IDOR) and open redirect vulnerabilities.
- **Concepts Covered:** SQLi, Reflected/stored XSS, CSRF, SSRF metadata risk, Path traversal, Mass assignment
- **Practical Relevance:** Covers the exact root causes behind the majority of real web breaches.
- **Code / Demo:** Vulnerable vs fixed TypeScript/SQL examples for 4 flaws
- **Diagram:** Inline SVG: SSRF hop reaching internal cloud metadata endpoint
- **Lab / Activity:** Patch 4 intentionally vulnerable handler snippets
- **Knowledge Check & Assessment:** 4 vulnerability-class identifications
- **Interview Mapping:** security: SSRF defense; OWASP Top 10
- **Glossary Terms:** SQL Injection, SSRF, Mass Assignment
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-30: Infrastructure, Container, Cloud and Supply Chain Security

- **Domain:** DOM-18 (Cybersecurity and Application Security)
- **Difficulty:** Advanced
- **Estimated Time:** 12 hours
- **Target Audience:** Platform, DevOps, security, and senior backend engineers.
- **Prerequisites:** CRS-25, CRS-26, CRS-29
- **Expected Prior Knowledge:** VPCs, IAM, containers, TLS, and CI/CD pipelines.
- **Skills Gained:** Secrets hygiene, Zero-trust networking, Supply chain security
- **Related Courses:** CRS-27, CRS-36
- **Next Recommended Course:** CRS-31

Harden production infrastructure with secrets managers, rotation, zero-trust mTLS, container hardening, SBOMs, dependency audits, and vulnerability workflows.

### Measurable Learning Outcomes

1. Manage secrets outside source control with automated short-lived rotation and audit trails.
2. Harden Kubernetes workloads (non-root, seccomp, network policies) and CI supply chains (SBOM, signed artifacts).

**Final Project / Capstone:** Create a production hardening checklist across CI pipeline, container runtime, cloud IAM, and secret rotation.

### MOD-30-01: Hardening Cloud and Software Supply Chains

#### LES-117: Secrets Management, Network Security, Zero Trust and mTLS

- **Type:** `architecture` | **Difficulty:** Advanced | **Est. Time:** 55 min | **Prereqs:** LES-103, LES-115
- **Learning Objectives:** Replace static env-file secrets with Vault/KMS dynamic injection and rotation plans. Explain mutual TLS identity between microservices inside a zero-trust mesh.
- **Concepts Covered:** Secret rotation, Short-lived certs, mTLS, NetworkPolicy, Egress filtering
- **Practical Relevance:** Limits blast radius when a single pod or credential leaks.
- **Code / Demo:** Kubernetes NetworkPolicy denying default lateral traffic
- **Diagram:** Inline SVG: One-way TLS vs mutual TLS certificate exchange
- **Lab / Activity:** Design zero-downtime DB credential rotation steps
- **Knowledge Check & Assessment:** 3 lateral-movement mitigation checks
- **Interview Mapping:** security: mTLS vs TLS; zero trust
- **Glossary Terms:** mTLS, Zero Trust, Secrets Manager
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-118: Container Security, Supply Chain Security (SBOM), SAST/DAST and CVEs

- **Type:** `architecture` | **Difficulty:** Advanced | **Est. Time:** 50 min | **Prereqs:** LES-105, LES-117
- **Learning Objectives:** Harden containers via minimal base images, read-only rootfs, and dropped Linux capabilities. Integrate lockfile pinning, SBOM generation, artifact signing, and triage CVEs by reachability.
- **Concepts Covered:** SBOM, Dependency confusion, Image signing, SAST/DAST/SCA, CVE prioritization
- **Practical Relevance:** Defends against compromised npm/PyPI packages and poisoned CI runners.
- **Code / Demo:** Hardened pod securityContext YAML snippet
- **Diagram:** Inline SVG: Commit -> SCA/SAST -> Sign + SBOM -> Verify at deploy
- **Lab / Activity:** Triage 4 sample CVEs by exploitability vs severity score
- **Knowledge Check & Assessment:** 3 supply-chain attack vectors
- **Interview Mapping:** security: supply chain defense; hardening containers
- **Glossary Terms:** SBOM, SAST, DAST, CVE
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-32: Data Engineering Pipelines, Warehouses and Lakehouses

- **Domain:** DOM-20 (Data Engineering and Search Systems)
- **Difficulty:** Advanced
- **Estimated Time:** 14 hours
- **Target Audience:** Data engineers, backend engineers, and analytics architects.
- **Prerequisites:** CRS-14, CRS-31
- **Expected Prior Knowledge:** SQL window functions, object storage, partitioning, and Kafka logs.
- **Skills Gained:** Analytical modeling, Columnar formats, Pipeline reliability
- **Related Courses:** CRS-33, CRS-35
- **Next Recommended Course:** CRS-33

Teach batch vs stream processing, ETL vs ELT, OLTP vs OLAP, columnar Parquet storage, warehouses/lakes/lakehouses, data quality, and governance.

### Measurable Learning Outcomes

1. Explain why columnar storage and predicate pushdown outperform row stores for analytics scans.
2. Compare ETL vs ELT and design idempotent backfillable pipelines with quality checks.

**Final Project / Capstone:** Design a clickstream analytics pipeline from event log to partitioned Parquet lakehouse and star-schema warehouse mart.

### MOD-32-01: Analytical Storage and Pipelines

#### LES-122: OLTP vs OLAP, Columnar Storage (Parquet) and Star Schema Modeling

- **Type:** `database` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-058, LES-066
- **Learning Objectives:** Explain compression, encoding, and column pruning benefits of Parquet/ORC over CSV/row pages. Model fact and dimension tables clearly for fast BI aggregations.
- **Concepts Covered:** OLTP vs OLAP, Columnar layout, Run-length/dictionary encoding, Fact vs dimension, Late-arriving dims
- **Practical Relevance:** Cuts cloud analytical query costs and runtime by 10x to 100x.
- **Code / Demo:** Row vs column bytes-read comparison for SUM(revenue)
- **Diagram:** Inline SVG: Row layout vs columnar chunked Parquet layout
- **Lab / Activity:** Design a star schema for SaaS subscription analytics
- **Knowledge Check & Assessment:** 3 OLTP vs OLAP workload splits
- **Interview Mapping:** data-engineering: Parquet speedup; star schema
- **Glossary Terms:** OLAP, Parquet, Star Schema
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-123: ETL vs ELT, Warehouses, Data Lakes, Lakehouses and Quality Checks

- **Type:** `architecture` | **Difficulty:** Advanced | **Est. Time:** 60 min | **Prereqs:** LES-121, LES-122
- **Learning Objectives:** Compare data warehouses, raw object lakes, and ACID table formats (Iceberg/Delta Lake). Ensure idempotent backfills, freshness SLAs, schema drift alerts, and PII governance.
- **Concepts Covered:** ETL vs ELT, Batch vs stream, Lakehouse/Iceberg, Idempotent backfill, Data lineage, MapReduce/Spark intro
- **Practical Relevance:** Prevents silent corrupt revenue metrics and runaway dashboard bills.
- **Code / Demo:** Partition-overwrite idempotent daily backfill SQL pattern
- **Diagram:** Inline SVG: Bronze raw -> Silver cleaned -> Gold mart lakehouse
- **Lab / Activity:** Design freshness, uniqueness, and range checks for a pipeline
- **Knowledge Check & Assessment:** 3 backfill failure modes
- **Interview Mapping:** data-engineering: data lake vs lakehouse; idempotent ETL
- **Glossary Terms:** ELT, Lakehouse, Data Lineage
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-33: Search Engines, Inverted Indexes and Geospatial Systems

- **Domain:** DOM-20 (Data Engineering and Search Systems)
- **Difficulty:** Advanced
- **Estimated Time:** 12 hours
- **Target Audience:** Backend, search, and system design learners.
- **Prerequisites:** CRS-07, CRS-14
- **Expected Prior Knowledge:** Tries, hash maps, B+Trees, and sharding fundamentals.
- **Skills Gained:** Inverted index intuition, Search ranking, Geospatial modeling
- **Related Courses:** CRS-35, CRS-38
- **Next Recommended Course:** CRS-34

Explain tokenization, inverted indexes, TF-IDF/BM25 ranking, Elasticsearch/OpenSearch sharding, and geohash/quadtree/S2/H3 spatial indexing.

### Measurable Learning Outcomes

1. Trace how text documents become tokenized postings lists enabling fast keyword queries.
2. Explain sharded scatter-gather search and when near-real-time refresh creates stale reads.
3. Compare Geohash, Quadtree, R-Tree, and H3 hexagonal grids for proximity matching.

**Final Project / Capstone:** Design a hybrid restaurant discovery index combining BM25 text match with radius geo-filtering.

### MOD-33-01: Text Search and Location Indexing

#### LES-124: Inverted Indexes, Tokenization, BM25 Ranking and Search Sharding

- **Type:** `database` | **Difficulty:** Advanced | **Est. Time:** 60 min | **Prereqs:** LES-031, LES-063
- **Learning Objectives:** Trace lowercasing, stemming, stopwords, and posting-list intersection. Explain TF-IDF/BM25 relevance intuition and why Elasticsearch uses immutable Lucene segments.
- **Concepts Covered:** Tokenization, Inverted index, TF-IDF/BM25, Lucene segments, Scatter-gather, Fuzzy edit distance
- **Practical Relevance:** Powers site search, log analytics, and hybrid keyword+vector RAG systems.
- **Code / Demo:** Mini inverted index builder + boolean AND postings merge
- **Diagram:** Inline SVG: Documents -> Analyzer -> Term -> DocID postings list
- **Lab / Activity:** Build a 3-document inverted index by hand
- **Knowledge Check & Assessment:** 3 SQL LIKE vs inverted index prompts
- **Interview Mapping:** high-level-design: Elasticsearch internals; BM25 vs exact match
- **Glossary Terms:** Inverted Index, BM25, Scatter-Gather
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-125: Geospatial Indexing: Geohash, Quadtrees, R-Trees and H3 Grids

- **Type:** `algorithm` | **Difficulty:** Advanced | **Est. Time:** 55 min | **Prereqs:** LES-030, LES-124
- **Learning Objectives:** Explain why bounding-box SQL BETWEEN fails at scale and how spatial hashes cluster nearby coordinates. Handle geohash edge-boundary lookups across neighbor cells.
- **Concepts Covered:** Geohash base32, Neighbor boundary bug, Quadtree adaptive split, H3 hexagons, PostGIS
- **Practical Relevance:** Drives Uber driver matching, food delivery, and map point-of-interest search.
- **Code / Demo:** Neighbor-cell check + Haversine distance filter note
- **Diagram:** Inline SVG: Quadtree subdivision vs H3 hexagonal cell neighbors
- **Lab / Activity:** Spot the boundary-edge bug between two close geohashes
- **Knowledge Check & Assessment:** 3 spatial index selection prompts
- **Interview Mapping:** high-level-design: geohash vs quadtree
- **Glossary Terms:** Geohash, Quadtree, H3
- **Existing Repo Asset:** Planned (syllabus blueprint ready)
