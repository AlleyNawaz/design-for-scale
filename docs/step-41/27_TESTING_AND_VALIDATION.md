# 27 Testing and Validation

Date: 2026-12-27

## New tests

- `src/domain/__tests__/ai-engineering.test.ts`: 6 tests
- `src/domain/__tests__/ai-engineering-journeys.test.tsx`: 3 tests
- `npm run validate:aiengineering`: 2 files, 9 tests, passed

Coverage includes token budget, similarity, vector ranking, retrieval metrics, chunking, RAG context, prompt validation, agent termination, tool schema, inference queue, GPU and KV estimates, quantization, cost, cache, evaluation, telemetry, allowlist access control, and local progress.

## Existing gates

- `validate:lessons`: 135 / 160 published, 0 errors, 46 warnings
- `validate:qbank`: 266, 0 errors, 0 warnings
- `validate:assessment`: passed
- `validate:cases`: passed
- `validate:studio`: passed, 38 smoke tests
- `validate:practices`: passed
- `validate:collaboration`: passed
- `validate:knowledge`: passed
- `validate:platform`: passed
- `validate:workbench`: 21 / 21
- `validate:sreops`: 6 / 6
- `validate:dataplatform`: 15 / 15
- `validate:aiengineering`: 9 / 9
- `typecheck`: 0 errors
- `lint`: 0 errors
- `test:examples`: 156 / 156
- `npm test`: 73 / 73 files, 366 / 366 tests, 31.18 s
- `build`: index 754.31 kB, gzip 223.22 kB, `ai-engineering-view` 50.90 kB, gzip 15.78 kB
- `smoke:dist`: 0 errors, 135 assets

`npm test` was run alone. Tests were not weakened. Live browser QA was not run. No model, GPU, or vector database was executed.
