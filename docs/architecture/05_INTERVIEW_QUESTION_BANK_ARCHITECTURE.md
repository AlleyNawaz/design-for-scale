# 05. Interview Question Bank Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Taxonomy and Target Allocation

- **19 Subjects** (`src/data/qbank/taxonomy.ts`): summing to **10,200** planned slots (exceeding the 10,000 minimum target).
- **4 Calibrated Difficulties:** `beginner` (2,500), `intermediate` (3,000), `advanced` (2,500), `expert` (2,000).
- **15 Question Types:** `conceptual`, `definition`, `technical_explanation`, `coding`, `algorithm`, `debugging`, `sql`, `architecture`, `system_design`, `scenario_based`, `comparison`, `troubleshooting`, `behavioral`, `mathematical`, `performance_optimization`.
- **5 Honest Provenance Values:** `publicly_documented`, `candidate_reported`, `commonly_reported`, `original_practice`, `company_style_simulation`.

## 2. Conditional Validation Rules

Every `QBankQuestion` passes `QBankQuestionSchema` (`src/domain/qbank-schema.ts`) plus conditional rules in `src/domain/qbank-validator.ts`:

- **Always required:** `id` (unique), `slug` (unique), `title`, `prompt`, `subject`, `topic`, `subtopic`, `difficulty`, `questionType`, `provenance`, `status`, `answer.directAnswer`, `answer.simpleExplanation`, `answer.technicalExplanation`, `answer.realWorldExample`, `answer.commonMistakes` (`>= 2`), `answer.edgeCases` (`>= 1`), `answer.interviewReadyAnswer`, `answer.followUps` (`>= 2` with full answers).
- **Minimum explanation word counts** (direct + simple + technical, floor guardrail only, not sole quality signal): Beginner `90`, Intermediate `120`, Advanced `150`, Expert `180`.
- **Conditional code rule:** `coding`, `algorithm`, and `sql` questions fail validation unless `answer.codeExample` includes code, `expectedOutput`, and `explanation`.
- **Conditional source rule:** `publicly_documented` and `candidate_reported` fail validation unless `sources[]` contains at least one valid URL.
- **Style rules:** Zero em dashes (`\u2014`), zero en dashes (`\u2013`), zero banned AI filler phrases.

## 3. Duplicate Prevention Architecture

1. **Exact checks:** `Set` checks on `id` and `slug`.
2. **Lexical near-duplicate check:** Lowercase, strip punctuation and stop words, compute pairwise Jaccard similarity on `title + prompt`. Any pair exceeding `0.78` triggers a blocking validation error (`NEAR_DUPLICATE`).
3. **Scale upgrade (>2,000 questions):** Precompute inverted token-to-question buckets (MinHash / LSH) inside `scripts/validate-qbank.mjs` so duplicate checks stay fast instead of O(n^2) at 10,000 items (50M pairs).
4. **Concept-level review:** Human/editorial check ensures two questions testing the exact same mental model with different phrasing get merged rather than published separately.

## 4. Storage Evolution for 10,000+ Questions

```mermaid
flowchart LR
  UI["QBankBrowser UI"] --> M["qbank-manifest.json (metadata only)"]
  M --> F["Instant Filter / Sort / Paginate (25/page)"]
  F -->|User clicks question| S["Lazy Sub-Batch Shard (e.g. dsa-01.js, ~100 items)"]
  S --> R["QuestionDetailReader (15-section answer)"]
```

- **Explanation:** Splitting full answers from the lightweight metadata manifest keeps initial filtering fast even at 10,000+ records. Only the single ~100-item shard containing the clicked question downloads on demand.
- **Phase 2 (Optional backend):** PostgreSQL tables `qbank_questions`, `qbank_follow_ups`, `qbank_companies`, and `qbank_sources` replace static manifest fetches with paginated SQL queries (`LIMIT 25 OFFSET ...` or keyset cursor).

## 5. Company Preparation Relationships

Many-to-many mapping between `questions` and `companies` (`27` companies in `src/data/qbank/companies.ts`). Each company profile records `tier`, `focusAreas[]`, `primarySubjects[]`, `styleNote`, and mandatory `provenanceNotice`.

## 6. Batch Production & Ledger Protocol

- Batch size: 25 to 50 validated questions per commit.
- Review lifecycle: `draft -> generated -> validated -> needs_revision -> approved -> published`.
- Only `published` counts toward the 10,000 target inside `docs/CONTENT_PRODUCTION_LEDGER.md`.
