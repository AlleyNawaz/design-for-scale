# read-replica-architecture starter

This folder is a starter scaffold for the Project Studio database engineering project.

The web app does not run this code. Run it locally with Node.js 22 or newer.

```bash
node --test examples/studio-starters/read-replica-architecture/smoke.test.mjs
node --test examples/studio-starters/read-replica-architecture/acceptance.test.mjs
```

Smoke tests pass on the starter. Acceptance tests fail until you implement validation, a deterministic result, and a trace.

This is an educational in-memory model. It does not connect a production database.
