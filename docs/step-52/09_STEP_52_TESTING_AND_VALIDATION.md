# Step 52 Testing and Validation

Results from the local Step 52 run on 2026-12-27. The same commands were run again during closeout and produced the same counts.

## Commands

- `npm run validate:testingengineering`: 2 files, 9 tests, passed
- `npm run validate:qbank`: 495 items, 0 errors, 0 warnings
- `npm run validate:cases`: 5 tests, passed
- `npm run validate:studio`: 9 tests passed, 200 starter smoke tests passed, 0 failed
- `npm run validate:lessons`: 135/160, 0 errors, 46 warnings
- `npm run validate:assessment`: 135 lessons, 274 quizzes, 12 applied, 0 errors
- `npm run validate:practices`: 4/4
- `npm run validate:collaboration`: 9/9
- `npm run validate:knowledge`: 7/7
- `npm run validate:platform`: 13/13
- `npm run validate:workbench`: 21/21
- `npm run validate:sreops`: 6/6
- `npm run validate:dataplatform`: 15/15
- `npm run validate:aiengineering`: 9/9
- `npm run validate:cloudnative`: 10/10
- `npm run validate:securityengineering`: 7/7
- `npm run validate:networking`: 29/29
- `npm run validate:operatingsystems`: 11/11
- `npm run validate:databaseengineering`: 13/13
- `npm run validate:languageengineering`: 10/10
- `npm run validate:algorithmengineering`: 12/12
- `npm run validate:hardware`: 9/9
- `npm run validate:distributed`: 15/15
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test:examples`: 318/318
- `npm test` alone: 94/94 files, 491/491 tests
- `npm run build`: passed. `index` 1065.03 kB, gzip 290.51 kB. `testing-engineering-view` 104.16 kB, gzip 31.75 kB
- `npm run smoke:dist`: 154 assets, 0 errors

`validate:studio` and `test:examples` printed an expected SQLite CHECK message while still passing.

Live counts confirmed after that run: published cases 133, structured learning paths 98, published Studio projects 197, Question Bank 495.

## Engine coverage

`validate:testingengineering` checks registration boundaries, unit outcomes, doubles, mock API behavior, coverage, mutation detection, flakes, simulated load, distributed duplicates, accessibility defects, strategy gates, and the Testing route journeys.

## Fixes during validation

- Question Bank shard imports of the new testing items were changed to a relative `.ts` path so `validate:qbank` can load them under Node.
- The mutation engine negative-total check no longer compares a mutant id that already returned earlier.
- `src/__tests__/app.test.tsx` now expects `495 / 10,200`.

## Browser QA

Live browser QA was not run. Playwright is not a project dependency. Journey coverage is Vitest and Testing Library only.
