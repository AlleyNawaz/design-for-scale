# Question Bank Architecture & Production Plan

Date: 2026-12-25

This document defines the scalable content schema, lazy-loaded storage layout, validation pipeline, duplicate detection rules, and phased batch rollout for the 10,000-question technical interview bank.

---

## 1. Storage Architecture (Built for 10,000+ Questions Without Bundle Bloat)

Loading 10,000 complete 15-section technical answers into a single JavaScript bundle would exceed 25 to 40 MB of parsed memory and freeze browsers on startup. Instead, Design for Scale separates metadata from full answer bodies using lazy-loaded subject shards:

```text
src/data/qbank/
  taxonomy.ts         # 19 subjects, difficulty specs, question types, provenance enum
  companies.ts        # 27 technology company prep profiles and interview focus areas
  index.ts            # Lightweight index/registry + dynamic per-subject shard loader
  shards/
    cs-architecture.ts
    operating-systems.ts
    dsa.ts
    programming-languages.ts
    oop.ts
    software-design-patterns.ts
    dbms-sql.ts
    computer-networking.ts
    web-backend.ts
    api-design.ts
    distributed-systems.ts
    high-level-design.ts
    low-level-design.ts
    cloud-devops.ts
    security.ts
    data-engineering.ts
    ai-ml-systems.ts
    sre.ts
    behavioral-leadership.ts
```

Benefits:
1. Vite compiles every subject shard into its own lazy chunk. Browsing the platform loads only the shell and taxonomy until the learner opens the Question Bank.
2. Within the Question Browser, pagination renders **25 questions per page** so scrolling, filtering, and search stay instant on laptops and phones.
3. Adding new validated batches appends directly to the matching subject shard without creating new React page components.
4. Future backend migration (PostgreSQL + full-text search) maps 1:1 from the exact TypeScript/Zod schema defined in `src/domain/qbank-schema.ts`.

---

## 2. Strict Question Schema (15-Section Answer Contract)

Every question record stores:

- Identity: `id` (unique slug, e.g., `os-0001`), `slug`, `title`, `prompt`
- Classification: `subject` (19 subjects), `topic`, `subtopic`, `difficulty` (`beginner | intermediate | advanced | expert`), `questionType` (15 types), `language` (optional programming language), `requiredKnowledge[]`
- Provenance & governance: `provenance` (`publicly_documented | candidate_reported | commonly_reported | original_practice | company_style_simulation`), `companies[]`, `sources[]` (`title`, `url`, `accessedAt`), `status` (`draft | generated | validated | needs_revision | approved | published`), `qualityScore` (0 to 100)
- Complete Answer (`answer`):
  1. `directAnswer` (required, answers immediately in clear English)
  2. `simpleExplanation` (required, plain English for beginners)
  3. `technicalExplanation` (required, deep internal mechanics)
  4. `stepByStep` (optional array for processes/protocols)
  5. `realWorldExample` (required concrete engineering scenario)
  6. `codeExample` (optional, mandatory for coding/algorithm/SQL/implementation questions: `language`, `title`, `code`, `expectedOutput`, `explanation`, `complexity`, `edgeCases`)
  7. `internalMechanics` (optional behind-the-scenes detail)
  8. `prosCons` (optional `{ pros: string[], cons: string[] }`)
  9. `comparison` (optional `{ against: string, summary: string, rows: Array<{ dimension, optionA, optionB }> }`)
  10. `commonMistakes` (required array of at least 2 items)
  11. `edgeCases` (required array of at least 1 item)
  12. `interviewReadyAnswer` (required concise spoken response)
  13. `followUps` (required array of at least 2 items, each with `{ question, answer }`)
  14. `relatedLessonIds[]` & `relatedQuestionIds[]`
  15. `references[]` (supplementary only)
- Optional `mermaidDiagram` string for visual explanations paired with explanatory text.

---

## 3. Quality Validation & Duplicate Prevention Pipeline

Script: `scripts/validate-qbank.mjs` (plus Vitest suite `src/domain/__tests__/qbank.test.ts`).

Automated checks run on every batch:
1. **Schema completeness:** Verifies every required field is present, non-empty, and matches valid enums.
2. **Depth check:** Flags answers whose direct + simple + technical explanations fall below minimum word counts per difficulty (Beginner >= 90 words, Intermediate >= 120, Advanced >= 150, Expert >= 180).
3. **Code example check:** Flags coding/algorithm/SQL questions missing executable/valid code, explanation, or expected output.
4. **Follow-up completeness:** Requires >= 2 follow-up questions, each with a substantive answer.
5. **Style lint (Part 8):** Flags em dashes (`\u2014`), en dashes (`\u2013`), and banned AI filler phrases ("in today's digital world", "let's dive deep", "as we all know", "in conclusion", "it is worth noting that").
6. **Duplicate detection:** Normalizes tokens (lowercased, stop words removed) and computes pairwise Jaccard similarity on both `title` and `prompt` across the entire bank. Flags duplicates above `0.78` similarity for manual rejection or merging.
7. **ID & slug uniqueness:** Rejects any duplicate `id` or `slug`.
8. **Provenance honesty:** Ensures `publicly_documented` and `candidate_reported` records carry at least one real source entry.

---

## 4. Phased Production Rollout

| Phase | Scope | Output |
| --- | --- | --- |
| Phase 1 | Complete repository audit | `docs/COMPLETE_PRODUCT_AUDIT.md` |
| Phase 2 | Schema, taxonomy, company profiles, validator, ledger | `src/domain/qbank-schema.ts`, `src/data/qbank/`, `scripts/validate-qbank.mjs` |
| Phase 3 | Question Browser, 15-section Question Reader, Company Prep UI, persistence | `src/components/qbank/` integrated into `InterviewsView` |
| Phase 4 | **Gold-standard benchmark: 100 complete questions** across all 19 subjects and 4 difficulties | Verified, zero-duplicate, zero-dash benchmark set |
| Phase 5 | First 1,000 validated questions (batches of 25 to 50) | Tracked in `docs/CONTENT_PRODUCTION_LEDGER.md` |
| Phase 6 | Continue batch by batch to 10,000 published questions | Tracked in ledger across sessions without faking completion |
| Phase 7 | Expand curriculum lessons across all 27 mandatory areas | Paired lessons replacing empty syllabus topics |
| Phase 8 to 10 | Polish, accessibility, performance, final QA report | Verified honest counts only |
