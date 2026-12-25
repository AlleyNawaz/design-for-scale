# 04. Beginner to Expert Progression Framework

Project: Design for Scale
Phase: Step 03 (8 Career Stages & 4 Difficulty Tiers)

---

## 1. Eight Real Capability Stages

Stages represent measurable engineering ability, not renamed labels for reading more pages.

| Stage | Name | Primary Domains | Concrete Capability Demonstrated |
| --- | --- | --- | --- |
| **Stage 1** | Absolute Beginner | `DOM-01`, `DOM-03` | Explains how CPU, RAM, SSD, binary, UTF-8, variables, loops, and CLI commands work. Writes and debugs small scripts without copying blindly. |
| **Stage 2** | Computer Science Foundation | `DOM-02`, `DOM-04`, `DOM-05`, `DOM-06`, `DOM-09`, `DOM-10` | Analyzes Big O/space, builds core data structures, reasons about cache locality, OS threads/deadlocks, virtual memory, normalized SQL, and TCP/DNS. |
| **Stage 3** | Software Developer | `DOM-05`, `DOM-07`, `DOM-08`, `DOM-11`, `DOM-12` | Structures maintainable modules with OOP/FP/SOLID, uses Git and testing pyramid confidently, builds web apps defending against XSS/CSRF, and handles HTTP APIs cleanly. |
| **Stage 4** | Backend Engineer | `DOM-06`, `DOM-09`, `DOM-10`, `DOM-12`, `DOM-15`, `DOM-16`, `DOM-18`, `DOM-19` | Designs reliable services with sessions/OAuth/OIDC, B+Tree indexes, MVCC safety, caching, rate limiters, idempotent APIs, async queues, Docker, and OWASP defenses. |
| **Stage 5** | Advanced Software Engineer | `DOM-09`, `DOM-13`, `DOM-15`, `DOM-17`, `DOM-20`, `DOM-21` | Diagnoses tail latency, replica lag, write skew, split-brain, Kafka delivery traps, OLAP pipelines, GPU inference bottlenecks, and production SLO alerts. |
| **Stage 6** | System Design Engineer | `DOM-14`, `DOM-16`, `DOM-22`, `DOM-23` | Converts ambiguous prompts into measurable NFRs, capacity math, APIs, schemas, failure-safe HLDs, clean LLD models, and trade-off matrices across 25 core systems. |
| **Stage 7** | Senior and Staff Engineer | `DOM-13`, `DOM-17`, `DOM-18`, `DOM-21`, `DOM-22`, `DOM-24` | Leads cross-team RFCs and ADRs, chooses modular monoliths over premature microservices, runs incident command and blameless postmortems, and coaches engineers. |
| **Stage 8** | Principal-Level Architecture | `DOM-22`, `DOM-23`, `DOM-24` | Designs multi-year platform evolutions balancing org Conway boundaries, cost/FinOps, security governance, multi-region resilience, and long-term technical strategy. |

## 2. Four Lesson Difficulty Levels

| Level | Count (160) | What Learners Actually Do | Not Allowed |
| --- | ---: | --- | --- |
| **Beginner** | 23 | Build intuition, learn terms before reuse, trace simple worked examples, solve guided exercises. | Unexplained jargon or multi-system race assumptions. |
| **Intermediate** | 83 | Trace internal behavior, write working code/SQL, compare 2 approaches, debug common mistakes. | Hand-waving "best practice" without concrete failure reasons. |
| **Advanced** | 39 | Analyze concurrency, storage/network internals, optimization trade-offs, partial failures, and capacity math. | Labeling simple definitions as Advanced. |
| **Expert** | 15 | Reason across domains (consistency, consensus, financial correctness, multi-region DR, org strategy) under tight constraints. | Pure buzzword boxes with no numbers, failure modes, or rejected options. |

## 3. Progression & Completion Criteria

Opening a lesson does **not** earn completion. A course counts as complete only when:

1. Every lesson's knowledge check passes (or self-assessed explain-in-your-own-words prompt is recorded honestly).
2. Mapped interactive lab(s) or code exercises are completed and saved to learner state.
3. The course capstone specification or project checklist is submitted/self-scored against its explicit rubric.

## 4. Fast-Track Entry Guidance

Experienced engineers do not need to slog through `CRS-01` through `CRS-03` sequentially. Prerequisite badges are **advisory, never locked**:

- Can explain binary/UTF-8, stack vs heap, and pipes/env vars? Jump straight to `CRS-06` or `CRS-08`.
- Already ship production REST APIs and SQL? Enter via `CRS-14` (Database Internals), `CRS-21` (Distributed Systems), or `CRS-23` (HLD Methodology).
- Preparing for Staff/Principal loops? Enter `PATH-10` or `PATH-11` after checking gaps in `CRS-22`, `CRS-28`, `CRS-36`, and `CRS-39`.
