# Step 52 Testing Lab Architecture

Simulation logic lives in `src/domain/testing-engineering/`. Presentation lives in `src/components/testing-engineering/testing-engineering-view.tsx`. Engines are deterministic. Labels state that each laboratory is an educational simulation. The laboratories do not execute learner code on the host, open arbitrary URLs, scan external systems, or report measured production load.

Existing Step 19 labs and `src/domain/testing-sim-engines.ts` remain. The new laboratories reuse boundary, decision-table, mutation-score, load, percentile, contrast, risk, and strategy helpers where those helpers already exist.

## Laboratories

### A. Test case design workbench

The learner enters a requirement. `generateRegistrationScenarios` lists registration scenarios. `passwordBoundaries` returns 7, 8, 9, 36, 63, 64, and 65 from the Step 19 helper. `classifyRegistration` reports the equivalence class for email, password, confirm, duplicates, missing fields, and invalid types. `shippingDecisionTable` shows a member and cart decision.

### B. Unit testing playground

The learner chooses a `clampScore` input, an expected result, and one of three controlled implementations: correct, missing lower bound, or off-by-one upper. The playground compares expected and actual results. It does not run arbitrary learner source.

### C. Mocking and dependency testing lab

`createPaymentDouble` models a real in-process charger, a stub, a mock, a spy, and a fake ledger. Failure injection changes the result. The learner inspects source, success, charge id, and call count.

### D. API testing laboratory

`handleMockApi` serves `/items`, `/secure`, and `/payments` in process. External URLs return 400. The lab covers pagination, missing and wrong tokens, the learner token, invalid amounts, idempotent replay, and a short timeout that returns 504. No API keys are required.

### E. Coverage explorer

`measureCoverage` runs a sample age classifier and reports statement, branch, condition, and function percentages plus uncovered branches. The note states that coverage shows what ran and does not prove assertions checked the result.

### F. Mutation testing laboratory

`runMutationLab` applies mutants that change `>=` to `>`, drop validation, flip a return, reverse a condition, or drop an error check. The weak suite and the boundary suite produce different mutation scores.

### G. Flaky test simulator

`runFlakyScenario` models timing, shared state, race, randomness, selector, and external-dependency flakes. The learner can apply a fix and advance attempts. Seed 52 keeps random cases reproducible.

### H. Load testing workbench

The learner configures concurrent users, request rate, latency, error probability, capacity, and duration. Seed 52 keeps the run reproducible. The report is labeled simulated and is not a benchmark. Average, p50, p95, p99, throughput, and errors are shown.

### I. Distributed failure testing lab

`createDistLab` models api, worker, and store nodes in one process. The learner can fail the worker, delay a message, partition, queue a duplicate, time out with retry, process `msg-1`, and recover. A duplicate delivery is applied once.

### J. Accessibility testing lab

A sample form starts with missing label, weak contrast, a keyboard trap, skipped heading, empty alternative text, and hidden focus. `auditSampleInterface` lists remaining defects and a WCAG contrast ratio.

### K. Test strategy builder

The learner names an application and toggles payment, public API, browser UI, database, distributed, and regulated flags. `buildTestStrategy` returns risks, levels, types, automation notes, environments, gates, and release criteria. The guidance is a deterministic checklist, not an unexplained score.

## Reset and persistence

Mock API state and flaky shared state reset in tests. Route evidence is stored in `dfs-testing-engineering-v1`. Curriculum and search can open the Labs `qa` track through `openTestingLabs`. Search hits with id prefix `qalab:` call that opener.
