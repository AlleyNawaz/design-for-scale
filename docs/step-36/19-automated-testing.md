# 19 Automated Testing

- Date: 2026-12-26

Journeys A through G are in `src/domain/__tests__/knowledge-journeys.test.tsx`. All 7 passed.

Domain checks for scheduling, export, recommendations, public-search isolation, and owner denial are in `src/domain/__tests__/knowledge.test.ts`. All 7 passed.

`npm run validate:knowledge` passed.

Full closeout verification:

- `validate:lessons`: 135 / 160 published, 0 errors, 46 warnings
- `validate:qbank`: 231, 0 errors
- `validate:assessment`: 0 errors
- `validate:cases`, `validate:studio`, `validate:practices`, `validate:collaboration`, `validate:knowledge`: passed
- `typecheck`: 0 errors
- `lint`: 0 errors
- `vitest`: 63 / 63 files, 302 / 302 tests
- `test:examples`: 136 / 136
- `build`: index 694.82 kB, gzip 206.79 kB
- `smoke:dist`: 0 errors

Journey F proves denial in the isolated repository and proves that a private note string is absent from public search. It does not prove live account isolation, because accounts are unwired.

Live browser QA was not run.
