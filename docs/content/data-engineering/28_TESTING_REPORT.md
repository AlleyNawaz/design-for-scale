# 28. Testing Report

- `npm run validate:lessons`: 128 / 160 published (34 shards, 121/128 code verified, 140 diagrams, 128 exercises, 258 quiz items, 0 errors)
- `npm run validate:qbank`: 139 total (19 `data-engineering`, 21 `security`, 15 `sre`, `34 beg / 65 int / 25 adv / 15 exp`, 0 errors)
- `npm run typecheck`: 0 errors | `npm run lint`: 0 errors, 0 warnings
- `npm test`: 31 / 31 Vitest suites, 126 / 126 tests passed
- `npm run test:examples`: 92 / 92 node test cases passed across 116 standalone project modules (504.10 ms)
- `npm run build`: clean in 2.68 s (`index` 422.94 kB, `de-data` 89.68 kB, `data-engineering` lesson chunk 15.31 kB, `data-engineering` QBank 62.33 kB)
