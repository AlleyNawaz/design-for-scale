# 00 Initial Repository Audit

- Date: 2026-12-27
- Branch: `main`
- HEAD: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`
- Working tree: Step 38 architecture workbench and Step 39 SRE operations changes are still uncommitted and must be preserved
- Method: inspect the live repository. Prior reports were used only as a map.

## Verdict

Design for Scale already teaches data engineering. It does not yet have a connected data-platform learning environment.

Step 16 added a Curriculum Data Eng tab, 20 DE courses (`DE-01` to `DE-20`), 30 labs, deterministic calculators in `src/domain/de-sim-engines.ts`, 19 Question Bank items in `src/data/qbank/shards/data-engineering.ts`, 15 DE projects, 20 DE case studies, 36 diagrams, and a glossary. Canonical lessons `LES-122` and `LES-123` cover OLTP versus OLAP, warehouses, lakes, and lakehouses. Step 11 added Kafka lessons `LES-119` to `LES-121` and messaging simulations. Step 07 added SQL lessons verified with the local `sqlite3` CLI. Step 32 published documented cases such as `ecs-kafka-partition-log` and `ecs-postgres-standby`. Step 38 added architecture simulations. Step 39 added a synthetic SRE operations area.

Those pieces are real. Most of the Step 16 labs are toggles or calculators. They do not give a learner one connected journey from source systems through ingestion, processing, storage, serving, and analytics, with inspectable offsets, lag, CDC events, warehouse grain, lineage, and data-quality incidents.

Step 40 should connect those existing capabilities. It should not add another architecture editor, another learner dashboard, a fake Kafka cluster, or a second SQL lesson set.

## Existing coverage

| Area | Live status | Evidence |
| --- | --- | --- |
| DE curriculum | Present | `src/components/curriculum/data-engineering-view.tsx`, `src/data/data-engineering/` |
| DE labs | Present, mostly calculators | `DE_LAB_SPECS` in `src/data/data-engineering/labs.ts`, 30 labs |
| DE simulators | Present, synthetic | `src/domain/de-sim-engines.ts` |
| Canonical DE lessons | Present | `LES-122`, `LES-123` |
| Kafka lessons | Present | `LES-119` to `LES-121` |
| SQL lessons | Present, CLI verification | `LES-055` onward, `sqlite3` 3.54.0 |
| Question Bank DE | Present | `de-0001` to `de-0019` |
| Documented data cases | Present | `ecs-kafka-partition-log`, `ecs-postgres-standby`, `ecs-stripe-idempotency` |
| DE case catalog | Present, mixed | `DE_CASE_STUDIES_20`, 2 public and 18 educational simulations |
| Project Studio | Present | 15 published projects, draft video pipeline unpublished |
| Architecture workbench | Present, Step 38 local | Playground Simulate tab |
| SRE operations | Present, Step 39 local | `sre` route, `dfs-sre-ops-v1`, synthetic telemetry |
| Learning paths | Present, no DE path | `path-database`, `path-distributed`; no `path-data-engineering` |
| In-browser SQL engine | Absent | No `sql.js`, DuckDB, or similar dependency in `package.json` |
| Auth and hosted backend | Absent | Static SPA. Step 37 local API is not a hosted production service |
| CI | Present locally | `.github/workflows/ci.yml` includes `validate:sreops`. Step 38 and 39 CI edits are uncommitted |

## Missing capabilities

- Dedicated data-platform route that walks Source, Ingestion, Processing, Storage, Transformation, Serving, and Analytics
- Interactive ingestion simulator with source, frequency, volume, record size, throughput, latency, and failure behavior
- Batch simulator that shows worker count, partition imbalance, retries, and non-linear speedup
- Streaming simulator with producers, partitions, consumer groups, offsets, lag, replay, ordering, and delivery guarantees
- Delivery-semantics and offset-commit diagnosis exercises
- Inspectable CDC change stream for insert, update, and delete
- Warehouse schema explorer with customers, products, orders, payments, transactions, and time
- Lakehouse layer movement across raw, cleaned, and analytical zones
- Distributed processing challenges for failure, skew, shuffle, memory, and small tasks
- Advanced SQL labs with correct expected outputs and an honest evaluator label
- DAG editor that reuses orchestration concepts rather than a second general workflow product
- Data-quality laboratory with missing, duplicate, invalid, and broken-key records
- Governance exercises on synthetic sensitive fields
- Interactive lineage graph
- Data-platform operations dashboard linked to Step 39, labeled as synthetic
- Cost and performance comparisons with explicit educational cost assumptions
- Project Studio data-engineering projects
- Learning path and progress integration

## Reusable systems

- Step 16 courses, labs, diagrams, glossary, and `de-sim-engines.ts`
- Kafka lessons and messaging reference material
- SQL foundation lessons and local `sqlite3` verification
- Step 32 case library, including Kafka and PostgreSQL cases
- Step 33 Project Studio
- Step 38 capacity, queue, and failure models
- Step 39 synthetic telemetry, dashboard, and incident investigation pattern
- Existing design system: `Button`, `Badge`, `Field`, `Input`, `Textarea`
- `dfs-learning-v2` mastery tracking and published-lesson progress
- Knowledge workspace note saving

## Architectural risks

- Presenting synthetic simulators as real Kafka, Spark, Flink, warehouse, or cloud execution
- Claiming a limited SQL evaluator is PostgreSQL
- Duplicating Step 16 labs, Kafka lessons, or the Playground canvas
- Adding a mobile navigation slot and crowding the seven-slot bar
- Inflating the Question Bank with near-duplicate DE questions
- Inventing company infrastructure or cloud prices in case studies and cost labs
- Freezing the browser with unbounded synthetic datasets
- Losing Step 38 or Step 39 uncommitted work

## Dependencies

No hosted data platform is required. Educational simulations can run in the SPA. Local `sqlite3` can verify SQL expected outputs in tests. The browser SPA still has no SQL engine dependency, so in-app SQL evaluation must be labeled honestly.

## Implementation priorities

1. Add a lazy data-platform route that reuses Step 16 content and existing lessons.
2. Build deterministic simulators for ingestion, batch, streaming, CDC, warehouse, lakehouse, distributed processing, DAG execution, quality, lineage, observability, and cost.
3. Add SQL labs with expected outputs checked against local `sqlite3`, and label the in-app evaluator.
4. Integrate Project Studio, the Question Bank, a learning path, and local progress.
5. Link data observability to the existing Step 39 SRE route.
6. Validate, document the real implementation, and stop after Step 40.
