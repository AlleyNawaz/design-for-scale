# 24 Automated Testing Report

Date: 2026-12-27

## New tests

- `src/domain/__tests__/security-engineering.test.ts`: 4 tests
- `src/domain/__tests__/security-engineering-journeys.test.tsx`: 3 tests
- `npm run validate:securityengineering`: 2 files, 7 tests, passed

Coverage includes allowlists, encoding, SQL binding, sessions, uploads, insecure authentication, API denial, webhook rejection, certificates, threat model report, crypto notes, cloud findings, synthetic events, AI 2026 labels, architecture review labeling, and local progress.

## Existing gates

- `validate:lessons`: 135 / 160 published, 0 errors, 46 warnings
- `validate:qbank`: 290, 0 errors, 0 warnings, security 36
- `validate:assessment`: passed
- `validate:cases`: passed
- `validate:studio`: passed, 63 smoke tests
- `validate:practices`: passed
- `validate:collaboration`: passed
- `validate:knowledge`: passed
- `validate:platform`: passed
- `validate:workbench`: 21 / 21
- `validate:sreops`: 6 / 6
- `validate:dataplatform`: 15 / 15
- `validate:aiengineering`: 9 / 9
- `validate:cloudnative`: 10 / 10
- `typecheck`: 0 errors
- `lint`: 0 errors
- `test:examples`: 181 / 181
- `npm test`: 77 / 77 files, 383 / 383 tests, 22.62 s
- `build`: passed
- `smoke:dist`: 0 errors, 140 assets

`npm test` was run alone after the validators. The Question Bank count expectation in `src/__tests__/app.test.tsx` is `290 / 10,200` because 12 security answers were added. Tests were not weakened. Live browser QA was not run.
