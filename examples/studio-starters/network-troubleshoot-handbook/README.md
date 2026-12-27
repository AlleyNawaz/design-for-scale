# network-troubleshoot-handbook starter

This folder is a starter scaffold for the Project Studio networking engineering project.

The web app does not run this code. Run it locally with Node.js 22 or newer.

```bash
node --test examples/studio-starters/network-troubleshoot-handbook/smoke.test.mjs
node --test examples/studio-starters/network-troubleshoot-handbook/acceptance.test.mjs
```

Smoke tests pass on the starter. Acceptance tests fail until you implement validation, a deterministic result, and a trace.

This is an educational in-memory model. It does not send packets, query live DNS, or probe external hosts.
