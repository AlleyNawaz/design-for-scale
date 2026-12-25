# 15. Database Interactive Labs Report

Step 07 adds **2 new interactive browser labs** alongside the 4 existing DB/distributed labs (`btree-acid`, `consistent-hashing`, `quorum-cap`, `message-queue`), bringing `LAB_CATALOG` from **14 -> 16**:

1. **`sql-mvcc-lab`** (`src/components/labs/sql-mvcc-lab.tsx`, paired with `LES-062`):
   - Safe browser SQL simulator over sample `users` and `orders` tables (clearly labeled restricted subset, zero server calls).
   - PostgreSQL-style MVCC `xmin`/`xmax` tuple version visualizer + `VACUUM` cleanup.
   - Educational Query Plan toggle comparing Seq Scan + Sort vs Composite Covering Index-Only Scan.
2. **`storage-sharding-lab`** (`src/components/labs/storage-sharding-lab.tsx`, paired with `LES-061`):
   - Interactive LSM Tree (WAL/Memtable writes, tombstone DELETE, SSTable flush, Compaction).
   - B+Tree Leaf Split Explorer (page capacity 3 with linked leaf nodes).
   - Range vs Hash Shard Skew Simulator over 30 monotonic keys.

Automated test coverage: `src/domain/__tests__/db-labs.test.tsx`.
