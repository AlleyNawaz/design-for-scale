# 03. Complete Feature Specification

Project: Design for Scale
Phase: 02 (Architecture Specification)

Each feature below specifies its purpose, inputs/outputs, business rules, states, mobile behavior, accessibility, and acceptance criteria.

---

## 1. Learning Home & Onboarding (`/`, `/dashboard`)
- **Purpose:** Give returning learners their exact next action and give new learners a clear zero-friction starting point.
- **User story:** As a learner, I want to resume where I stopped or pick a path suited to my level without deciphering empty charts.
- **Inputs/Outputs:** Reads persisted `LearningState`; outputs next recommended lesson (prioritizing weak quiz scores `< 80%`), daily goal progress, streak, lab/case/QBank counters, and live content coverage inventory.
- **Business rules:** Zero fabricated stats. When `completedCount === 0` and no attempts exist, display onboarding path picker cards instead of blank dashboards.
- **Mobile & A11y:** Single-column stack on phones; progress rings expose `aria-label` percentage values.
- **Done criteria:** Reflects actual state changes immediately after completing a lesson, lab, or QBank attempt and persists across reload.

## 2. Complete Curriculum & Roadmap (`/curriculum`, `/courses/:slug`, `/roadmap`)
- **Purpose:** Browse structured courses, learning paths, the preserved 27-section roadmap (1,595 items), and the 47-item Master Progress Tracker.
- **Interactions:** Search, filter by difficulty/status/bookmarked/difficult, expand/collapse sections, set topic status (`not_started`, `in_progress`, `completed`).
- **Business rules:** Explicitly distinguish `Published` (Level 4 lesson) from `Syllabus entry` (Level 0 title). Never count syllabus checks as authored lessons.
- **Empty/Error states:** Clear "No matching topics" with single-click Reset Filters.
- **Mobile:** Stacked filter chips; full-width touch rows (`>= 44px`).

## 3. Textbook Lesson Reader (`/lessons/:slug`)
- **Purpose:** Deliver complete Level 4 teaching content without requiring external sites.
- **Interactions:** Toggle bookmark, write auto-saved personal note, copy code, expand hints/solution in exercises, submit 5+ question knowledge check, mark complete, jump to prev/next lesson or paired lab.
- **Business rules:** Quiz pass threshold is `>= 80%` (automatically marks lesson completed and logs attempt); scores `< 80%` flag the lesson inside Weak Topics.
- **Mobile & A11y:** Single reading column (`max-w-[740px]`), collapsible `Lessons`, `On this page`, and `Notes` drawers below `xl`. Horizontal scroll inside `CodeBlock`, tables, and SVG diagrams (`min-w-[540px]`).

## 4. Interview Question Bank (`/interviews/questions`, `/interviews/questions/:id`)
- **Purpose:** Browse, filter, study, and practice 10,000+ target validated technical questions with 15-section answers.
- **Interactions:** Search, multi-facet filters (subject, topic, difficulty, company, question type, provenance, completion status), sorting, 25/page pagination, Study vs Practice scratchpad toggle, reveal answer, expand follow-ups, mark Mastered / Needs Review, bookmark, personal note.
- **Business rules:** Coding/algorithm/SQL questions require code examples with expected output. `publicly_documented` and `candidate_reported` entries require verified source URLs.
- **Mobile:** Secondary filters collapse into a `Filters (N)` bottom sheet; readable full-width code and table scrollers.

## 5. Company Preparation Hub (`/interviews/companies`, `/interviews/companies/:slug`)
- **Purpose:** Organize preparation across 27 major technology companies honestly.
- **Business rules:** Every page displays provenance disclaimer explaining that domain-matched original practice questions are not leaked historical transcripts.
- **Interactions:** Browse by tier, inspect roles/focus areas/style note, jump directly to filtered QBank track.

## 6. Mock & Timed Studio (`/interviews/mock`)
- **Purpose:** Practice one prompt at a time under realistic interview pacing.
- **Modes:** `Study`, `Practice`, `Mock`, `Timed` (10 / 20 / 35 / 45 min countdown with pause/reset), `Revision` (missed/needs-review queue).
- **Business rules:** Self-assessment rubric (0 to 2 across 5 dimensions = 0 to 10 total). Never claim automatic AI grading.

## 7. Interactive Engineering Laboratories (`/labs`, `/labs/:labId`)
- **Purpose:** Hands-on experimentation across 12 current labs plus planned SQL, Kubernetes, and Raft labs.
- **Contract:** Learning objective, interactive controls, real deterministic engine, failure/edge toggle, reset button, observation takeaway, `Mark lab done`.
- **Mobile:** Stacked control and visualization panels; scrollable Gantt/ring SVGs with hint text.

## 8. System Design Case Studies (`/cases`, `/cases/:slug`)
- **Purpose:** End-to-end architecture blueprints covering requirements, math, APIs, schemas, read/write paths, caching, sharding, failures, security, observability, trade-offs, and follow-ups.
- **Business rules:** Transparently distinguish deep guides (`8 / 40`) from catalog prompts (`32 / 40`). Link preset-backed cases straight into Workbench.

## 9. Architecture Workbench (`/workbench`)
- **Purpose:** Build, break, fix, evaluate, and export distributed topologies.
- **Interactions:** Drag/drop/connect nodes, edit replicas/AZ/latency/SLA, run live capacity math & Recharts graphs, trigger 4 Break It fault injectors with atomic Restore, score ADR matrices, export Markdown/JSON, import Zod-validated JSON.
- **Mobile:** Add toggleable list-mode editor alongside pan/zoom canvas so phone users edit nodes and edges easily.

## 10. Glossary (`/glossary` - Planned)
- **Purpose:** Instant plain-English definitions linked directly to lessons and QBank questions, searchable globally.

## 11. Personal Learning Space (`/notes`, `/revision`, `/history`)
- **Purpose:** Central CRUD for lesson notes, topic notes, QBank notes, bookmarks, difficult items, revision queue, and full JSON export/import backup.
- **Empty states:** Explain exactly where notes/bookmarks are created when empty.

## 12. Assessments (`/assessments` - Planned)
- **Purpose:** Mixed quizzes, SQL checks, debugging items, and scenario checks with immediate answer explanations and attempt history.
