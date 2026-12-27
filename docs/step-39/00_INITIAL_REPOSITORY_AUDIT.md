# 00 Initial Repository Audit

- Date: 2026-12-27
- Branch: `main`
- HEAD: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`
- Working tree: Step 38 architecture workbench changes are still uncommitted and must be preserved
- Method: inspect the live repository. Prior reports were used only as a map.

## Verdict

Design for Scale already teaches SRE. It does not yet have a dedicated operational learning environment.

Step 15 added a Curriculum SRE tab, 20 SRE courses, 30 labs, deterministic calculators in `src/domain/sre-sim-engines.ts`, 15 SRE Question Bank items, and 15 example projects. Canonical lessons `LES-110` through `LES-113` cover SLOs, observability, incidents, and disaster recovery. Step 32 published documented incidents such as GitLab 2017 and Cloudflare 2019. Step 34 added a labeled incident simulation inside Practices. Step 38 added architecture simulations for capacity, queues, failure, and resilience.

Those pieces are real. Most of the Step 15 labs are calculators or toggle exercises. They do not give a learner a synthetic service dashboard, a log explorer, a trace tree, or an incident investigation that withholds the solution until evidence has been inspected.

Step 39 should connect those existing capabilities. It should not add another architecture editor, another learner dashboard, or a fake monitoring backend.

## Existing relevant features

| Area | Live status | Evidence |
| --- | --- | --- |
| SRE curriculum | Present | `src/components/curriculum/sre-view.tsx`, `src/data/sre/` |
| SRE labs | Present, mostly calculators | `src/components/labs/sre-labs-suite.tsx`, `SRE_LAB_SPECS` |
| SLO, budget, burn-rate math | Present | `calculateAvailabilityBudget`, `evaluateErrorBudget`, `evaluateBurnRateAlerts` |
| Trace context check | Partial | `traceHasBrokenContext` checks orphan spans. There is no span tree explorer |
| Canonical SRE lessons | Present | `LES-110` to `LES-113` in `src/data/lessons-v2/shards/sre-performance.ts` |
| Reliability learning path | Present | `path-reliability` in `src/domain/learning/catalog.ts` |
| Question Bank SRE | Present | 15 items in `src/data/qbank/shards/sre.ts` |
| Documented incidents | Present | `ecs-gitlab-2017-database`, `ecs-cloudflare-2019-waf`, `ecs-google-cloud-2019-network` |
| Practices incident steps | Partial | `prc-sim-incident` in `src/data/practices/catalog.ts` |
| Architecture workbench | Present, Step 38 local | Playground canvas, Simulate tab, capacity, queue, failure, resilience models |
| Knowledge workspace | Present, local | `dfs-knowledge-v1`, `saveWorkspaceNote` |
| Assessment engine | Present | Lesson quizzes, Practice hub, Question Bank |
| Learner progress | Local | `dfs-learning-v2` |
| Auth and hosted backend | Absent | Static SPA. Step 37 local API is not a hosted production service |
| Database | Unapplied SQL only | No applied learner database |
| CI | Present locally | `.github/workflows/ci.yml` includes workbench validation. Step 38 CI changes are uncommitted |

## Missing capabilities

- Dedicated SRE operations route with synthetic telemetry labeled as simulated
- Interactive metrics explorer with time range, filters, and aggregation
- Log explorer with search, severity, service, and request correlation
- Trace explorer with parent-child spans, critical path, and slow dependencies
- Dashboard that links health, SLO, incidents, logs, and traces
- Incident workflows for latency, connection exhaustion, queue backlog, deployment regression, and dependency outage that hide the full solution until investigation
- Communication, runbook, and postmortem construction exercises with evaluation
- On-call prioritization exercise
- Educational PromQL, LogQL, and TraceQL subset evaluator
- Service health overlay on the existing workbench topology
- Local persistence for SRE exercise work

## Reusable components

- `src/domain/sre-sim-engines.ts` for availability, SLI, error budget, and burn-rate math
- Step 15 labs and Curriculum SRE tab
- Step 38 `simulateCapacity`, `simulateQueue`, failure and resilience models
- Playground blueprints for a service health map
- Knowledge workspace note saving
- Existing design system: `Button`, `Badge`, `Field`, `Input`, `Textarea`
- Case library incident records
- `path-reliability` and published SRE lessons

## Architectural limitations

- The product is a local-first React SPA. There is no Prometheus, Grafana, Loki, Jaeger, or OpenTelemetry Collector process.
- Persistence is browser `localStorage`. Accounts are unwired.
- Mobile navigation has seven slots. A new SRE route should stay reachable from desktop navigation and search.
- Desktop navigation is already dense.
- Step 38 work is uncommitted. Step 39 must preserve it.

## Backend dependencies

None are required for an educational SRE environment. A real telemetry backend would be dishonest unless it were actually running and tested.

## Technical risks

- Presenting synthetic charts as live production monitoring
- Duplicating Step 15 labs instead of connecting them
- Adding a second canvas instead of overlaying health on the existing topology
- Claiming PromQL or TraceQL compatibility beyond a labeled educational subset
- Inventing company incident details
- Resetting learner progress
- Breaking existing Playground and app tests
- Increasing the main bundle if the SRE area is not lazy loaded

## Implementation priorities

1. Write the audit and product architecture.
2. Add deterministic telemetry, metrics, logs, traces, SLO, alert, incident, and query engines.
3. Build the SRE learning area and wire it into the app.
4. Reuse Step 15 math, Step 38 simulations, knowledge notes, lessons, cases, and the Question Bank.
5. Test calculations and investigation gates.
6. Document actual results, including what remains partial.
