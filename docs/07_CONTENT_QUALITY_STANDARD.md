# 07. Permanent Content Quality Standard: Design for Scale

Date: 2026-12-25

This document defines the non-negotiable bar for every piece of educational content authored inside Design for Scale.

---

## 1. Universal Writing Rules

- **Plain, natural English:** Write so a student whose first language is not English understands the idea without a dictionary.
- **Define before reusing:** Introduce every acronym and technical term before repeating it.
- **Direct opening:** Start immediately with the core idea or answer. Never open with filler ("In today's digital world...", "Let's dive deep...", "As we all know...").
- **Normal punctuation:** Do **not** use em dashes (`—`) or en dashes (`–`) as sentence connectors. Use commas, full stops, colons, or parentheses. Hyphens inside standard compound words ("real-time", "read-only", "trade-off") are fine.
- **No false claims:** Never fabricate benchmarks, company interview dates, leaked question attribution, or citations.

---

## 2. Good vs Bad Examples

### Opening Explanation (Database Index)
- **Bad:** "In today's digital world, indexes facilitate efficient tuple retrieval through optimized access structures. See PostgreSQL docs to learn more."
- **Good:** "A database index helps the database find matching rows without reading every single row in the table. It works like the index at the back of a textbook: instead of flipping through all 500 pages to find 'MVCC', you look up the word once and jump directly to page 214."

### Interview Answer Depth (Mutex vs Semaphore)
- **Bad:** "A mutex is for locking and a semaphore is for counting. It depends on the use case."
- **Good:** Explain ownership (only the locking thread unlocks a mutex), signaling vs pooling (semaphores allow up to N permits and cross-thread signaling), concrete connection pool example, priority inheritance, comparison table, common mistake (using binary semaphore as mutex), and 2 answered follow-ups (spinlocks and priority inversion).

### Code Example
- **Bad:** Pseudocode missing types, imports, explanation, and output, presented as working code.
- **Good:** Complete syntactically valid snippet, clear variable names, comments only where helpful, exact `expectedOutput`, time/space complexity, and real edge cases (capacity 0, self-transfer, duplicate timestamps).

---

## 3. Standards by Content Type

| Content Type | Minimum Required Elements |
| --- | --- |
| **Course / Domain** | Clear purpose, prerequisites, ordered modules, measurable objectives, links to lessons, labs, and QBank tracks. |
| **Lesson (Level 4)** | Intro, why it matters, analogy, technical explanation, internal working, inline SVG diagram, worked numerical example, code + expected output, 2+ misconceptions, 2+ common mistakes, solvable exercise with hints + solution, 5+ quiz questions, 5+ interview prompts, summary, 2+ supplementary references. |
| **Interview Question (QBank)** | Unique ID/slug, subject/topic/subtopic, calibrated difficulty, question type, honest provenance (+ source URL if documented/reported), direct answer, simple explanation, technical explanation, real-world example, code if coding/SQL/algorithm, 2+ mistakes, 1+ edge case, interview-ready concise answer, 2+ answered follow-ups, related lessons/questions. |
| **Case Study (Deep Guide)** | Functional & NFR requirements, step-by-step capacity math, API endpoints, SQL/NoSQL schema, architecture flow/diagram, read & write paths, caching/replication/sharding, failure modes & recovery, security, observability, trade-offs, interview follow-ups. |
| **Interactive Lab** | Real working computation/state machine (never decorative), problem context, adjustable inputs, failure/edge toggle, reset control, observation takeaway, mark-done persistence. |
| **Company Prep Track** | Accurate focus areas, primary subjects, interview style summary, explicit provenance disclaimer (zero claims of confidential/leaked banks). |
| **References** | Supplementary only, tagged Official vs Third-party, verified real URLs, never replacing internal lessons. |

---

## 4. Automated Validation Enforcement

Every content batch must pass:
- `npm run validate:qbank` (uniqueness, dashes, filler, counts)
- `npx vitest run src/domain/__tests__/qbank.test.ts` (Zod schema, minimum explanation words by difficulty, mandatory code for coding/SQL/algorithm, provenance URLs, pairwise Jaccard duplicate detection `> 0.78`)
- `npx vitest run src/domain/__tests__/content-audit.test.ts` (13/13 Level 4 lesson completeness invariants)
