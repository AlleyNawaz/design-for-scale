# Testing and Responsive Verification Audit

Verified automated test results:
- Em/en dash scan (35 files): **0 hits**
- `npm run validate:lessons`: **135 / 160 published (`25` `not_started`), 0 errors**
- `npm run validate:qbank`: **207 total (`38` with code), 0 errors**
- `npm run typecheck`: **0 errors**
- `npm run lint`: **0 errors/warnings**
- `npm run test:examples`: **114 / 114 passed (`488.72 ms`, 206 modules)**
- Vitest: **41 / 41 files, 159 / 159 tests passed** (`sd-sim-engines.test.ts` verified `3/3` after fixing `1.095 TB` test expectation)
- `npm run build`: clean in **3.96 s** (`system-design-data` `282.41 kB`, `index` `446.22 kB`)

**Responsive QA caveat:** Live browser screenshot QA across 320px-1440px was **not executed** because no Chromium/Chrome/Playwright binary exists in this sandbox; layouts rely on responsive grids and jsdom tests.
