# Implementation Plan — Design for Scale

This plan executes the **Master Product Specification** incrementally, with each milestone delivering real, tested, committed, and pushed improvements. We preserve all existing working functionality, the 27-section roadmap, and the official **Design for Scale** brand.

---

## Milestone 1 — Repository Audit & Roadmap Documentation
**Deliverables:**
- `docs/PRODUCT_AUDIT.md` — honest baseline audit and exact verified counts.
- `docs/IMPLEMENTATION_PLAN.md` — this incremental execution plan.
- Verify git state and push to `origin/main`.

## Milestone 2 — Educational UI Primitives, Tighter Shell & Notes Manager
**Deliverables:**
- Reusable educational components (`src/components/edu/`):
  - `callout.tsx` (misconception, warning, tip, key-insight blocks)
  - `exercise-card.tsx` (solvable exercise with draft input, hints, and worked solution reveal)
  - `technical-diagram.tsx` (clean, theme-aware inline SVG schematics for core CS/OS/DB/Networking/Distributed/AI concepts)
- Dedicated **Notes & Bookmarks** manager (`src/components/notes/notes-view.tsx`) with full CRUD (search, filter, edit, delete lesson & topic notes, review bookmarks and difficult concepts).
- Extended `learning-store.tsx` (backward-compatible Zod defaults) adding `completedLabs`, `completedExercises`, `missedInterviewIds`, `interviewHistory`, and note deletion helpers.
- Navigation wiring in `platform-nav.tsx`, `global-search-palette.tsx`, and `App.tsx`.
- Refine `home-view.tsx` to emphasize immediate entry into authored courses, interactive labs, and deep case studies.

## Milestone 3 — Content Quality Validator & Enhanced Lesson Schema
**Deliverables:**
- Upgrade `src/data/curriculum/types.ts` with `LessonStatus` (`draft | in_review | verified | published`), `DiagramId`, `LessonExercise`, `MisconceptionItem`, `workedExample`, `expectedOutput`, and `commonMistakes`.
- Add `src/domain/content-audit.ts` computing exact real metrics across lessons, labs, case studies, interviews, and the 27-section roadmap.
- Upgrade `LessonReader` to render inline SVG technical diagrams, misconception callouts, worked examples, code expected outputs, common mistakes, interactive exercises, completion assessment gating, and honest status badges.

## Milestone 4 — University-Quality Deepening of Core Lessons
**Deliverables:**
- Deepen **all 13 existing lessons** (5 Foundations + 8 Systems) so every single published lesson meets the university bar:
  - Assigned inline SVG `diagramId`
  - `workedExample` + `expectedOutput` on code example
  - `misconceptions[]` (≥2 real misconceptions explained)
  - `commonMistakes[]` (≥2 concrete mistakes)
  - `exercises[]` (≥1 solvable engineering exercise with hints + full solution)
  - `quiz[]` (**≥5 meaningful multiple-choice questions** with explanations)
  - `interviewQuestions[]` (**≥5 beginner→advanced prompts** with crisp guidance)
  - `references[]` (**≥2 real authoritative references**)
- Verify every single invariant automatically via Vitest against `content-audit.ts`.
- Keep all remaining 27-section roadmap topics transparently labeled as **Roadmap syllabus entry** — zero fake completeness claims.

## Milestone 5 — Expanded Interactive Engineering Laboratories (6 → 12 Labs)
**Deliverables:**
- Add pure simulation engines where useful (with unit tests) and 6 new real interactive labs matching foundational CS/OS/DSA/Networking/Distributed needs:
  1. **Number Systems & CPU Instruction Cycle Lab** (`cpu-architecture`) — live Decimal/Binary/Hex/Two's complement converter + Fetch/Decode/Execute register stepper.
  2. **OS CPU Scheduling & Deadlock Lab** (`os-scheduling`) — FCFS, SJF, and Round Robin Gantt chart with live avg wait/turnaround math + deadlock cycle detector.
  3. **DSA Hash Table & Binary Search Lab** (`dsa-hashing`) — chaining vs linear probing collision visualizer + step-by-step binary search trace.
  4. **CIDR Subnetting & TCP Handshake Lab** (`cidr-tcp`) — live IPv4/CIDR calculator (network, broadcast, usable range, host count) + SYN/SYN-ACK/ACK/FIN sequence stepper.
  5. **Rate Limiter & Circuit Breaker Lab** (`rate-limiter`) — Token Bucket vs Fixed Window burst simulator + Closed/Open/Half-Open state machine.
  6. **Consistent Hashing Ring Lab** (`consistent-hashing`) — add/remove shards, toggle virtual nodes, inspect key distribution skew and remap percentage.
- Add **problem statement, objectives, reset, failure/edge toggle, and observation challenge** framing across `LabsView` plus real **Mark lab explored** persistence.

## Milestone 6 — Failure Scenario Injectors in Architecture Workbench
**Deliverables:**
- Add one-click **Failure Scenario Injectors** directly inside `TopologyView` (*10× Traffic Spike*, *Kill Primary DB*, *Cache Outage*, *Single-Region Outage*, *Reset Scenario*).
- Watch live load, SPOF findings, latency, and SLA impact recalculate immediately so learners can break an architecture and harden it right on the canvas.

## Milestone 7 — Deep Real-World System Design Case Studies
**Deliverables:**
- Create `src/data/case-studies-deep.ts` with **8 deeply engineered flagship case studies** (clearly distinguishing reference engineering designs from verified public architecture details):
  1. URL Shortener (TinyURL)
  2. Distributed Rate Limiter
  3. WhatsApp-Style Real-Time Chat
  4. Notification System
  5. YouTube / Netflix Video Streaming Pipeline
  6. Uber Ride-Hailing & Geospatial Matching
  7. E-Commerce Checkout, Inventory & Ticket Booking
  8. AI Chat, RAG & LLM Inference Serving Platform
- Each deep case study includes: explicit functional & non-functional requirements, step-by-step numerical capacity math, API endpoints, SQL/NoSQL data models, inline SVG architecture diagram, read/write paths, caching/replication/sharding, failure modes & recovery, security, observability, trade-offs, and interview follow-ups.
- Create `src/components/playground/case-study-reader.tsx` and wire seamlessly into the 40-item catalog (keeping the remaining 32 items transparently tagged as catalog prompts).

## Milestone 8 — Upgraded Interview Preparation Platform
**Deliverables:**
- Expand `src/data/curriculum/interviews.ts` with **12 rich mock scenarios** covering CS/OS, DSA, DB, Backend, Networking, System Design, Distributed Systems, Security, and AI Serving — adding *what the interviewer is testing* and *common wrong answers* alongside hints, follow-ups, and key signals.
- Add interview modes to `InterviewsView`:
  - **Study** (full structured breakdown visible)
  - **Practice** (scratchpad draft before reveal)
  - **Mock** (one prompt at a time, progressive hints & follow-ups)
  - **Timed** (configurable countdown timer: 10 / 20 / 35 / 45 min with pause/reset)
  - **Revision** (filtered to missed/flagged-hard questions for spaced review)
- Add explicit **Self-Assessment Rubric** (Requirements, Math, Architecture, Failures, Trade-offs — 0–2 each) persisted cleanly in `learning-store.tsx` (never faking AI grading).

## Milestone 9 — Real Dashboard, Search & Tutor Integration
**Deliverables:**
- Upgrade `DashboardView` with lab completion counts, deep case-study progress, interview history summary, weak lesson/topic review queue, notes/bookmarks links, and an honest content-coverage card backed by `content-audit.ts`.
- Extend `searchPlatform()` and `GlobalSearchPalette` to index deep case studies and personal notes.
- Verify `StudyAssistantDrawer` cites relevant deep case studies and labs honestly in offline mode.

## Milestone 10 — Comprehensive Testing, Polish & Final Verification
**Deliverables:**
- Expand Vitest coverage for `content-audit`, new lab simulation math, notes CRUD, failure injectors, case study reader, and timed/revision interview modes.
- Audit accessibility, reduced motion, responsive layout rules, and zero UI antipatterns.
- Run `npm test && npm run typecheck && npm run lint && npm run build`.
- Update `README.md` and `docs/ROADMAP_COVERAGE_REPORT.md` with exact verified counts.
- Commit, push to `origin/main`, verify remote HEAD with `git ls-remote`, and deliver the final report.
