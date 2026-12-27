# Step 52 Automation Framework

## What this step automates

Step 52 automates validation of the teaching platform. It does not install Playwright, Cypress, Selenium, k6, JMeter, or Locust. Those tools are explained in the curriculum. This repository continues to use Vitest, Testing Library, Node `node:test`, typecheck, lint, and the existing validators.

## Validator

`npm run validate:testingengineering` runs:

- `src/domain/__tests__/testing-engineering.test.ts`
- `src/domain/__tests__/testing-engineering-journeys.test.tsx`

CI in `.github/workflows/ci.yml` runs that validator after `validate:distributed`.

## Engine checks

The engine tests cover:

- Registration classification and password boundaries
- Unit outcomes for correct and defective `clampScore` implementations
- Payment doubles and injected failure
- Mock API pagination, auth, idempotency, timeout, and blocked external URLs
- Coverage percentages and mutation detection
- Flaky scenarios, simulated load percentiles, and distributed duplicate handling
- Accessibility remaining defects and deterministic strategy gates
- Twenty course modules

## Journey checks

The journey tests open the Testing route, confirm the educational execution label, and run design, API, mutation, and distributed laboratories.

## Example and Studio checks

`npm run test:examples` runs existing example projects plus every Studio starter smoke test, including the 20 new `testing-*` starters.

`npm run validate:studio` checks Project Studio records and starter smoke tests. Acceptance tests for the new starters fail until a learner implements `run` and `inspect`. Smoke tests only confirm the starter factory exists.

## Platform checks reused

Step 52 did not replace the existing quality gates. Lessons, Question Bank, cases, assessment, practices, collaboration, knowledge, platform, workbench, SRE, data platform, AI, cloud, security, networking, operating systems, database, language, algorithms, hardware, and distributed validators still run.

## What automation does not claim

- No live browser farm
- No measured load benchmark
- No host execution of learner code
- No unauthorized security scan
- No production cluster or production database
- No account sync
