# 16. Content Governance and Quality System

Project: Design for Scale
Phase: 02 (Architecture Specification)
Baseline commit: `d61c38c`

---

## 1. Governance Objectives

Design for Scale publishes long-form technical lessons, interactive lab guides, system design case studies, and at least 10,000 detailed interview answers. At that scale, manual review alone breaks down. Governance combines clear editorial standards, strict machine-checked schemas, honest provenance labels, and auditable change history so educational quality never erodes as content volume grows.

## 2. Authoring Standards

Every published artifact must satisfy these baseline rules:

1. **Internal completeness:** A learner must understand the topic inside Design for Scale without opening external documentation. External links are supplementary citations only.
2. **Simple, direct English:** Write short, clear sentences suitable for readers whose first language is not English. Define technical terms before reusing them.
3. **Zero generic filler:** Reject boilerplate openings, repetitive conclusions, motivational fluff, and answers that say "it depends" without stating the exact factors and thresholds.
4. **Punctuation rule:** Do not use em dashes or en dashes in newly authored prose. Use commas, colons, parentheses, or separate sentences. (Legacy files currently hold 72 em dashes and 47 en dashes; they are tracked for incremental cleanup in Milestone M4.)
5. **Working code:** Coding, SQL, and algorithm examples must be syntactically valid, include expected output, and note edge cases and complexity.
6. **Explained visuals:** Every diagram (inline SVG or Mermaid) must include a caption and text explanation of each component and arrow.

## 3. Editorial Lifecycle

Every lesson, case study, glossary entry, and QBank question moves through a deterministic state machine:

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> in_review: passes CLI validator
    in_review --> needs_revision: technical or clarity issue
    needs_revision --> in_review: author fixes issue
    in_review --> approved: reviewer sign-off
    approved --> published: merged to main and ledger updated
    published --> needs_revision: learner error report or stale tech
    published --> archived: superseded by replacement ID
```

| State | Visible to Learners | Requirements |
| --- | --- | --- |
| `draft` | No | Working file or branch; schema may be incomplete while writing |
| `in_review` | No | Passes `npm run validate:qbank` or curriculum audit with 0 errors |
| `needs_revision` | No (or flagged banner if previously published) | Reviewer notes exact failing section, line, or factual error |
| `approved` | No | Technical accuracy, difficulty calibration, and plain-English check passed |
| `published` | Yes | Assigned immutable slug/ID, counted in `docs/CONTENT_PRODUCTION_LEDGER.md` |
| `archived` | Redirected or hidden | Kept for bookmark compatibility; links point to `supersededById` |

## 4. Automated Validation Pipeline

Existing scripts and planned extensions run before every content commit:

| Check | Current Implementation | Planned Phase B Extension |
| --- | --- | --- |
| Schema & required fields | `src/domain/qbank-schema.ts` (Zod) + `scripts/validate-qbank.mjs` | Unified validator covering lessons, case studies, glossary, and assessments |
| Minimum depth per difficulty | Word-count floors enforced in `validate-qbank.mjs` | Section-level depth checks (e.g., reject 1-line `tradeoffs` or `edgeCases`) |
| Code & SQL presence | Mandatory `code` block for coding, SQL, and algorithm types | Automated TypeScript syntax parse (`tsc`) and SQLite dry-run for SQL examples |
| Style & punctuation lint | Zero em/en dashes and banned phrase checks in all 19 QBank shards | Extend lint gate to all legacy curriculum, case study, and interview files |
| Near-duplicate detection | Pairwise Jaccard similarity check (`> 0.78`) in `validate-qbank.mjs` | Semantic embedding similarity check in CI when passing 2,000 questions |
| Provenance verification | Blocks `publicly_documented` / `candidate_reported` without valid `http(s)` URL | Periodic HTTP link-health job flagging dead citation URLs |
| Curriculum depth audit | `content-audit.test.ts` verifying all 13 authored lessons | Expand checks across every new Level 4 lesson as M6 progresses |

## 5. Provenance and Copyright Policy

Every interview question and external reference carries one explicit provenance label:

- `publicly_documented`: Concept or prompt verified from public official documentation, engineering blog, or published specification. Must include a real source URL.
- `candidate_reported`: Prompt summarized from a public candidate experience post. Must include a real source URL and rewritten original wording.
- `commonly_reported`: Standard industry interview pattern documented across multiple open engineering resources. No fabricated company attribution.
- `original_practice`: Original question written for Design for Scale to test a specific syllabus objective.
- `company_style_simulation`: Practice scenario inspired by a company's public product domain and engineering blog (for example, Netflix streaming CDN or Uber geospatial matching). Never claimed as a leaked interview question.

Copyright rules:
- Never copy paragraphs from textbooks, paid interview courses, proprietary question banks, or commercial blogs.
- Research authoritative sources, verify facts, then write original explanations, code, and diagrams.
- Record attribution metadata cleanly when citing papers, RFCs, or open documentation.

## 6. Difficulty Calibration Rules

Difficulty labels reflect reasoning depth, not obscurity:

- **Beginner:** Definitions, core purpose, simple working examples, basic syntax, and single-concept recall.
- **Intermediate:** Internal mechanics, comparisons, debugging common failures, practical SQL/API design, and complexity trade-offs.
- **Advanced:** Concurrency edge cases, storage/network internals, multi-step optimization, partial failures, and production trade-offs with concrete numbers.
- **Expert / Architect:** Cross-domain system design, distributed consensus, multi-region consistency, cost vs reliability trade-offs, security boundaries, and failure recovery under strict constraints.

Reviewers reject any entry inflated to fill a quota (for example, labeling a basic definition as `advanced`).

## 7. Separate Counting and Ledger Discipline

Content metrics are tracked in `docs/CONTENT_PRODUCTION_LEDGER.md` and `docs/PROJECT_STATUS.md` as distinct pools:

- Authored Level 4 lessons (`13`) are never summed with raw roadmap strings (`1,595`).
- Published 15-section QBank answers (`69`) are never summed with Mock Studio scenarios (`12`), short lesson prompts (`65`), or unanswered roadmap strings (`102`).
- Deep case study guides (`8`) are never summed with catalog-only prompts (`32`).

Each published batch updates the ledger with batch ID, exact count added, subject breakdown, validator output, and commit hash.

## 8. Versioning, Corrections, and Errata

1. **Immutable IDs:** Published slugs and IDs (such as `db-0005` or `oop-0002`) are never reused or silently deleted because learner bookmarks, notes, and attempts reference them.
2. **Patch vs major revision:** Typos, clearer wording, and minor code comments increment `revision` in place. Fundamental factual corrections or restructured answers increment `contentVersion`, update `lastReviewedAt`, and note the change in the entry changelog (Phase B) and Git commit message (Phase A).
3. **Learner feedback loop (Phase B):** Every lesson and QBank reader exposes a "Report an error" action that stores `entityType`, `entityId`, `section`, `message`, and `contentVersion` inside a moderation queue. Verified errors move the record to `needs_revision` until corrected and re-validated.
4. **Deprecation:** When a technology or question becomes obsolete (for example, a retired API or legacy protocol version), mark `status = 'archived'` with a short note explaining why and linking to the modern replacement ID.

## 9. Batch Production Workflow

To grow safely from 69 to 10,000+ QBank answers and expand lessons:

1. Select a batch of 25 to 50 items targeting underrepresented subjects or difficulty bands.
2. Draft inside the appropriate shard file (`src/data/qbank/shards/<subject>.ts`).
3. Run `npm run validate:qbank`, `npm run typecheck`, `npm run lint`, and `npm test`.
4. Spot-check technical accuracy, edge cases, and plain-English readability across the batch.
5. Update `docs/CONTENT_PRODUCTION_LEDGER.md` and `docs/PROJECT_STATUS.md`.
6. Commit the batch with a clear Conventional Commit message and push to `origin/main`.
