# 01. Content Production Standard

Project: Design for Scale
Phase: Step 04 (Educational Content Engine)
Baseline: Step 03 commit `36b67e7` (24 domains, 39 courses, 160 approved lessons)

---

## 1. Core Educational Promise

Design for Scale teaches computer science and software engineering directly inside the platform. External documentation, papers, and RFCs serve strictly as supplementary references; every published lesson must remain fully understandable if every external link is hidden.

## 2. Five Non-Negotiable Principles

1. **Teach, do not merely summarize:** Explain the problem, why naive approaches fail, the underlying mechanics, worked steps, implementation details, trade-offs, and failure modes.
2. **Start with intuition:** Introduce every difficult term using plain, accurate language and a familiar mental model before introducing formal symbols or optimization rules.
3. **Build progressively:** Order sections from problem context -> intuition -> internal mechanics -> worked example -> runnable code -> trade-offs -> common mistakes -> practice -> check.
4. **Simple, direct English:** Write short, natural sentences readable by learners whose first language is not English. Define unfamiliar technical terms on first use. Avoid em dashes, en dashes, marketing fluff, and repetitive AI-style intros/conclusions.
5. **Strict honesty:** Never invent performance statistics, company interview history, citations, or fake test execution claims. Mark every code example verified only after running it in the stated runtime.

## 3. Quality Bar vs Anti-Patterns

| Acceptable (Publishable) | Rejected (Draft / Needs Revision) |
| --- | --- |
| Explains why an index cuts disk reads using B+Tree fanout and page count | Says "Indexes make database queries faster" and stops |
| Shows working code, version, complexity, expected output, and edge case | Drops unexplained code with no output or error handling |
| Includes diagram with labeled arrows, caption, and written walkthrough | Decorative image with no text explanation |
| Explains why each wrong quiz option fails | Single-line MCQ with no rationale |
| Links directly to approved Step 03 lesson IDs (`LES-001`..`LES-160`) | Invents duplicate lesson titles to inflate counts |

## 4. Two Lesson Pools (Tracked Separately)

To maintain total honesty during migration:
- **Legacy Level 4 Lessons (`src/data/curriculum/`):** `13` published 13-part systems lessons retained intact.
- **Structured v2 Lessons (`src/data/lessons-v2/`):** Approved Step 03 lessons (`LES-xxx`) written against the full 16-section Zod schema (`src/domain/lesson-v2-schema.ts`).

Neither pool is silently merged to inflate headline counts. Both are tracked side by side in `docs/content/content-inventory.json` and `docs/PROJECT_STATUS.md`.
