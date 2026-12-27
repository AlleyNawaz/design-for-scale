# Step 56 Backend Testing and Verification

## Module

The testing module builds on Step 52 and LES-053. It covers unit tests, integration tests, API tests, contract tests, database integration tests, authentication tests, authorization tests, concurrency tests, load tests, stress tests, soak tests, failure injection, queue testing, transaction testing, migration testing, test fixtures, test containers, mocking external dependencies, and end-to-end testing.

A mocked store cannot prove a unique constraint. An authorization test should request another user invoice and expect 404 or 403. A duplicate payment key, a pool timeout, an expired token, a tenant mismatch, a dead-lettered job, and a destructive migration each need a negative test.

Load, stress, and soak results must name the environment. This course does not load-test a shared production service.

## Laboratories

The route laboratories themselves have engine tests and journey tests. `npm run validate:backendengineering` runs `src/domain/__tests__/backend-engineering.test.ts` and `src/domain/__tests__/backend-engineering-journeys.test.tsx`.

Studio starters include smoke tests and acceptance tests. Acceptance tests fail with `NOT_IMPLEMENTED: run` until the learner implements the starter.

## Limits

The web app does not execute learner Studio code. The testing route remains the general testing reference. No real test-container database was started for Step 56 teaching.
