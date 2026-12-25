# 04. Educational Content Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Curriculum Hierarchy

```text
Domain (broad discipline, e.g., Databases)
  └── Subject (19 QBank/course subjects, e.g., DBMS and SQL)
        └── Course (coherent syllabus with outcomes & total hours)
              └── Module (ordered unit with prerequisites)
                    └── Lesson (Level 4 self-contained teaching unit)
                          ├── Topic / Subtopic links (maps into 27-section roadmap)
                          ├── Worked Examples
                          ├── Code Blocks (with expectedOutput + complexity)
                          ├── Diagram Blocks (inline SVG or Mermaid)
                          ├── Solvable Exercises (hints + worked solution)
                          ├── Knowledge Check Assessment (5+ MCQs w/ explanations)
                          └── Interview Prompts + QBank links
```

## 2. Typed Content Block Model

Lessons currently follow the fixed 13-part `Lesson` interface (`src/data/curriculum/types.ts`). To scale cleanly across 27 domains without forcing every lesson into one rigid shape, evolve toward a typed block array inside `LessonContent` while staying backward-compatible with existing 13-part lessons:

- `paragraph`: plain Markdown-free structured prose (safe React rendering, zero `dangerouslySetInnerHTML`)
- `heading`: semantic H2/H3 with stable anchor ID for Table of Contents
- `callout`: `misconception | warning | tip | insight`
- `code`: `language`, `title`, `code`, `expectedOutput`, `explanation`, `complexity`, `isPseudocode`
- `diagram`: `inline-svg` (registered `DiagramId`) or `mermaid` (strict-mode rendered SVG) + mandatory `caption` and written explanation
- `table`: structured comparison headers and rows wrapped in `overflow-x-auto`
- `worked_example`: scenario, numbered steps, conclusion
- `exercise`: prompt, draft input, progressive hints, worked solution, verification note
- `quiz`: multiple-choice or multi-select question with exact answer explanation
- `steps`: ordered sequence list for protocols, algorithms, and internal lifecycles

## 3. Prerequisite Graph Rules

- Every course and lesson declares `prerequisites: string[]` referencing stable slug IDs.
- Build-time validator rejects:
  - Missing prerequisite target IDs.
  - Circular prerequisite cycles (detected via Kahn topological sort).
- UI displays prerequisite badges before starting a lesson without locking out experienced engineers who want to jump straight ahead.

## 4. Separating Content from Presentation

- Content lives exclusively under `src/data/curriculum/`, `src/data/qbank/`, `src/data/case-studies-deep.ts`, and `src/data/roadmap/` (or future PostgreSQL tables).
- Reusable renderers (`LessonReader`, `CaseStudyReader`, `QuestionDetailReader`, `GlossaryEntryView`) consume structured data uniformly. Adding 100 new lessons requires zero new route components.

## 5. Content Storage Decision

- **Current scale (13 to ~150 lessons, 69 to ~500 QBank items):** Typed TypeScript modules compiled into lazy Vite chunks (instant type safety via `tsc`, zero server cost, clean Git diffs).
- **Large scale (500 to 10,000+ QBank items, multi-author review):** JSON/TS sub-batch shards paired with a build-generated lightweight manifest (`qbank-manifest.json`), moving optionally into PostgreSQL (`lesson_versions`, `qbank_questions`) when multi-user accounts and CMS workflows are needed.

## 6. External Reference Policy

Every published lesson must pass completeness **with all external references hidden**. References (`doc | paper | rfc | book | blog | standard | tool`) sit cleanly at the end as supplementary reading only.
