# Studio Starter Validation

Fifteen algorithm starters were added under `examples/studio-starters/algo-*`.

Each starter has `starter.mjs`, `smoke.test.mjs`, `acceptance.test.mjs`, and `README.md`.

`validate:studio` ran the Studio unit tests and 134 starter smoke tests, including the new algorithm starters. All passed.

`test:examples` ran 252 tests, including Studio smoke tests. All passed.

Acceptance tests describe the intended learner contract. The starters remain unimplemented until the learner completes them. The web app does not execute those solutions.
