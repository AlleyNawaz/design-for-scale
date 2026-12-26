# 01 Curriculum Architecture

- Date: 2026-12-26
- Decision: deepen existing published lessons and add a Professional Practices hub. Do not invent new canonical lesson IDs.

## Learning structure

The professional engineering path is `path-professional-practices`. It composes published courses only:

1. `CRS-12` SDLC, Git, testing, CI/CD, SemVer, and technical debt.
2. `CRS-10` code quality, SOLID, smells, and safe refactoring.
3. `CRS-20` API contracts, pagination, OpenAPI, idempotency, and rate limits.
4. `CRS-27` infrastructure change, GitOps, and deployment strategies.
5. `CRS-29` application security across the delivery lifecycle.
6. `CRS-39` RFCs, ADRs, review leadership, and professional disagreement.

`path-software-eng` remains. It still covers programming practice through CRS-12. The new path is the professional contribution path: understand a repository, change it safely, review it, test it, document it, and release it.

## Topic to canonical lesson map

| Topic | Canonical lessons | Practices hub role |
| --- | --- | --- |
| Codebase navigation | `LES-005`, `LES-051`, `LES-052` | Investigation checklist and request-trace exercise |
| Git and version control | `LES-052` | Command-contrast drills, recovery, honest DAG simulation |
| Branching and collaboration | `LES-052` | Workflow comparison and conflict exercise |
| Code quality | `LES-045`, `LES-046`, `LES-047` | Before-and-after reading, no second SOLID lesson |
| Code review | `LES-052`, `LES-159` | Diff inspection and comment rubric |
| Testing | `LES-018`, `LES-053` | Risk-based test selection exercise |
| API engineering | `LES-084`, `LES-085`, `LES-086` | Spec review and contract exercise |
| Documentation | `LES-158` | Audience and accuracy review |
| Debugging | `LES-041`, `LES-099`, `LES-111`, `LES-112` | Hypothesis scenarios |
| Refactoring and debt | `LES-047`, `LES-054`, `LES-159` | Behavior-preserving improvement |
| Dependencies | `LES-054`, `LES-118` | Lockfile and advisory audit |
| Build and release | `LES-054`, `LES-109` | Strategy and failure drill |
| CI/CD | `LES-054` | Quality-gate simulation labeled as educational |
| Engineering security | `LES-114`, `LES-115`, `LES-116`, `LES-118` | Secrets, logs, and review checks |
| Team communication | `LES-051`, `LES-159`, `LES-160` | Issue, PR, and incident-update writing |
| Decision-making | `LES-158`, `LES-160` | Constrained database-choice exercise |
| Maintenance | `LES-054`, `LES-132`, `LES-159` | Debt risk classification |

## Surfaces

- Curriculum lessons remain the canonical explanations.
- Professional Practices is a hub of teaching briefs, exercises, labeled simulations, and assessments. Completing an exercise does not mark a lesson complete and does not invent mastery.
- Project Studio remains the only long-form project system. Step 34 adds professional studio projects and a workflow checklist on existing studio projects.
- Existing Git labs stay linked from `LES-052`. New simulations must say they do not modify a real repository, CI pipeline, or deployment.

## Progress and privacy

- Lesson progress stays in `dfs-learning-v2`.
- Studio progress stays in `dfs-projects-portfolio-v1`.
- Practices exercise progress uses `dfs-practices-v1` in this browser.
- No account wall. No fabricated activity.

## Publication rules

- Published lesson count stays 135.
- `LES-133` through `LES-157` stay unpublished.
- New studio projects use `stu-` IDs and the Step 33 validator.
- Practices IDs use `prc-` prefixes and are not lesson IDs.
