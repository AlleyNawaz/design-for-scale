# 21. Original 27-Section Roadmap Coverage

Project: Design for Scale
Phase: Step 03 (Complete Reconciliation Against `src/data/roadmap/`)

Every single one of the **27 original roadmap sections** and **40 system design catalog problems (`p-1`..`p-40`)** is preserved with zero silent removals or merges.

---

## 1. All 27 Original Roadmap Sections Mapped

| # | Original Section ID | Original Roadmap Section Title | Covered By Domain(s) | Primary Course(s) |
| --- | --- | --- | --- | --- |
| 1 | `sec-01-computer-architecture` | Computer Architecture | `DOM-01`, `DOM-02` | `CRS-01`, `CRS-02` |
| 2 | `sec-02-operating-systems` | Operating Systems | `DOM-06` | `CRS-08`, `CRS-09` |
| 3 | `sec-03-dsa` | Data Structures and Algorithms (DSA) | `DOM-04`, `DOM-05` | `CRS-04`, `CRS-06`, `CRS-07` |
| 4 | `sec-04-programming-languages` | Programming Languages and Programming Concepts | `DOM-01`, `DOM-03`, `DOM-07` | `CRS-01`, `CRS-03`, `CRS-10` |
| 5 | `sec-05-oop` | Object-Oriented Programming (OOP) | `DOM-07` | `CRS-10` |
| 6 | `sec-06-design-patterns` | Software Design Patterns | `DOM-07` | `CRS-11` |
| 7 | `sec-07-database-fundamentals` | Database Fundamentals | `DOM-09` | `CRS-13`, `CRS-14` |
| 8 | `sec-08-sql-vs-nosql` | SQL vs NoSQL and Modern Database Technologies | `DOM-09` | `CRS-13`, `CRS-14`, `CRS-15` |
| 9 | `sec-09-networking` | Networking Fundamentals | `DOM-10` | `CRS-16`, `CRS-17` |
| 10 | `sec-10-how-the-web-works` | How the Web Works | `DOM-11` | `CRS-18` |
| 11 | `sec-11-backend-engineering` | Backend Engineering | `DOM-12` | `CRS-19` |
| 12 | `sec-12-api-design` | API Design and Development | `DOM-12` | `CRS-20` |
| 13 | `sec-13-hld-lld` | High-Level Design (HLD) & Low-Level Design (LLD) | `DOM-14` | `CRS-23`, `CRS-24` |
| 14 | `sec-14-scalability` | Scalability Engineering | `DOM-04`, `DOM-14`, `DOM-12` | `CRS-05`, `CRS-17`, `CRS-19`, `CRS-23` |
| 15 | `sec-15-distributed-systems` | Distributed Systems Engineering | `DOM-13` | `CRS-21`, `CRS-22` |
| 16 | `sec-16-message-queues` | Message Queues and Streaming Systems | `DOM-19` | `CRS-31` |
| 17 | `sec-17-cloud-computing` | Cloud Computing | `DOM-15` | `CRS-25` |
| 18 | `sec-18-devops-platform` | DevOps and Platform Engineering | `DOM-06`, `DOM-08`, `DOM-16` | `CRS-09`, `CRS-12`, `CRS-26`, `CRS-27` |
| 19 | `sec-19-cybersecurity` | Application and Infrastructure Security | `DOM-18` | `CRS-29`, `CRS-30` |
| 20 | `sec-20-sre-observability` | Site Reliability Engineering (SRE) | `DOM-17` | `CRS-28` |
| 21 | `sec-21-data-engineering` | Data Engineering and Big Data | `DOM-20` | `CRS-32`, `CRS-33` |
| 22 | `sec-22-ai-engineering` | AI Engineering and LLM System Design | `DOM-21` | `CRS-34`, `CRS-35` |
| 23 | `sec-23-testing` | Software Testing | `DOM-08` | `CRS-12` |
| 24 | `sec-24-enterprise-architecture` | Enterprise Architecture | `DOM-22` | `CRS-36` |
| 25 | `sec-25-system-design-problems` | Systems You Must Practise Designing (40 Problems) | `DOM-23` | `CRS-37`, `CRS-38` |
| 26 | `sec-26-interview-methodology` | How to Actually Solve a System Design Interview | `DOM-14` | `CRS-23` |
| 27 | `sec-27-behavioral-leadership` | Behavioral & Engineering Leadership Interviews | `DOM-24` | `CRS-39` |

**Result:** `27 / 27` original roadmap sections covered (`100%`).

## 2. All 40 Original Catalog System Design Problems (`p-1`..`p-40`) Reconciliation

Domain 23 defines **25 core syllabus case study lessons (`LES-133`..`LES-157`)**, while keeping the remaining **15 specialized catalog prompts** cleanly indexed as optional extension case studies inside `CRS-37` / `CRS-38` so zero original problems are lost:

| Catalog ID | Original Problem | Syllabus Mapping | Current Depth |
| --- | --- | --- | --- |
| `p-1` | URL Shortener (TinyURL) | `LES-133` (Core Case 01) | Deep guide (`deep-url-shortener`) |
| `p-2` | Pastebin | `LES-134` (Core Case 02) | Catalog prompt + blueprint |
| `p-3` | Rate Limiter | `LES-135` (Core Case 03) | Deep guide (`deep-rate-limiter`) |
| `p-4` | Notification System | `LES-136` (Core Case 04) | Deep guide (`deep-notification`) |
| `p-5` | File Storage System | `LES-137` (Core Case 05) | Catalog prompt + blueprint |
| `p-6` | Instagram | `LES-139`, `LES-140` (Core Cases 07-08) | Catalog prompt + blueprint |
| `p-7` | WhatsApp | `LES-141` (Core Case 09) | Deep guide (`deep-whatsapp`) |
| `p-8` | Uber | `LES-142` (Core Case 10) | Deep guide (`deep-uber`) |
| `p-9` | YouTube | `LES-143` (Core Case 11) | Catalog prompt + blueprint |
| `p-10` | Ticket Booking System | `LES-146` (Core Case 14) | Catalog prompt + blueprint |
| `p-11` | Amazon / E-commerce | `LES-145` (Core Case 13) | Deep guide (`deep-ecommerce`) |
| `p-12` | Google Docs | `LES-147` (Core Case 15) | Catalog prompt + blueprint |
| `p-13` | Netflix | `LES-144` (Core Case 12) | Deep guide (`deep-video-streaming`) |
| `p-14` | Google Search | `LES-148` (Core Case 16) | Catalog prompt + blueprint |
| `p-15` | Distributed Database | `LES-149` (Core Case 17) | Catalog prompt + blueprint |
| `p-16` | ChatGPT-like AI Platform | `LES-153` (Core Case 21) | Deep guide (`deep-ai-rag`) |
| `p-17` | Payment Gateway (Stripe-like) | `LES-150` (Core Case 18) | Catalog prompt + blueprint |
| `p-18` | Banking System | `LES-151` (Core Case 19) | Catalog prompt + blueprint |
| `p-19` | Stock Trading Platform | Extension of `LES-151` (matching engine) | Catalog prompt (Phase M7) |
| `p-20` | Ride-Sharing Dispatch System | Extension of `LES-142` | Deep guide overlap (`deep-uber`) |
| `p-21` | Food Delivery Platform | `LES-152` (Core Case 20) | Catalog prompt + blueprint |
| `p-22` | Distributed Job Scheduler | Extension of `CRS-31` / `LES-093` | Catalog prompt (Phase M7) |
| `p-23` | Web Crawler | Extension of `LES-148` | Catalog prompt (Phase M7) |
| `p-24` | Cloud Storage (Dropbox-like) | `LES-138` (Core Case 06) | Catalog prompt + blueprint |
| `p-25` | Search Autocomplete | Extension of `LES-031` / `LES-124` | Catalog prompt (Phase M7) |
| `p-26` | Logging and Monitoring Platform | `LES-155` (Core Case 23) | Catalog prompt + blueprint |
| `p-27` | Distributed Cache (Redis-like) | Extension of `LES-080` / `LES-149` | Catalog prompt (Phase M7) |
| `p-28` | Distributed Message Broker (Kafka-like) | Extension of `LES-119` / `LES-120` | Catalog prompt (Phase M7) |
| `p-29` | Video Conferencing (Zoom-like) | Extension of `LES-071` / `LES-144` | Catalog prompt (Phase M7) |
| `p-30` | Live Streaming Platform | Extension of `LES-143` / `LES-157` | Catalog prompt (Phase M7) |
| `p-31` | URL-based API Gateway | Extension of `LES-074` / `LES-131` | Catalog prompt (Phase M7) |
| `p-32` | Cloud File Processing System | Extension of `LES-137` / `LES-143` | Catalog prompt (Phase M7) |
| `p-33` | Multi-Tenant SaaS Platform | `LES-156` (Core Case 24) | Catalog prompt + blueprint |
| `p-34` | Hotel Reservation System | Extension of `LES-146` | Catalog prompt (Phase M7) |
| `p-35` | Social Media Trending Topics | Extension of `LES-139` / `LES-154` | Catalog prompt (Phase M7) |
| `p-36` | Real-Time Analytics Platform | `LES-154` (Core Case 22) | Catalog prompt + blueprint |
| `p-37` | AI Agent Platform | Extension of `LES-130` / `LES-153` | Catalog prompt (Phase M7) |
| `p-38` | Multi-Region E-commerce Platform | Extension of `LES-145` / `LES-104` | Catalog prompt (Phase M7) |
| `p-39` | Distributed Notification Platform | Extension of `LES-136` | Deep guide overlap (`deep-notification`) |
| `p-40` | Online Multiplayer Gaming Backend | Extension of `LES-071` / `LES-142` | Catalog prompt (Phase M7) |

**Result:** All `40 / 40` catalog problems are preserved and explicitly accounted for (`25` core syllabus lessons + `15` mapped extension problems, with `8` shipped deep guides today and `32` remaining for Milestone M7).
