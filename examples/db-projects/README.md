# Database Engineering Reference Projects (Step 07)

Six verified, zero-dependency SQL and ESM reference projects executed against `sqlite3 3.54.0` and Node.js `node --test`.

Run all tests locally:

```bash
node --test examples/db-projects/*.test.mjs
```

- `01-ecommerce-schema.sql`: Normalized e-commerce schema with FK/CHECK constraints, composite index, and atomic stock deduction.
- `02-query-optimization.sql`: Live SQLite `EXPLAIN QUERY PLAN` BEFORE vs AFTER index comparison.
- `03-mini-db-engine.mjs`: Educational append-only WAL + in-memory page map with commit, rollback, and crash recovery.
- `04-multitenant-saas.sql`: Shared-schema `tenant_id` isolation constraints and composite indexes.
- `05-cdc-outbox-pipeline.mjs`: Transactional outbox + idempotent consumer deduplication + retry safety.
- `06-sharding-design.mjs`: Hash vs range shard router measuring hot-key skew and rebalancing.
