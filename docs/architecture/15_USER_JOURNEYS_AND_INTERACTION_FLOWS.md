# 15. User Journeys and Interaction Flows

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## Journey A: New Student (Starting From Zero)
1. Lands on `/` (`HomeView`), reads core promise, interacts with 1 to 2 hops in `HeroRequestMap` (e.g., `DNS`, `Database`).
2. Clicks `Explore Curriculum` -> `/curriculum`, inspects `Computer Science Foundations` path and explicit prerequisites.
3. Opens first lesson `/lessons/cpu-memory-storage` (`LessonReader`).
4. Reads simple explanation, inspects inline SVG memory hierarchy diagram, traces worked example, completes solvable exercise, scores `>= 80%` on 5-question quiz.
5. Lesson auto-marks complete; `/dashboard` updates real progress ring, streak, and recommends next lesson (`estimation-littles-law`).

## Journey B: Database Learner
1. Navigates to `/curriculum` -> filters database topics -> opens `/lessons/btree-lsm-indexes` and `/lessons/acid-mvcc-isolation`.
2. Launches paired `/labs/btree-acid` to compare B-Tree page hops vs full scan and trigger isolation anomalies.
3. Switches to `/interviews/questions?subject=dbms-sql` to practice SQL joins, ESR indexing, window functions, and write skew with code examples.
4. Marks weak items `Needs review`; revisits them inside `/revision` (or Revision filter).

## Journey C: Backend Developer
1. Studies `/lessons/api-idempotency-rate-limiting`, `/lessons/load-balancing-scaling`, and `/lessons/caching-eviction-stampedes`.
2. Experiments in `/labs/rate-limiter`, `/labs/load-balancing`, and `/labs/caching` (triggers stampede & circuit breaker trip).
3. Opens `/cases/deep-url-shortener` or `/cases/deep-rate-limiter` to study worked capacity math, APIs, schema, and trade-offs.
4. Launches `/workbench/url-shortener`, triggers `Cache Outage` fault injector, restores or fixes SPOFs, checks rubric score.

## Journey D: Interview Candidate (Google / Amazon Track)
1. Navigates to `/interviews/companies`, selects `Google` or `Amazon`, reads honest provenance notice and focus areas.
2. Clicks `Study track` -> filtered `/interviews/questions?company=google`.
3. Switches to `Practice` mode, drafts answer before clicking `Reveal full answer`, reads follow-up Q&As, saves personal revision note, marks `Mastered` or `Needs review`.
4. Switches to `/interviews/mock`, enables `Timed` mode (35 min), completes self-assessment rubric (0 to 10), saves session.

## Journey E: System Design Learner
1. Studies `/lessons/replication-quorums-cap` and `/lessons/consensus-raft-split-brain`.
2. Experiments inside `/labs/consistent-hashing`, `/labs/quorum-cap`, and `/labs/message-queue`.
3. Reads `/cases/deep-whatsapp` or `/cases/deep-uber`, loads matching preset inside `/workbench`, injects `Single-AZ Loss`, adds replicas and Multi-AZ, writes ADR in `Trade-offs`, exports Markdown spec.

## Journey F: Mobile Learner (360px to 390px Phone)
1. Opens platform on phone, taps `Learn` in bottom bar -> `/curriculum`.
2. Opens lesson -> reads comfortable `14.5px` single-column prose without zooming.
3. Scrolls `CodeBlock` and `min-w-[540px]` SVG diagram horizontally inside local containers (zero whole-page horizontal overflow).
4. Submits quiz -> taps `More` -> `Notes` to review saved bookmark and personal note; closes browser and returns later with state intact (plus JSON export backup available).
