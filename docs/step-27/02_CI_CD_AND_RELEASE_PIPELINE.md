# 02 CI CD AND RELEASE PIPELINE

.github/workflows/ci.yml (Node 22) runs npm ci, validate:lessons, validate:qbank, typecheck, lint, test:examples, test, build, and smoke:dist on every push/PR to main. Added .github/PULL_REQUEST_TEMPLATE.md.

- **Date:** 2026-12-26
- **Branch:** `main` (local commits only, not pushed)
