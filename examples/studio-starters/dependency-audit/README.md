# Dependency audit starter

This folder is a starter scaffold for `stu-dependency-audit`.

The web app does not run this code. Run it locally with Node.js 22 or newer.

```bash
node --test examples/studio-starters/dependency-audit/smoke.test.mjs
node --test examples/studio-starters/dependency-audit/acceptance.test.mjs
```

Smoke tests pass on the starter. Acceptance tests fail until you implement `auditDependencies`.

The fixtures are synthetic. Do not paste real secrets or private advisory tokens into this project.
