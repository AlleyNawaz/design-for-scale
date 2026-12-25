# Content Coverage Matrix: Design for Scale

Date: 2026-12-25
Target Question Bank size: **10,000 unique, validated, answer-complete questions**

No question counts toward Published until it passes every gate in `docs/QUALITY_STANDARDS.md` and `scripts/validate-qbank.mjs`.

---

## 1. Interview Question Bank Allocation (19 Subjects)

| # | Subject ID | Subject Name | Target | Current Published | Remaining |
| --- | --- | --- | ---: | ---: | ---: |
| 1 | `cs-architecture` | Computer Science and Architecture | 450 | 0 | 450 |
| 2 | `operating-systems` | Operating Systems | 650 | 0 | 650 |
| 3 | `dsa` | Data Structures and Algorithms | 1,500 | 0 | 1,500 |
| 4 | `programming-languages` | Programming Fundamentals and Languages | 500 | 0 | 500 |
| 5 | `oop` | Object-Oriented Programming | 350 | 0 | 350 |
| 6 | `software-design-patterns` | Software Engineering and Design Patterns | 350 | 0 | 350 |
| 7 | `dbms-sql` | DBMS and SQL | 850 | 0 | 850 |
| 8 | `computer-networking` | Computer Networking | 650 | 0 | 650 |
| 9 | `web-backend` | Web and Backend Engineering | 700 | 0 | 700 |
| 10 | `api-design` | API Design and Architecture | 350 | 0 | 350 |
| 11 | `distributed-systems` | Distributed Systems | 900 | 0 | 900 |
| 12 | `high-level-design` | High-Level System Design | 800 | 0 | 800 |
| 13 | `low-level-design` | Low-Level System Design | 450 | 0 | 450 |
| 14 | `cloud-devops` | Cloud and DevOps | 450 | 0 | 450 |
| 15 | `security` | Security | 350 | 0 | 350 |
| 16 | `data-engineering` | Data Engineering | 250 | 0 | 250 |
| 17 | `ai-ml-systems` | AI and Machine Learning Systems | 250 | 0 | 250 |
| 18 | `sre` | Site Reliability Engineering | 200 | 0 | 200 |
| 19 | `behavioral-leadership` | Behavioral and Engineering Leadership | 200 | 0 | 200 |
| | **Total** | | **10,000** | **0** | **10,000** |

*Note: Updated automatically after each validated batch is committed. Initial gold-standard benchmark target (Phase 4) is 100 complete questions distributed across all 19 subjects and all 4 difficulty levels.*

---

## 2. Difficulty Allocation

| Difficulty | Target | Share | Current Published | Remaining |
| --- | ---: | ---: | ---: | ---: |
| `beginner` | 2,500 | 25% | 0 | 2,500 |
| `intermediate` | 3,000 | 30% | 0 | 3,000 |
| `advanced` | 2,500 | 25% | 0 | 2,500 |
| `expert` (Expert and Architect) | 2,000 | 20% | 0 | 2,000 |
| **Total** | **10,000** | **100%** | **0** | **10,000** |

---

## 3. Mandatory Curriculum Domains (27 Areas)

| # | Area | Authored Deep Lesson(s) | Interactive Lab(s) | Status |
| --- | --- | --- | --- | --- |
| 1 | Computer Architecture | 1 (`cpu-memory-storage`) | CPU Cycle & Two's Complement | Partial |
| 2 | Operating Systems | 1 (`processes-threads-virtual-memory`) | OS Scheduling & Deadlock | Partial |
| 3 | Data Structures and Algorithms | 0 dedicated lessons yet | Hash Table & Binary Search | Gap |
| 4 | Programming Fundamentals | 0 dedicated lessons yet | None | Gap |
| 5 | Object-Oriented Programming | 0 dedicated lessons yet | None | Gap |
| 6 | Software Engineering | 1 (`writing-rfcs-and-adrs`) | None | Partial |
| 7 | Design Patterns | 0 dedicated lessons yet | None | Gap |
| 8 | Database Management Systems | 1 (`acid-mvcc-isolation`) | B-Tree & ACID | Partial |
| 9 | SQL | 0 dedicated lessons yet | None | Gap |
| 10 | Database Internals | 1 (`btree-lsm-indexes`) | B-Tree & ACID | Partial |
| 11 | Computer Networking | 1 (`life-of-a-web-request`) | CIDR/TCP, Request/TLS | Partial |
| 12 | Web Fundamentals | 1 (`life-of-a-web-request`) | Request/TLS | Partial |
| 13 | Backend Engineering | 1 (`load-balancing-scaling`) | Load Balancer | Partial |
| 14 | API Engineering | 1 (`api-idempotency-rate-limiting`) | Rate Limiter & Circuit Breaker | Partial |
| 15 | Distributed Systems | 2 (`replication-quorums-cap`, `consensus-raft-split-brain`) | Consistent Hashing, Quorum/CAP, Queue | Partial |
| 16 | High-Level System Design | 1 (`estimation-littles-law`) + 8 deep case guides | Topology Playground + Fault Injectors | Partial |
| 17 | Low-Level System Design | 0 dedicated lessons yet | None | Gap |
| 18 | Scalability and Performance | 1 (`caching-eviction-stampedes`) | Caching & Eviction, Load Balancer | Partial |
| 19 | Cloud Computing | 0 dedicated lessons yet | None | Gap |
| 20 | DevOps | 0 dedicated lessons yet | None | Gap |
| 21 | Platform Engineering | 0 dedicated lessons yet | None | Gap |
| 22 | Site Reliability Engineering | 0 dedicated lessons yet | Fault Injectors | Gap |
| 23 | Cybersecurity | 0 dedicated lessons yet | None | Gap |
| 24 | Data Engineering | 0 dedicated lessons yet | None | Gap |
| 25 | Search Systems | 0 dedicated lessons yet | None | Gap |
| 26 | AI and Machine Learning Systems | 0 dedicated lessons yet | None | Gap |
| 27 | LLM Infrastructure and AI Systems | 1 (`serving-llms-kv-cache`) + 1 deep case guide | None | Partial |

---

## 4. Company Preparation Coverage (27 Companies)

Companies tracked with honest provenance labels (`commonly_reported`, `original_practice`, `company_style_simulation`, `publicly_documented`, `candidate_reported`):

Google, Microsoft, Amazon, Meta, Apple, Netflix, NVIDIA, Adobe, Oracle, Salesforce, IBM, Intel, Cisco, Qualcomm, Uber, Airbnb, LinkedIn, Bloomberg, Stripe, Datadog, Cloudflare, Snowflake, Databricks, Atlassian, Spotify, PayPal, Yahoo.

None of these company collections claim access to confidential interview databases. Original practice questions and company-style simulations are labeled explicitly.
