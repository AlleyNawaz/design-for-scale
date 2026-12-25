# 12. Database Scaling and Sharding Report

- **Canonical lessons:** `LES-063` (`CRS-14`), `LES-090` (`CRS-21`), plus `examples/db-projects/06-sharding-design.mjs` and `storage-sharding-lab.tsx`.
- **Coverage:** Pragmatic scaling ladder (indexes -> pooling -> cache -> vertical -> replicas -> partitioning -> sharding), hash vs range vs directory/tenant sharding, hot-partition skew (live demo showing monotonic range skew vs hash balance), virtual nodes, and cross-shard limits.
