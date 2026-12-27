# 24 Testing and Validation

Date: 2026-12-27

## New tests

- `src/domain/__tests__/data-platform.test.ts`: 12 tests
- `src/domain/__tests__/data-platform-journeys.test.tsx`: 3 tests
- `npm run validate:dataplatform`: 2 files, 15 tests, passed

Coverage includes ingestion throughput, skewed batch partitions, consumer lag, offsets, replay, delivery diagnosis, CDC apply, windowing, DAG order and retry, quality findings, lineage consumers, storage and educational cost, warehouse revenue, pipeline investigation, SQL expected rows against `sqlite3` 3.54.0, local persistence, streaming lab labeling, SQL evaluator labeling, and gated quality findings.

## Existing gates

- `validate:lessons`: 135 / 160 published, 0 errors, 46 warnings, 129 / 135 code verified, 137 exercises, 274 quizzes
- `validate:qbank`: 254, 0 errors, 0 warnings
- `validate:assessment`: passed
- `validate:cases`: passed
- `validate:studio`: passed, 28 smoke tests
- `validate:practices`: passed
- `validate:collaboration`: passed
- `validate:knowledge`: passed
- `validate:platform`: passed
- `validate:workbench`: 21 / 21
- `validate:sreops`: 6 / 6
- `validate:dataplatform`: 15 / 15
- `typecheck`: 0 errors
- `lint`: 0 errors
- `test:examples`: 146 / 146
- `npm test`: 71 / 71 files, 357 / 357 tests, 31.43 s
- `build`: `index` 735.83 kB, gzip 218.81 kB, `data-platform-view` 74.10 kB, gzip 23.41 kB
- `smoke:dist`: 0 errors, 133 assets

A first `npm test` run overlapped other validators and failed 18 UI journeys on timeouts. The isolated rerun passed 357 / 357. Tests were not weakened.

Live browser QA was not run. No browser automation tool was used in this session.
