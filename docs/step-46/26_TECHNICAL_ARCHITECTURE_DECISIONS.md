# Technical Architecture Decisions

## Decision

Add a lazy `database` route and deterministic educational engines. Reuse published lessons, existing database labs, the Step 40 SQL evaluator, Project Studio, cases, the Question Bank, and the Knowledge Workspace.

## Why

A second SQL engine, notes system, assessment engine, or dashboard would duplicate the product. A real database server would expose credentials and unsafe execution.

## Persistence

Learner database lab evidence is stored in `dfs-database-engineering-v1`. Error-boundary reset clears that key. The key is not merged into dashboard mastery.

## Navigation

Desktop navigation includes Database. Mobile navigation stays at seven slots.

## Safety

Arbitrary learner SQL is not sent to a production database. Simulations are labeled. Plan numbers are teaching estimates.

## Consequences

Learners can practice storage, indexes, plans, MVCC, pooling, replication, and sharding without claiming a real database ran. Account sync and live browser QA remain unavailable.

See ADR-056 in `docs/ARCHITECTURE_DECISIONS.md`.
