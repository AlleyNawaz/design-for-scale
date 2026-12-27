# Real-World Algorithm Case Studies

Step 48 added seven cases to the existing case library.

## Sourced cases

- `ecs-postgres-btree-indexes` cites PostgreSQL index-types documentation accessed on 2026-12-27.
- `ecs-postgres-bitmap-scans` cites PostgreSQL bitmap-scan documentation accessed on 2026-12-27.
- `ecs-redis-eviction-docs` cites Redis eviction documentation accessed on 2026-12-27.

These cases separate verified public facts from later interpretation. They do not invent unpublished internals or benchmarks. This app does not run PostgreSQL or Redis.

## Hypothetical cases

- `ecs-dijkstra-negative-hypothetical`
- `ecs-avl-imbalance-hypothetical`
- `ecs-hash-flood-hypothetical`
- `ecs-greedy-coin-hypothetical`

Hypothetical titles say Hypothetical. They are teaching scenarios, not named company architectures.

## Integration

Cases are registered in `src/data/engineering-cases/index.ts`. Related path ids use the new algorithm paths. The Sources section of the algorithm route opens the B-tree, Redis, and negative-weight cases.
