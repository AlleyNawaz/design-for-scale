# 24 Testing and Validation

- Date: 2026-12-27
- Branch: `main`
- HEAD: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`
- Command source: `package.json`

## Commands run

```bash
npm run validate:lessons
npm run validate:qbank
npm run validate:assessment
npm run validate:cases
npm run validate:studio
npm run validate:practices
npm run validate:collaboration
npm run validate:knowledge
npm run validate:platform
npm run validate:workbench
npm run typecheck
npm run lint
npm run test:examples
npm test
npm run build
npm run smoke:dist
```

The chain exited 0.

## Results

- `validate:lessons`: `135 / 160` published, `0` errors, `46` warnings
- `validate:qbank`: `231`, `0` errors
- `validate:assessment`: `0` errors
- `validate:cases`: passed
- `validate:studio`: passed
- `validate:practices`: passed
- `validate:collaboration`: passed
- `validate:knowledge`: passed
- `validate:platform`: passed
- `validate:workbench`: `2` files, `21` tests passed
- `typecheck`: `0` errors
- `lint`: `0` errors
- `test:examples`: `136 / 136`
- `vitest`: `67 / 67` files, `336 / 336` tests
- `build`: `index` `723.94 kB`, gzip `215.80 kB`. `simulate-view` `56.28 kB`, gzip `17.54 kB`. `playground-view` `68.92 kB`
- `smoke:dist`: `4` files, `128` assets, `0` errors

`validate:lessons` refreshed `docs/content/content-inventory.json` `generatedAt` to `2026-12-27`. Lesson counts were unchanged.

## Workbench tests

`src/domain/__tests__/workbench.test.ts` covers:

- Component library completeness checks
- Connection rejection for self-loops, client-bound edges, and public SQL
- Cache configuration ranges
- Deterministic request replay
- Sequential latency and parallel critical path
- Gateway authentication failure
- Little's Law theoretical capacity
- Deterministic cache workload
- Replica read capacity and stale reads
- Queue consumer cap by partition count and lag
- Quorum and partition wording, including the statement that the model is not Raft
- Failure injection replay and recovery
- Public database security finding and the architecture-review disclaimer
- Two-sided architecture comparisons
- JSON round-trip, invalid import, and unsafe markup rejection
- Challenge explanations
- Studio and case reference labels
- A 40-node architecture replay
- Retry load on an unhealthy dependency

`src/domain/__tests__/workbench-journeys.test.tsx` opens the existing Playground, keeps the `Architecture topology canvas` region, opens the Simulate tab, and opens the list view.

Existing Playground tests in `src/__tests__/app.test.tsx` still passed, including topology canvas, capacity estimator, and Break-it restore.

## What the automated tests do not cover

- Live browser, real-device, and screen-reader QA were not run.
- Studio and case reader buttons are wired in `src/App.tsx`. There is no journey test that clicks those buttons.
- Account ownership and cross-device sync cannot be tested because accounts are unwired.
- PNG export is absent, so it is not tested.
- Version save and restore are implemented in the local store. The workbench tests do not exercise localStorage history restore.

## Simulation boundary

All simulator tests use deterministic inputs. They check educational models. They do not run PostgreSQL, Kafka, Raft, or real infrastructure.
