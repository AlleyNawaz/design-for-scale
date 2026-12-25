# 06. Database Internals and Storage Engines Report

- **Canonical lessons:** `LES-059..061` (`CRS-14`) + `examples/db-projects/03-mini-db-engine.mjs` + `storage-sharding-lab.tsx`.
- **Coverage:** Random vs sequential I/O, fixed-size pages, buffer pools, B+Tree vs LSM-Tree vs columnar storage (RUM trade-offs), WAL durability, Memtables, immutable SSTables, Bloom filters (zero false negatives), tombstones, STCS vs LCS compaction, and crash recovery replay.
