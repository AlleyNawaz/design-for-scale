# CI quality gate starter

This folder is a starter scaffold for `stu-ci-quality-gate`.

The web app does not run this code. Run it locally with Node.js 22 or newer.

```bash
node --test examples/studio-starters/ci-quality-gate/smoke.test.mjs
node --test examples/studio-starters/ci-quality-gate/acceptance.test.mjs
```

Smoke tests pass on the starter. Acceptance tests fail until you implement `run`.

This is an educational in-memory gate. It does not execute GitHub Actions or deploy the application.
