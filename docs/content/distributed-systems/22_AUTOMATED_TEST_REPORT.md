# 22. Automated Test Report

All checks executed and passed (exit code `0`):
- `npm run typecheck`: **0 errors**
- `npm run lint`: **0 errors, 0 warnings**
- `npm test` (Vitest): **16 / 16 test files, 66 / 66 tests passed**
  - Includes `ds-sim-engines.test.ts` (8 tests), `ds-labs.test.tsx` (6 tests), `ds-reference-search.test.ts` (2 tests), `qbank.test.ts` (updated 77-item gate), and `app.test.tsx` (10 integration tests).
- `npm run test:examples` (`node --test`): **36 / 36 tests passed, 0 failed (`216.27 ms`)**.
- `npm run build` (Vite): **clean build in `2.41 s`, 0 warnings**.
