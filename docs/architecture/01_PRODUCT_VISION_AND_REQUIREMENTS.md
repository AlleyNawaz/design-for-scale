# 01. Product Vision and Requirements

Project: Design for Scale
Phase: 02 (Architecture Specification)
Baseline commit: `d61c38c`

---

## 1. Product Vision

Design for Scale exists to deliver one clear promise: "Understand the systems behind the software you use every day."

A learner with minimal computer science background should be able to enter the platform, learn how CPUs, memory, operating systems, databases, and networks work, and progress steadily toward building, operating, and defending production-scale software architectures. Every core concept must be taught, visualized, practiced, and assessed directly inside the platform.

## 2. Core Product Principles

1. **Internal teaching first:** Complete explanations, examples, code, diagrams, exercises, and assessments live inside Design for Scale. External links remain strictly supplementary citations.
2. **Depth over surface count:** Never treat a topic title, short summary, or unanswered question as completed content.
3. **Plain, accurate English:** Write clearly for students whose first language is not English while preserving technical precision. Introduce terms before reusing them.
4. **Honest provenance and counts:** Keep distinct content pools separate (lessons, 15-section QBank answers, mock scenarios, syllabus titles, catalog prompts). Label original practice questions clearly instead of claiming leaked historical provenance.
5. **Mobile-first accessibility:** Every major reading, practice, search, and navigation flow must work comfortably from 320px phones to wide desktop monitors.
6. **Progressive architecture:** Preserve the working React 19 + Vite 6 + TypeScript 5.8 + Tailwind CSS v4 stack today while designing clean boundaries for optional PostgreSQL, authentication, and server-side search later.

## 3. Target Audiences and Needs

| Audience | Primary Goal | Key Platform Entry Points |
| --- | --- | --- |
| CS students & beginners | Understand hardware, OS, DSA, SQL, and web fundamentals from zero | Computer Science Foundations path, Level 4 lessons, CPU/OS/DSA labs |
| Junior developers | Move beyond syntax into APIs, auth, testing, Git, and databases | Backend & Database paths, SQL & API lessons, QBank beginner/intermediate |
| Backend / full-stack engineers | Master caching, queues, indexing, transactions, and scaling | Caching/DB/Networking labs, Deep case studies, QBank intermediate/advanced |
| Interview candidates | Prepare systematically for coding, CS, LLD, HLD, and behavioral rounds | QBank (10,000+ target), 27 Company tracks, Mock & Timed Studio |
| Senior / Staff engineers | Refine distributed consensus, reliability, cost, and ADR judgment | Distributed Systems, AI infra, Failure Injectors, Expert QBank |

## 4. Functional Requirements (FR)

- **FR-01 (Learning Home):** Show real learner resume state, active path, weak areas, bookmarks, and quick access without fabricated metrics. Show onboarding for new users.
- **FR-02 (Curriculum):** Organize content hierarchically (Domain -> Subject -> Course -> Module -> Lesson -> Topic -> Subtopic -> Example -> Exercise -> Assessment) across all 27 mandatory areas.
- **FR-03 (Lesson Reader):** Render textbook-grade prose, code with expected output, responsive diagrams, worked examples, misconceptions, exercises, knowledge checks, notes, bookmarks, ToC, and prev/next links.
- **FR-04 (Interview Bank):** Support at least 10,000 unique, validated questions across 19+ subjects, 4 calibrated difficulties, 15 question types, and 15-section answer structures.
- **FR-05 (Company Preparation):** Dedicated pages for 24+ (currently 27) major technology companies with roles, focus areas, style notes, and honest provenance labeling.
- **FR-06 (Interactive Labs):** Modular client-side simulation engine covering CS, OS, DSA, Databases, Networking, Distributed Systems, and Cloud/SRE with real state transitions, failure toggles, and reset.
- **FR-07 (Case Studies):** Complete 24+ (40 in catalog) system design exercises with requirements, math, APIs, schemas, diagrams, read/write paths, failures, security, observability, trade-offs, and follow-ups.
- **FR-08 (Architecture Workbench):** Editable component canvas with connections, capacity math, fault injection, rule-based feedback, ADRs, and Markdown/JSON export.
- **FR-09 (Unified Search):** Fast, typo-tolerant, paginated search across all entities without downloading full answer bodies upfront.
- **FR-10 (Personal Learning Space):** Persistent notes, bookmarks, revision queue, attempts, saved architectures, and JSON export/import backup for guests (plus optional cloud sync later).
- **FR-11 (Glossary & Assessments):** Searchable technical glossary linked to lessons/questions, plus multi-format assessments with explanations for every answer.

## 5. Non-Functional Requirements (NFR)

- **Performance:** Initial app shell JS below 450 kB raw (~130 kB gzip target); QBank browsing never loads all 10,000 full bodies upfront; pagination at 25 items per page.
- **Reliability:** Zero runtime crashes from corrupted `localStorage` (Zod validation + clean recovery in `ErrorBoundary`).
- **Accessibility:** WCAG AA contrast in both dark and light themes, keyboard navigability, semantic HTML, visible focus rings, `prefers-reduced-motion` compliance, `>= 44px` touch targets on coarse pointers.
- **Security:** Strict output escaping, zero unsafe HTML injection, parameterized SQL in future backend, session-cookie auth (`HttpOnly`, `Secure`, `SameSite=Lax`), rate limiting, and sandboxed execution for any future user-code runner.
- **Maintainability:** Adding a lesson, question, glossary term, or case study requires data changes only, never a new React page component.

## 6. Product Boundaries

Out of scope for the immediate architecture:
- Arbitrary server-side code execution without Firecracker/gVisor sandboxing.
- Fabricated or scraped proprietary paid interview question banks.
- Unvalidated LLM-generated mass filler masquerading as finished content.
- Fake AI grading claims when evaluation is rule-based or self-assessed.
