# Studio Starter Validation

Each of the 14 language starters has `starter.mjs`, `smoke.test.mjs`, `acceptance.test.mjs`, and `README.md`.

## Smoke

`validate:studio` and `test:examples` ran starter smoke tests. The combined example suite reported 237 passes and 0 failures. Studio validation reported 119 smoke passes and 0 failures. One historical sqlite CHECK message appeared and did not fail the suite.

## Acceptance

Acceptance tests describe the finished project. They are expected to fail on the incomplete starter. This report does not claim that learners completed those projects.

## Export names

Starters export factories such as `createTokenizer` and `createBytecodeVm`. Smoke tests check that the factory returns the documented local model.
