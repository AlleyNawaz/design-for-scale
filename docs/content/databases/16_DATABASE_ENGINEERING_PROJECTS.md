# 16. Database Engineering Projects Report

Six verified projects live in `examples/db-projects/` and pass `npm run test:examples` (**12 / 12 total across SE + DB projects**):

1. `01-ecommerce-schema.sql`: Normalized schema, FK/CHECK invariants, composite index, atomic stock oversell guard (`sqlite3 3.54.0`).
2. `02-query-optimization.sql`: Live `EXPLAIN QUERY PLAN` showing `SCAN events` -> `USING COVERING INDEX` (`sqlite3 3.54.0`).
3. `03-mini-db-engine.mjs`: Educational append-only WAL + RAM page store with commit, rollback, and crash recovery.
4. `04-multitenant-saas.sql`: Shared-schema `tenant_id` composite primary/index isolation (`sqlite3 3.54.0`).
5. `05-cdc-outbox-pipeline.mjs`: Transactional outbox + simulated crash redelivery + idempotent consumer deduplication.
6. `06-sharding-design.mjs`: Monotonic range hotspot vs balanced SHA-256 hash shard distribution.
