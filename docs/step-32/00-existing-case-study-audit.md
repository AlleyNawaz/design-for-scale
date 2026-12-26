# 00 Existing Case Study Audit

- Date: 2026-12-26
- Branch: `main`
- Method: live repository inspection. Previous milestone reports were used only as leads.

## Verdict

Case studies already exist. They are split across several catalogs with uneven depth, mixed source labeling, and no dedicated study route. Step 32 should extend this existing architecture. It should not create a second content system, duplicate lesson records, or publish unfinished `LES-133` through `LES-157`.

## Git and milestone state

The working tree already contains uncommitted Step 29, Step 30, and Step 31 work. That work was preserved.

Previous reports correctly note that:

- publication is 135 of 160 structured lessons
- `CRS-37` and `CRS-38` remain unpublished
- Step 28 auth, database, and sync remain unwired
- there is no authenticated admin CMS

Those claims still match the live code.

## Existing case-study surfaces

### Playground practice catalog

File: `src/data/roadmap/sections-part3.ts`

`CASE_STUDY_CATALOG_40` contains 40 interview-style prompts. Eight items have a topology preset. The catalog is useful as a practice index. Most items are titles and focus tags, not full engineering studies.

UI: `src/components/playground/case-study-catalog.tsx`, hosted inside Playground as the `40 Cases` tab.

Completion is stored in `completedCaseStudies` on `dfs-learning-v2`.

### Five playground rubric cases

File: `src/data/curriculum/case-studies.ts`

These five cases (`cs-url-shortener`, `cs-saas-api`, `cs-whatsapp`, `cs-netflix`, `cs-amazon`) are topology evaluation briefs. They include scale targets, requirements, trade-offs, and rubric checks. They open canvas presets. They are not long-form studies.

Home currently opens these cases through playground presets.

### Eight deep design guides

File: `src/data/case-studies-deep.ts`

IDs: `deep-url-shortener`, `deep-rate-limiter`, `deep-notification`, `deep-whatsapp`, `deep-video-streaming`, `deep-uber`, `deep-ecommerce`, `deep-ai-rag`.

These guides include requirements, capacity math, API sketches, schema, read and write paths, caching, sharding, failures, and short trade-off rows. Their `sourceNote` values describe reference engineering designs. They are hypothetical educational designs. They are not canonical lessons and they are not documented production architectures for the named products.

Reader: `src/components/playground/case-study-reader.tsx`. The architecture flow is a linear chip list. There is no published-lesson navigation from this reader. Playground does not receive `onOpenLesson`.

### Specialist satellite catalogs

The repository already contains many domain catalogs. Live files include:

| Catalog | File | Typical labeling |
| --- | --- | --- |
| System design A-M | `src/data/system-design/case-studies-part1.ts` and part 2 | `educational_reference_design` |
| SRE 20 | `src/data/sre/case-studies.ts` | 3 publicly documented incidents, 17 educational simulations |
| Data engineering 20 | `src/data/data-engineering/case-studies.ts` | mixed public architecture and simulation |
| Search 20, AI 20, testing 20, enterprise architecture 25, cybersecurity 20 | domain `case-studies.ts` files | mixed public and simulation labels |
| Cloud 20, DevOps 18, messaging 18, distributed systems 15 | domain `reference.ts` files | reference cards |
| Leadership cases | `src/data/engineering-leadership/labs-cases-templates.ts` | professional practice cases |

These catalogs are already indexed by search. Many cards are short. Several company names appear in titles. Step 32 must not treat those titles as verified internal architecture.

The SRE GitLab 2017 and Cloudflare 2019 entries point at official postmortems. The Google Cloud 2019 entry currently cites the generic status dashboard root rather than incident `#19009`.

### Step 30 written design labs

File: `src/data/assessment/system-design-labs.ts`

Eight written labs exist: URL shortener, rate limiter, notification service, chat, news feed, distributed cache, payments, and search autocomplete. Submissions persist in `designLabSubmissions`. Architecture is self-reviewed against a 10-dimension rubric. The platform does not auto-grade one correct design.

### Unpublished canonical case-study lessons

`LES-133` through `LES-157` remain `not_started`. No LessonV2 shards exist for those IDs. Step 31 left them unpublished because deep guides do not meet the lesson quality bar. This audit agrees. Publishing those IDs would mix two content systems.

## Curriculum, paths, glossary, search, and progress

- Published structured lessons: 135, `LES-001` through `LES-132` plus `LES-158` through `LES-160`.
- Learning paths live in `src/domain/learning/catalog.ts` and exclude unpublished case-study courses.
- Central glossary: 21 terms in `src/data/curriculum/glossary.ts`.
- Search: `src/domain/search.ts` already indexes deep guides, playground cases, the 40 catalog, and satellite catalogs.
- Case-study search hits currently open Playground or a topology preset. They do not open a dedicated study reader.
- Learner progress remains local-first in `dfs-learning-v2`.
- Practice, labs, lessons, and anonymous access already work without an account.

## Navigation and reading experience

Desktop primary navigation is Dashboard, Curriculum, Practice, Labs, Playground, Interviews, Notes, and Resources. There is no Cases route.

Mobile navigation has seven slots: Home, Dash, Learn, Practice, Labs, Build, and Prep.

The deep-guide reader is a compact interview write-up. It does not provide claim classification, source governance, ADR-style decision records, or incident analysis that separates trigger, contributing factors, detection, and recovery.

## Assessment, diagrams, and validation

- Structured lesson diagrams already use `StructuredDiagram` in `src/components/curriculum/structured-diagram.tsx`.
- Existing validators cover lessons, the question bank, and assessment content.
- There is no case-study validator.
- CI currently runs `validate:lessons`, `validate:qbank`, `validate:assessment`, typecheck, lint, example tests, unit tests, build, and dist smoke.

## Content management and security

Content is authored as typed TypeScript modules. There is no server-side admin authorization path in the live SPA. Step 30 already documented that hidden admin buttons would not be authorization. The same limitation applies to case studies.

## What already teaches useful engineering

- Playground presets let learners sketch topology.
- Deep guides give interview structure for eight systems.
- SRE simulations practice incident language, with three public incidents identified as public.
- Practice design labs let learners write a design and compare it with a reference discussion.
- Published lessons already cover caching, replication, idempotency, messaging, SLOs, incidents, and multi-region basics.

## Gaps against the Step 32 standard

1. No single engineering case library with the required metadata.
2. Documented facts, interpretation, assumptions, and hypothetical design are not consistently separated.
3. Company-titled deep guides can be read as production architecture.
4. Architecture diagrams in deep guides are linear chip lists.
5. Decision records are short chosen/rejected rows.
6. Failure analysis in the main catalog is mitigation lists, not incident method.
7. Search discovery opens the canvas, not a study page.
8. Related published lessons and learning paths are not wired into the main case reader.
9. Capacity math exists, but assumptions and uncertainty are thin.
10. Cost discussion, where present, is not governed by currency, region, date, and pricing assumptions.
11. Unpublished case records cannot currently be tested as a first-class publication status.
12. Canonical `LES-133` through `LES-157` remain unwritten.

## Implementation decision for Step 32

Extend the platform with one engineering case library that:

- keeps the existing playground catalog, deep guides, satellite catalogs, SRE cases, and practice labs
- adds a dedicated study experience for a carefully selected collection
- labels hypothetical designs and documented public sources
- reuses `StructuredDiagram`, published lessons, glossary terms, learning paths, search, and `designLabSubmissions`
- leaves `LES-133` through `LES-157` unpublished
- documents that admin publishing remains a typed-module plus CI workflow until server-side authorization exists

The audit found existing case-study functionality. Step 32 improves and connects that functionality. It does not replace it.
