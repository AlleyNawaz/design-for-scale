# 03. Interview Question Bank Audit: Design for Scale

Audit date: 2026-12-25
Sources inspected: `src/data/qbank/*`, `src/data/curriculum/interviews.ts`, `src/data/roadmap/sections-part*.ts`, `scripts/validate-qbank.mjs`

---

## 1. Exact Verified Question Inventory

Do **not** combine these distinct pools into one misleading total.

| Pool | File(s) | Total | Answer Depth | Validated / Unique | Em/En Dashes |
| --- | --- | ---: | --- | --- | --- |
| **QBank 15-Section Answer-Complete Bank** | `src/data/qbank/shards/*.ts` | **69** | Complete (15-section schema, >=2 answered follow-ups, 29 code examples, 2 Mermaid source blocks) | Yes (`0` errors, `0` duplicates via Jaccard `> 0.78`) | **0 / 0** |
| **Detailed Mock Studio Scenarios** | `src/data/curriculum/interviews.ts` | **12** | Good structured cards (hints, follow-ups, key points, common wrong answer, testing signal; no code snippets) | Manual (not yet migrated to QBank schema) | 2 / 1 |
| **Lesson Short Interview Prompts** | `src/data/curriculum/lessons-*.ts` + `enrichments-*.ts` | **65** | Brief (`guidance` is 1 to 2 sentences only; **incomplete as standalone answers**) | Audited for presence only | included in legacy lesson counts |
| **Roadmap Section Question Strings** | `src/data/roadmap/sections-part1..3.ts` | **78** | **Zero answers (title strings only)** | Incomplete | n/a |
| **Behavioral (STAR) Question Strings** | `src/data/roadmap/sections-part3.ts` (Section 27) | **15** | **Zero answers (title strings only)** | Incomplete | n/a |
| **Senior / Architect Question Strings** | `src/data/roadmap/sections-part3.ts` | **9** | **Zero answers (title strings only)** | Incomplete | n/a |

**Total published meeting the 15-section complete-answer standard:** **69** (remaining to 10,000 minimum: **9,931**; remaining to 10,200 matrix allocation: **10,131**).

---

## 2. QBank Distribution (69 Validated Benchmark Items)

### By Difficulty
- `beginner`: 20 (target: 2,500)
- `intermediate`: 37 (target: 3,000)
- `advanced`: 6 (target: 2,500)
- `expert`: 6 (target: 2,000)

*Finding:* Batch B-001 skews heavily toward `beginner` and `intermediate` (82.6%). Batch B-002 must prioritize `advanced` and `expert` depth to reach balance.

### By Subject (All 19 Covered)
- `dsa`: 6, `operating-systems`: 6, `cs-architecture`: 5, `dbms-sql`: 5, `computer-networking`: 4, `distributed-systems`: 4
- `ai-ml-systems`, `api-design`, `behavioral-leadership`, `cloud-devops`, `data-engineering`, `high-level-design`, `low-level-design`, `oop`, `programming-languages`, `security`, `software-design-patterns`, `sre`, `web-backend`: 3 each.

### Provenance Honesty Check
Every item in the 69-question QBank uses explicit provenance (`commonly_reported`, `original_practice`, or `company_style_simulation`). Zero questions falsely claim to be leaked or dated historical company questions. Note: `publicly_documented` and `candidate_reported` records are blocked by `qbank-validator.ts` unless a real `sources[]` URL is attached.

---

## 3. Company Coverage Audit (27 Companies)

All 27 target companies exist in `src/data/qbank/companies.ts`:
Google, Microsoft, Amazon, Meta, Apple, Netflix, NVIDIA, Adobe, Oracle, Salesforce, IBM, Intel, Cisco, Qualcomm, Uber, Airbnb, LinkedIn, Bloomberg, Stripe, Datadog, Cloudflare, Snowflake, Databricks, Atlassian, Spotify, PayPal, Yahoo.

*Critical honesty finding:* Right now, these company tags link into the shared 69-question benchmark bank (each company has matching conceptual questions relevant to its engineering domain). Zero `publicly_documented` historical URLs have been sourced yet, and dedicated company-specific deep scenarios are still small in count. Keep every company card explicitly displaying `STANDARD_NOTICE` so students never mistake domain-matched practice questions for leaked historical transcripts.

---

## 4. Scalability Problem for Reaching 10,000 Questions

- **Current state:** `src/components/qbank/qbank-browser.tsx` calls `loadAllQBankQuestions()`, fetching all 19 subject shards immediately on opening the tab.
- **Measured chunk weight at 69 questions:** ~260 kB raw across 19 chunks (~10 to 26 kB each).
- **Projected weight at 10,000 questions (linear extrapolation, estimate):** ~37 MB raw / ~14 MB gzip if loaded all at once in the browser. That would freeze mobile browsers and blow memory limits.
- **Required architecture before crossing 500 to 1,000 questions:**
  1. Generate a compact static metadata index (`qbank-manifest.json`, ~500 kB gzip even at 10,000 items, containing only `id`, `title`, `subject`, `topic`, `difficulty`, `type`, `companies`, `provenance`, `hasCode`, `hasDiagram`) for instant client filtering, OR move filtering/search behind a PostgreSQL + full-text search API (`pg_trgm` / `tsvector` + pagination).
  2. Split shards by **sub-batch** (for example `dsa-01.ts`, `dsa-02.ts`, 100 items max per file) and load **only the single shard containing the clicked question** when opening `QuestionDetailReader`.

---

## 5. Production Strategy to Scale from 69 to 10,000+

1. Complete **Batch B-002** (31 advanced/expert items) -> **100** gold-standard benchmark.
2. Convert the **102 unanswered roadmap/behavioral/senior strings** into full 15-section QBank answers (eliminating every unanswered title inside `InterviewsView`).
3. Move QBank storage to **per-batch lazy JSON/TS chunks + metadata manifest** (or Postgres API) before exceeding 500 items.
4. Run batches of 25 to 50 validated questions per commit, updating `docs/CONTENT_PRODUCTION_LEDGER.md` every batch and running `npm run validate:qbank && npm test`.
