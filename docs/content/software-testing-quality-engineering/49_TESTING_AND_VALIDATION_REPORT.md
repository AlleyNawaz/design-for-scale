# Testing & Validation Report

Last updated: 2026-12-26

Verified outputs:
- validate:lessons: 135 / 160 published (37 shards, 128 / 135 code verified, 0 errors)
- validate:qbank: 175 total (33 with code, 0 errors, 0 duplicates)
- typecheck: 0 errors
- lint: 0 errors, 0 warnings
- vitest: 37 / 37 files, 146 / 146 tests passed (note: app.test.tsx:94 timed out once under full 37-file parallel transform CPU load, passing 10/10 immediately on rerun in 5.17 s)
- test:examples: 98 / 98 node tests passed across 190 modules (544.13 ms)
- vite build: clean in 2.76 s (index 427.55 kB, testing-data 91.56 kB, labs-view 347.06 kB)
