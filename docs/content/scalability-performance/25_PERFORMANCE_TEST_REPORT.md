# 25. Performance Test Report

- Production Vite build keeps initial shell compact with lazy per-course lesson shards (`hld-scalability`, `cloud-multiregion`, `sre-performance`).
- `05-optimize-slow-endpoint.mjs` verifies functional parity of O(n) Map lookup vs O(n^2) scan inside `node --test` (no fake prod throughput numbers invented).
