# CI Integration

`.github/workflows/ci.yml` runs `npm run validate:languageengineering` after `validate:databaseengineering`.

## Local CI-equivalent checks

The local run executed the workflow validators, typecheck, lint, examples, tests, build, and smoke. Those local results are recorded in `26_TESTING_AND_VALIDATION.md`.

## Remote CI

This work was not pushed. A GitHub Actions run was not observed. Local success is not evidence that remote CI Quality Gates passed.
