# Step 57 Validation Results

Validation date: 2026-12-27. Commands were executed in this repository after the Step 57 implementation. Unrun checks are named as unrun.

## Executed

- `npm run validate:lessons`: 135 of 160 published, 0 errors, 46 warnings
- `npm run validate:qbank`: 807 questions, 0 errors, 0 warnings. Beginner 159, intermediate 333, advanced 225, expert 90. Code examples 78. Diagrams 7
- `npm run validate:assessment`: 135 published lessons, 274 quiz items, 12 applied, 0 errors
- `npm run validate:cases`: 5 of 5 passed
- `npm run validate:studio`: 9 tests and 294 smoke checks, passed
- Remaining CI validators from practices through backend engineering passed, including `validate:backendengineering` 9 of 9, `validate:frontendengineering` 12 of 12, and `validate:algorithmengineering` 12 of 12
- `npm run validate:mathematics`: 2 files, 10 tests, passed
- `npm run typecheck`: 0 errors
- `npm run lint`: 0 errors
- `npm run test:examples`: 412 of 412 passed
- `npm test`: 104 files, 552 tests, passed. Duration 22.15s
- `npm run build`: passed. Index 1251.55 kB, gzip 333.10 kB. `mathematics-engineering-view` 103.11 kB, gzip 33.38 kB
- `npm run smoke:dist`: required files 4, assets 164, 0 errors

Live counts confirmed from catalog files and a Vite SSR loader: published lessons 135, learning paths 150, published cases 193, all cases 194, Studio projects 291, Question Bank 807. Draft case `ecs-draft-video-pipeline` stays unpublished. Draft Studio project `stu-draft-video-pipeline` stays unpublished.

A starter acceptance run for `math-truth-table` failed 3 tests with `NOT_IMPLEMENTED: run`, which is the expected scaffold state.

`validate:studio` and `test:examples` printed an expected SQLite CHECK message while still passing.

The production build warned that some chunks exceed 500 kB. That warning is existing and was not treated as a failed build. The build also warned that real-world project modules are both dynamically and statically imported.

The first `npm test` run failed the Question Bank depth gate on `dsa-0040`, `net-0047`, `sec-0071`, `ai-0035`, `ai-0036`, and `sre-0042`. Those answers were deepened. The later `npm test` run passed.

Independent recalculation matched birthday `0.5072972343239857`, biased entropy `0.4689955935892812`, Bayes posterior `0.16666666666666669`, RSA cipher `2790` and recovery `65`, Diffie-Hellman shared secret `2`, `gcd(48,18) = 6`, inverse of 7 modulo 26 equal to 15, `C(10,3) = 120`, `P(10,3) = 720`, matrix product `[[19,22],[43,50]]`, Gaussian solution `x = 1.4` and `y = 2.2`, password space `308915776`, `0.1 + 0.2 = 0.30000000000000004`, merge cost 64 at n = 16, z score 2, and `floor(log2 1048576) = 20`.

## Not executed

- Live browser, mobile screenshot, and screen-reader QA. Playwright is not a project dependency.
- A computer-algebra system, a production cryptographic library, or a SAT competition solver
- Host execution of learner Studio code
- A real network capture, live certificate authority, or production hash measurement

`validate:lessons` still reports 46 existing warnings. Those warnings were not introduced as Step 57 lesson records.

## Closeout reconfirm

After the documentation drafts, the closeout reconfirmed `validate:lessons` 135 of 160 with 0 errors and 46 warnings, `validate:qbank` 807 with 0 errors and 0 warnings, `validate:assessment` 135 published lessons and 0 errors, `validate:cases` 5 of 5, and `validate:mathematics` 2 files and 10 tests. HEAD remained `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`.
