# Product Audit — Design for Scale

Date: 2026-12-25  
Repository: `AlleyNawaz/design-for-scale`  
Baseline commit audited: `e97c86bfca19503ecd76e9dfd7b0cfa92c84d27ff20d36a9c13a5b1c2ee52103`

This document is an honest technical and educational audit of **Design for Scale** against the standard of a university-quality Computer Science, Backend Engineering, Distributed Systems, and System Design learning platform.

---

## 1. Current Technical Architecture

| Layer | Implementation | Notes |
| --- | --- | --- |
| Framework | React 19 + Vite 6 + TypeScript 5.8 (strict) | Client-side SPA with lazy-loaded route chunks |
| Styling | Tailwind CSS v4 + custom CSS tokens (`src/index.css`) | Dark-first (`#080B12`, `#0E1420`, `#141C2B`, `#8B9CFF`, `#45D6C5`) + tuned light theme (`#F7F8FB`, `#FFFFFF`, `#4353D8`), `Inter` + `JetBrains Mono` |
| UI Primitives | `@base-ui/react`, `cmdk`, `sonner`, `lucide-react`, `recharts` | Clean, minimal dependency surface; no unnecessary bloat |
| State & Persistence | `LearningProvider` (`dfs-learning-v2`) + `WorkbenchProvider` (`dfs-workbench-v1`) | Zod-validated `localStorage` persistence; no backend/auth yet |
| Domain Engines | `engine.ts`, `evaluator.ts`, `search.ts`, `assistant.ts`, `spec-export.ts` | Deterministic capacity/bottleneck math, typo-tolerant search, offline grounded tutor |
| Verification | Vitest 3 + Testing Library + jsdom + ESLint 9 + `tsc` | 26 / 26 tests passing across 4 suites at baseline |

---

## 2. Existing Pages & Features (Working vs Superficial)

| Surface / Route | What Actually Works | What Is Incomplete, Superficial, or Missing |
| --- | --- | --- |
| **Home (`home-view.tsx`)** | Interactive request-lifecycle map (`Browser → DNS → CDN → LB → Gateway → Service → Cache → DB`), domain overview, CTA navigation | Reads partly like a product landing page rather than opening directly into concrete courses, syllabus progress, and interactive labs |
| **Dashboard (`dashboard-view.tsx`)** | Strictly local-first metrics (no fake stats): streak, daily goal ring, recommended next/weak lesson, path selector, bookmarks count | Lacks lab completions, case-study readiness summary, interview practice history by mode, weak-topic links, and a dedicated **Notes & Bookmarks** manager |
| **Curriculum & 27-Section Roadmap (`curriculum-view.tsx`)** | 10 domains, 7 learning paths, complete 27-section roadmap (1,500+ raw topic items), 8-group / 47-item master progress tracker | No unified **Course → Module → Lesson** mastery view; no automated content-quality validator flagging missing diagrams, exercises, or assessments |
| **Lesson Reader (`lesson-reader.tsx`)** | Renders 13-part structure for **13 authored lessons** (`5` foundations + `8` systems), bookmark, note textarea, quiz grading, prev/next | **No inline SVG technical diagrams** (only text `visualHint.steps`); **no solvable exercises** with hints/solutions; **no misconception callouts**; **no code expected-output blocks**; Systems lessons have only **1 quiz question and 1 interview prompt each** (Foundations have 2 each) |
| **Topic Detail (`topic-detail-view.tsx`)** | Status (`Not started` / `In progress` / `Completed`), bookmark, difficult toggle, personal note, section interview list | Most roadmap topics lack authored lessons and display only a syllabus placeholder notice + note box |
| **Interactive Labs (`labs-view.tsx`)** | 6 working simulations: Request Lifecycle & TLS, Load Balancing, Caching (LRU/LFU/Stampede), B-Tree & ACID, Quorum & CAP, Message Queue & Backpressure | Missing core CS/OS/DSA/Distributed labs: **Binary & CPU Instruction Cycle**, **OS CPU Scheduling & Deadlocks**, **DSA Search/Hash Table**, **CIDR Subnetting & TCP Handshake**, **Rate Limiter & Circuit Breaker**, **Consistent Hashing Ring** |
| **Playground (`playground-view.tsx`)** | Interactive topology canvas (drag, snap, zoom/pan, connect, inspector), live capacity estimator (`recharts`), bottleneck/SPOF diagnostics, trade-offs/ADRs, Markdown spec export, JSON import/export, 40-item catalog | Lacks **one-click failure scenario injectors** (10× traffic spike, primary DB kill, cache outage, single-region outage) to let learners actively break and fix architectures live |
| **Case Studies (`case-studies.ts`, `case-study-catalog.tsx`)** | 5 presets linked to Playground with concise rubric checks; full 40-item list preserved | Remaining **35 / 40** catalog entries have titles & focus tags only — no full numerical capacity math, API endpoints, DB schemas, read/write paths, failure recovery, security, or inline architecture diagrams |
| **Interviews (`interviews-view.tsx`)** | 6 detailed mock prompts (hints, follow-ups, key points), roadmap section questions, 15 behavioral (STAR), 9 senior/architect questions, 8-step HLD framework | Missing **Timed mode**, **Revision mode** (prioritizing missed/hard items), **self-assessment rubric**, expanded rich answer cards (what interviewer tests, common wrong answers), and persisted session history |
| **Resources (`resources-view.tsx`)** | 15 primary references + 13 Part-24 resources tagged Official vs Third-party, save toggle | Solid baseline; could cross-link more directly to courses/labs |
| **Search (`global-search-palette.tsx`)** | Zero-animation `⌘K` `cmdk` launcher searching lessons, topics, labs, case studies, interviews, and resources with typo tolerance | Does not yet search **personal notes** or newly added **deep case studies** |
| **Study Tutor (`study-assistant-drawer.tsx`)** | Offline curriculum-grounded Q&A across 5 modes (Beginner, Technical, Interview, Architect, Practice) | Honestly labeled offline mode; should cite deep case studies and exercises as they are added |
| **Notes & Bookmarks** | Lesson/topic notes saved inline inside individual pages | **No central Notes & Bookmarks CRUD view** (search, edit, delete, filter by lesson/topic/difficult/bookmark) |

---

## 3. Exact Baseline Content Inventory (Verified)

- **Curriculum domains:** `10`
- **Authored 13-part lessons:** `13` (`5` in `lessons-foundations.ts`, `8` in `lessons-systems.ts`)
  - Quiz questions across all lessons: `18` total (`2` per foundations lesson, `1` per systems lesson)
  - Interview prompts across all lessons: `18` total (`2` per foundations lesson, `1` per systems lesson)
  - Inline SVG technical diagrams in lessons: `0`
  - Solvable hands-on exercises in lessons: `0`
  - External reference entries inside lessons: `1–2` per lesson
- **Roadmap syllabus:** `27` sections, `40` catalog titles, `8` tracker groups / `47` checklist items, `78` section interview question strings, `15` behavioral + `9` senior/architect prompts
- **Interactive labs:** `6`
- **Deep interactive case studies with presets & rubrics:** `5`
- **Detailed mock interview scenarios:** `6`
- **Tests passing:** `26 / 26` across 4 suites; `typecheck` 0 errors; `lint` 0 errors; `build` clean

---

## 4. Key Design, UX & Educational Gaps

1. **Assessment depth is far below university standard.** A single quiz question cannot verify understanding of Raft split-brain, MVCC isolation, or B+Tree vs LSM trade-offs. Every core lesson needs **5+ meaningful quiz questions**, **5+ beginner-to-advanced interview questions**, **solvable exercises**, and **misconception callouts**.
2. **Lack of real technical diagrams inside lessons.** Text bullet lists (`visualHint.steps`) do not teach memory hierarchy, page tables, B+Tree splits, TCP 3-way handshakes, or Raft elections as clearly as crisp, labeled SVG schematics.
3. **Siloed personal study tools.** Learners can take notes inside topics and lessons, but cannot review, search, edit, or delete all their notes, bookmarks, and difficult concepts in one place.
4. **Missing foundational CS/OS/DSA labs.** Beginners starting from zero currently jump straight to networking/load balancing without interactive number-system conversion, CPU fetch-decode-execute, CPU scheduling, deadlock detection, CIDR subnetting, rate limiting, or consistent hashing simulations.
5. **Thin case study depth.** Only 5 presets have rubrics; none currently include complete worked capacity math (DAU → avg/peak RPS → storage → bandwidth), concrete API contracts, SQL/NoSQL schemas, read/write flow diagrams, and ADR trade-offs inside a dedicated reader.
6. **Interview practice lacks realistic modes.** Candidates need Timed mode, Revision mode for weak/missed questions, and explicit self-assessment rubrics (without faking AI grading).
7. **No automated content-quality gate.** Without a `content-audit` module validated in Vitest, content counts could drift or published lessons could quietly ship missing exercises, diagrams, or references.

---

## 5. Recommended Architecture Evolution

Keep the proven local-first **React 19 + Vite 6 + TypeScript + Tailwind v4** stack with zero unnecessary dependencies or fake backends:

1. **Reusable educational primitives** (`src/components/edu/`):
   - `DiagramFrame` + `TechnicalDiagram` registry rendering crisp, theme-aware inline SVG diagrams (`memory-hierarchy`, `cpu-instruction-cycle`, `virtual-memory-paging`, `tcp-handshake`, `load-balancer-tiers`, `btree-vs-lsm`, `mvcc-versions`, `cache-aside-stampede`, `quorum-replication`, `raft-election`, `rate-limiter-bucket`, `llm-kv-cache`, `adr-lifecycle`, plus case-study architectures).
   - `ExerciseCard` with prompt, progressive hint reveal, user draft input, and worked solution reveal.
   - `Callout` for misconceptions, failure warnings, and key engineering takeaways.
2. **Extended `Lesson` & `LearningState` schemas** (backward compatible — clean Zod migration in `dfs-learning-v2`):
   - Lesson fields: `status` (`draft | in_review | verified | published`), `diagramId`, `workedExample`, `expectedOutput` on code snippets, `misconceptions[]`, `commonMistakes[]`, `exercises[]`, expanded `quiz[]` (≥5), expanded `interviewQuestions[]` (≥5).
   - Learning store fields: `completedLabs[]`, `completedExercises[]`, `interviewHistory[]` (mode, self-score, missed flag, timestamp), `missedInterviewIds[]`, `deleteNote` / `deleteTopicNote` CRUD helpers.
3. **Automated content audit engine** (`src/domain/content-audit.ts`):
   - Computes real counts (domains, courses/paths, lessons by status, missing diagrams, exercises, quizzes < 5, interviews < 5, refs, labs, deep case studies, roadmap topics) and exposes both a Vitest check and real UI badges.
4. **Expanded labs, failure injectors, deep case studies, and upgraded interview studio:**
   - 6 new foundational & distributed labs bringing total to **12 interactive labs**.
   - Scenario Failure Injectors right inside `TopologyView` to turn the canvas into a break-and-fix studio.
   - Dedicated `CaseStudyReader` with **8 deeply engineered flagship case studies** (complete worked math, APIs, schemas, read/write paths, failure recovery, security, trade-offs, diagrams) while keeping all 40 roadmap catalog titles honestly labeled.
   - Dedicated `NotesView` for full CRUD review of notes, bookmarks, difficult items, and saved resources.

---

## 6. Testing Strategy

- **Unit tests:** `content-audit.ts` invariants (every published lesson has diagram, ≥1 exercise, ≥5 quiz items, ≥5 interview items, ≥2 references), new simulation math helpers (number conversion, CPU scheduling Gantt metrics, CIDR subnetting, consistent hashing remap %, token bucket rate limiter), deep case-study math sanity.
- **Integration tests:** Notes CRUD (create/edit/search/delete), lesson reader exercise & 5-question quiz completion, failure injector mutating live topology findings, interview Timed/Revision modes & missed-item persistence, global search routing across notes and deep case studies.
- **Static & bundle checks:** `npm run typecheck`, `npm run lint`, `npm run build` (keep chunk sizes clean), and antipattern grep (`transition: all`, `scale(0)`, `ease-in`, `dangerouslySetInnerHTML`).
