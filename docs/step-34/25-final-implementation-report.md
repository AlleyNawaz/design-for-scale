# 25 Final Implementation Report

- Date: 2026-12-26
- Branch: `main`
- Push: not pushed
- Deploy: not deployed
- Next step: stopped after Step 34

## Verdict

Step 34 added a professional engineering practices path on top of existing published lessons. It deepened CRS-12 and release teaching, added a Practices hub with briefs, exercises, labeled simulations, and assessments, and reused Project Studio for four professional projects. It is not a real Git client, CI runner, or deployment system.

## 1. Existing content audit

See `00-existing-engineering-practices-audit.md`. Professional topics already existed, but CRS-12 was thin and practical exercises were missing.

## 2. Curriculum architecture changes

See `01-curriculum-architecture.md`. No new canonical lesson IDs. New path `path-professional-practices`. Practices IDs use `prc-` prefixes.

## 3. Lessons created

None. Canonical IDs were not invented.

## 4. Lessons improved

- `LES-051`: repository investigation mechanics and `ex-les051-2`
- `LES-052`: command contrasts, GitHub Flow, quiz items, conflict exercise
- `LES-053`: risk, smoke, contract, load, and security testing
- `LES-054`: lockfile, secrets, and post-deploy verification
- `LES-109`: post-rollout verification and abort or rollback

## 5. Git exercises

`prc-ex-git-fetch-pull`, `prc-ex-git-reset-revert`, `prc-as-git`, and the branching simulation.

## 6. Collaboration exercises

`prc-ex-branch-workflow`, `prc-ex-github-flow`, `prc-ex-collab-issue`, and the merge-conflict simulation.

## 7. Code review functionality

Fixture diff, blocking-finding selection, written review comment, rubric, and `prc-as-review`.

## 8. API engineering content

Canonical CRS-20 lessons plus spec review, design sequence, and `prc-as-api`.

## 9. Testing and debugging exercises

Risk-based test selection and four debugging sequences. Two briefing-only debugging shapes remain partial.

## 10. Refactoring exercises

Safe refactor sequence and debt-priority choice, plus `stu-legacy-api-refactor`.

## 11. Documentation improvements

README review, document-audience exercise, glossary terms, and studio report prompts.

## 12. Dependency management content

Audit exercise and `stu-dependency-audit`.

## 13. Release and CI/CD content

Release strategy exercise, canary model, CI gate exercise, repository CI reference, and two studio projects.

## 14. Security improvements

Lifecycle security exercise and links to CRS-29. No secrets are required in examples.

## 15. Professional project integrations

Four new studio projects and a workflow checklist on studio readers.

## 16. Workflow simulation capabilities

Seven labeled educational simulations. None performs real Git, CI, review posting, or deployment.

## 17. Accessibility findings

Controls are labeled and code blocks scroll. Live assistive-technology QA was not run.

## 18. Test results

See `23-validation-and-testing.md`. Validators, typecheck, lint, 275 Vitest tests, 136 example tests, build, and dist smoke passed.

## 19. Known limitations

See `24-known-limitations.md`.

## 20. Exact files changed

New:

- `docs/step-34/00` through `25`
- `scripts/validate-practices.mjs`
- `src/domain/practices/`
- `src/data/practices/`
- `src/components/practices/`
- `src/domain/__tests__/practices.test.ts`
- `src/domain/__tests__/practices-journeys.test.tsx`
- `src/data/studio-projects/practices.ts`
- `examples/studio-starters/ci-quality-gate/`
- `examples/studio-starters/safe-release/`
- `examples/studio-starters/legacy-api-refactor/`
- `examples/studio-starters/dependency-audit/`

Updated for Step 34:

- `package.json`
- `.github/workflows/ci.yml`
- `vite.config.ts`
- `CHANGELOG.md`
- `docs/PROJECT_STATUS.md`
- `docs/ARCHITECTURE_DECISIONS.md`
- `docs/content/content-inventory.json`
- `src/App.tsx`
- `src/domain/search.ts`
- `src/domain/learning/catalog.ts`
- `src/data/lessons-v2/shards/software-eng.ts`
- `src/data/lessons-v2/shards/iac-deployments.ts`
- `src/data/lessons-v2/published-search-index.ts`
- `src/data/curriculum/glossary.ts`
- `src/data/studio-projects/index.ts`
- `src/components/studio/studio-project-reader.tsx`
- `src/components/shell/platform-nav.tsx`
- `src/components/shell/global-search-palette.tsx`
- `src/components/shell/error-boundary.tsx`
- `src/components/home/home-view.tsx`
- `src/components/curriculum/curriculum-view.tsx`
- `src/components/dashboard/dashboard-view.tsx`
- `scripts/validate-studio.mjs`
- `src/domain/__tests__/studio-projects.test.ts`

## Completion status

Completed: audit, path, lesson deepening, practices hub, simulations, studio projects, validation, journeys, docs.

Partial: live browser QA; two debugging scenarios taught without dedicated exercises; review-comment scoring is local and shallow.

Blocked: real Git execution, hosted CI for learners, production deploy, account sync, admin CMS.

Not implemented: browser IDE, forge integration, live advisory scanning.
