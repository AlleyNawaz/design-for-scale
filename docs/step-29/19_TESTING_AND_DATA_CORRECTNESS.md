# 19 TESTING AND DATA CORRECTNESS

- **Date:** 2026-12-26

## Commands and results

- `npm run typecheck`: 0 errors
- `npm run lint`: 0 errors
- `npm test`: 50 files, 206 tests, 18.83 s
- `src/domain/learning/__tests__/learning-engines.test.ts`: 21 tests
- `src/__tests__/app.test.tsx`: 12 tests, including two dashboard journeys
- `npm run validate:lessons`: 135 / 160 published, 0 errors
- `npm run validate:qbank`: 231, 0 errors
- `npm run build`: 4.43 s
- `npm run smoke:dist`: 0 errors

## Hand-calculated fixtures

Progress test: 3 published lessons, 1 completed, unpublished completion ignored, expected 33.3%.
Goal test: 1 published completion of target 2, expected 50%.
Quiz test: latest score 100 after a later 100% attempt.

## Edge cases covered in unit tests

No activity, unpublished lessons, duplicate catalog rows, reconstructed legacy quiz aggregates, invalid activity timestamps, duplicate activity IDs, timezone-pinned streaks, invalid goal dates, session clamp.

## Not executed

Live two-account isolation, live browser journeys, and live database retrieval.
