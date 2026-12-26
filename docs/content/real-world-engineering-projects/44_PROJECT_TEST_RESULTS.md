# Actual Verification & Test Results

All commands executed cleanly (exit `0`):
- Dash scan (20 Step 22 files + QBank): **0 hits**
- `npm run validate:lessons`: **135 / 160 published (`25` `not_started`), 0 errors**
- `npm run validate:qbank`: **219 total (`38` with code, `2` diagrams), 0 errors**
- `npm run typecheck`: **0 errors**
- `npm run lint`: **0 errors / warnings**
- `npm run test:examples`: **115 / 115 passed (`523.68 ms`, 207 modules)**
- Vitest: **43 / 43 files, 166 / 166 tests passed (`9.25 s`)**
- `npm run build`: **built in `3.00 s`** (`rwe-projects-data` `99.83 kB`, `index` `447.20 kB`).
