# 22 Testing and Validation

Date: 2026-12-27

## New tests

- `src/domain/__tests__/sre-ops.test.ts`: 5 tests
- `src/domain/__tests__/sre-ops-journeys.test.tsx`: 1 test
- `npm run validate:sreops`: 2 files, 6 tests, passed

Coverage includes deterministic metrics, percentiles, log filters, trace relationships, SLO and error budget, burn math reuse, alerts, health, query subset, incident gates, runbooks, communication, on-call order, capacity estimate, deployment comparison, and local persistence.

## Existing gates

- `validate:lessons`: 135 / 160 published, 0 errors, 46 warnings
- `validate:qbank`: 242, 0 errors, 0 warnings
- `validate:assessment`: passed
- `validate:cases`: passed
- `validate:studio`: passed
- `validate:practices`: passed
- `validate:collaboration`: passed
- `validate:knowledge`: passed
- `validate:platform`: passed
- `validate:workbench`: 21 / 21
- `validate:sreops`: 6 / 6
- `typecheck`: 0 errors
- `lint`: 0 errors
- `test:examples`: 136 / 136
- `npm test`: 69 / 69 files, 342 / 342 tests
- `build`: `index` 724.78 kB, gzip 215.96 kB, `sre-ops-view` 85.63 kB
- `smoke:dist`: 0 errors, 131 assets

Live browser QA was not run. No browser automation tool was available in this session.
