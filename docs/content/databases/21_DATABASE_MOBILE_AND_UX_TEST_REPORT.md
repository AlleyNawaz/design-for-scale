# 21. Database Mobile and UX Test Report

- **CSS / structural responsiveness:** All new tables, SQL blocks, query plans, and leaf-split rows in `sql-mvcc-lab.tsx` and `storage-sharding-lab.tsx` sit inside `overflow-x-auto` containers with sensible `min-w-[320px..440px]` floors, matching existing `StructuredDiagram` and `emil-design-eng` press feedback rules.
- **Automated interaction tests:** `src/domain/__tests__/db-labs.test.tsx` (`2 / 2` passing) verifies tab switches, SQL presets, MVCC update + VACUUM, LSM flush/compaction, B+Tree leaf split, and shard skew switch.
- **Honest sandbox limitation:** No Playwright/Chromium binary is installed locally, so pixel-level screenshots at 320px/360px/390px/430px remain unverified in this environment and queued for CI/real-device QA.
