# 19 Workflow Simulations

- Date: 2026-12-26

All simulations are educational models. None of them modifies a real repository, CI pipeline, forge, or production deployment.

| ID | Behavior | Honesty |
| --- | --- | --- |
| `prc-sim-git-branch` | In-memory branch, commit, private rebase, shared revert | Does not run Git |
| `prc-sim-merge-conflict` | Sample conflict markers and a chosen resolution | Does not edit a real file |
| `prc-sim-code-review` | Fixture review exercise | Comments stay in this browser |
| `prc-sim-cicd` | Lint and test toggles close or open a model gate | Does not run repository CI |
| `prc-sim-release` | Canary, injected errors, rollback of a model artifact | Does not deploy |
| `prc-sim-incident` | Ordered incident steps | Does not page on-call |
| `prc-sim-decision` | Compare keeping PostgreSQL with adding a second database | Does not approve spend |

The Git model starts at commit `c2` on shared `main`. A conflict appears only after both heads commit a timeout edit. Shared-main force-push is not offered. Revert on main is offered.
