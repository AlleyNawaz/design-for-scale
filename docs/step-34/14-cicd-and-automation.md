# 14 CI/CD and Automation

- Date: 2026-12-26

## Real workflow

This repository CI is `.github/workflows/ci.yml`. It runs `npm ci`, lesson and content validators including `validate:practices`, typecheck, lint, example tests, Vitest, build, and dist smoke.

That file is a real quality gate for this SPA. It is not a learner deployment pipeline.

## Educational examples

The `cicd` briefing includes a labeled educational pull-request sketch. The sketch is not executed by the practices hub.

Exercise `prc-ex-cicd-gates` asks the learner to order lockfile install, lint, typecheck, tests, build, and gated deploy. Simulation `prc-sim-cicd` toggles lint and test results in a model. Studio project `stu-ci-quality-gate` implements a local fail-fast walker.

None of these run GitHub Actions or publish an artifact.
