# 23 Testing Results

- Date: 2026-12-26
- Environment: local Node, Vitest, and jsdom
- Browser automation: no Playwright binary. A Brave headless dump of the production preview homepage showed `Open Project Studio`. Interactive studio clicks were verified in jsdom journeys, not in a live browser session.

## Commands

| Command | Result |
| --- | --- |
| `npm run validate:studio` | Passed. 9 metadata tests and 13 starter smoke tests. |
| `npm run validate:cases` | Passed |
| `npm run validate:lessons` | 135 published, 0 errors, 48 warnings |
| `npm run validate:qbank` | 231 questions, 0 errors |
| `npm run validate:assessment` | 0 errors |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run test:examples` | 131 passed, 0 failed |
| `npm test` | 57 files, 266 tests passed |
| `npm run build` | Passed. `index` 690.47 kB, gzip 205.64 kB. `studio-projects-data` 106.96 kB, gzip 29.48 kB |
| `npm run smoke:dist` | 0 errors, 4 required files, 115 assets |

## Studio tests

`src/domain/__tests__/studio-projects.test.ts` covers metadata, publication, filters, unique phase journeys, search, starter files, completion gate, and portfolio-store preservation.

`src/domain/__tests__/studio-journeys.test.tsx` covers Journeys A through F, plus draft refusal and related exercise listing.

Acceptance tests for unimplemented starters are intentionally excluded from CI. They fail until a learner implements the core operations.

One earlier full-suite run timed out on the Step 32 case Journey A under load. The case journey now uses a 15 second timeout, matching the assessment lesson journey. The final suite passed.
