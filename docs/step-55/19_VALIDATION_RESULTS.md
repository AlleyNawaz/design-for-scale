# Step 55 Validation Results

Validation date: 2026-12-27. Commands were executed in this repository after the module, laboratory, case, and Studio deepening pass. Unrun checks are named as unrun.

## Executed

- `npm run validate:lessons`: 135 of 160 published, 0 errors, 46 warnings
- `npm run validate:qbank`: 687 questions, 0 errors, 0 warnings. Beginner 134, intermediate 286, advanced 191, expert 76. Code examples 67
- `npm run validate:assessment`: 135 published lessons, 274 quiz items, 12 applied, 0 errors
- `npm run validate:cases`: 5 of 5 passed
- `npm run validate:studio`: 9 tests and 255 smoke checks, passed
- Remaining CI validators from practices through mobile engineering passed
- `npm run validate:frontendengineering`: 2 files, 12 tests, passed
- `npm run typecheck`: 0 errors
- `npm run lint`: 0 errors
- `npm run test:examples`: 373 of 373 passed
- `npm test`: 100 files, 533 tests, passed. Duration 27.56s
- `npm run build`: passed. Index 1164.53 kB, gzip 311.86 kB. `frontend-engineering-view` 120.47 kB, gzip 39.16 kB
- `npm run smoke:dist`: 160 assets, 0 errors

Live counts confirmed from catalog files and validators: published lessons 135, learning paths 130, published cases 169, Studio projects 252, Question Bank 687. Draft case `ecs-draft-video-pipeline` stays unpublished.

A starter acceptance run for `frontend-portfolio` failed with `NOT_IMPLEMENTED: run`, which is the expected scaffold state.

`validate:studio` and `test:examples` printed an expected SQLite CHECK message while still passing.

The production build warned that some chunks exceed 500 kB. That warning is existing and was not treated as a failed build.

## Not executed

- Live browser, mobile screenshot, and screen-reader QA. Playwright is not a project dependency.
- A real browser engine, Lighthouse run, or Core Web Vitals measurement
- Host execution of learner JavaScript
- Registration of a service worker on the production origin
- Unauthorized website security testing

`validate:lessons` still reports 46 existing warnings, including mechanics warnings on LES-076, LES-077, and LES-078. Those warnings were not introduced as Step 55 lesson records.
