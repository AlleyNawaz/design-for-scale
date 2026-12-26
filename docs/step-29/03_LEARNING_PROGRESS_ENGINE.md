# 03 LEARNING PROGRESS ENGINE

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/progress-engine.ts`

## Denominator

Published structured lessons only. Current catalog size is 135, matching `npm run validate:lessons`. Unpublished `LES-133` to `LES-157` are excluded. Duplicate catalog rows are ignored.

## Calculations

- Completed: published lesson with `progress.completed === true`
- In progress: published lesson with a record and `lastViewedAt`, not completed
- Not started: published lesson with no record
- Percent: `completed / published * 100`, rounded to 1 decimal
- Course progress uses the same rule inside each published course
- Unknown progress keys for deleted or unpublished IDs are ignored

## Edge cases covered by tests

- Empty learner: 0 completed, 0%
- Unpublished completion does not change the published percent
- Viewed incomplete lesson counts as in progress
- Duplicate catalog entries do not inflate the denominator

## Recalculation

The dashboard recomputes from the in-memory learning store after every progress change. No separate progress table is written.
