# 01 Workbench Architecture

## Decision

Step 38 extends the existing Playground. It does not add a second diagram editor.

The Playground already owned blueprints, the topology canvas, capacity estimates, trade-off records, and spec export. New simulation, validation, comparison, and export surfaces live beside those tabs.

## Surfaces

| Surface | Role |
| --- | --- |
| Topology | Existing canvas, now with a richer library, validated connections, configuration, groups, and a list view |
| Capacity | Existing capacity estimator |
| Simulate | Request flow, latency, capacity lab, cache, database, queue, distributed scenarios, failure, resilience, security, validation, comparison, challenges, saved designs, and export |
| Trade-offs | Existing ADR matrix plus problem, requirements, constraints, considered options, risks, and reversal conditions |
| Spec | Existing Markdown and JSON, plus Mermaid and SVG export |

## Data

Blueprints remain the source of truth. Optional fields keep old `dfs-workbench-v1` records loadable:

- `componentType`, `groupId`, and `config` on nodes
- `timeoutMs` and `retries` on edges
- `tags`, `draft`, `groups`, `studioProjectId`, and `caseStudyId` on blueprints
- expanded ADR fields
- local version history beside the blueprint list

## Simulation boundary

Every simulator is a pure, deterministic TypeScript model. It does not open sockets, run PostgreSQL, start Kafka, or inject faults into real infrastructure.

## Persistence

Designs save in the browser under `dfs-workbench-v1`. There is no authenticated account store and no cross-device sync.
