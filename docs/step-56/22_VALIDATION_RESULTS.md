# Step 56 Validation Results

Validation date: 2026-12-27. Commands were executed in this repository after the Step 56 implementation. Unrun checks are named as unrun.

## Executed

- `npm run validate:lessons`: 135 of 160 published, 0 errors, 46 warnings
- `npm run validate:qbank`: 747 questions, 0 errors, 0 warnings. Beginner 146, intermediate 309, advanced 208, expert 84. Code examples 75. Diagrams 7
- `npm run validate:assessment`: 135 published lessons, 274 quiz items, 12 applied, 0 errors
- `npm run validate:cases`: 5 of 5 passed
- `npm run validate:studio`: 9 tests and 273 smoke checks, passed
- Remaining CI validators from practices through frontend engineering passed, including `validate:frontendengineering` 12 of 12, `validate:mobileengineering` 17 of 17, and `validate:softwarearchitecture` 13 of 13
- `npm run validate:backendengineering`: 2 files, 9 tests, passed
- `npm run typecheck`: 0 errors
- `npm run lint`: 0 errors
- `npm run test:examples`: 391 of 391 passed
- `npm test`: 102 files, 542 tests, passed. Duration 22.98s
- `npm run build`: passed. Index 1203.69 kB, gzip 320.61 kB. `backend-engineering-view` 132.33 kB, gzip 41.74 kB
- `npm run smoke:dist`: required files 4, assets 162, 0 errors

Live counts confirmed from catalog files, validators, and a Vite SSR loader: published lessons 135, learning paths 140, published cases 181, all cases 182, Studio projects 270, Question Bank 747. Draft case `ecs-draft-video-pipeline` stays unpublished. Draft Studio project `stu-draft-video-pipeline` stays unpublished.

A starter acceptance run for `be-task-api` failed 3 tests with `NOT_IMPLEMENTED: run`, which is the expected scaffold state.

`validate:studio` and `test:examples` printed an expected SQLite CHECK message while still passing.

The production build warned that some chunks exceed 500 kB. That warning is existing and was not treated as a failed build. The build also warned that real-world project modules are both dynamically and statically imported.

Subject counts after this step that changed with backend items: web-backend 51, api-design 50, security 66, dbms-sql 32, distributed-systems 68, high-level-design 50, low-level-design 37, programming-languages 46, cloud-devops 48, sre 38.

## Not executed

- Live browser, mobile screenshot, and screen-reader QA. Playwright is not a project dependency.
- A real database, Redis, queue, identity provider, payment processor, or cloud deploy
- Host execution of learner backend code
- Java, Python, Go, or Rust framework execution for the comparison modules
- A real Docker, Kubernetes, or production migration
- Unauthorized API security testing

`validate:lessons` still reports 46 existing warnings, including mechanics warnings on LES-079, LES-081, LES-083, and LES-085. Those warnings were not introduced as Step 56 lesson records.
