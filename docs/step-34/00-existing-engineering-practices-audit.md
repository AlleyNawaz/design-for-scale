# 00 Existing Engineering Practices Audit

- Date: 2026-12-26
- Branch: `main`
- HEAD at audit: `156b4e6`
- Scope: Steps 26 through 33, plus live source for professional engineering topics
- Method: inspect the live repository. Prior step reports were used only as a map.

## Verdict

Professional engineering topics already exist across CRS-12, CRS-10, CRS-20, CRS-27, CRS-29, CRS-39, Git labs, QA satellite labs, SE reference projects, and Project Studio. The material is not missing a course catalogue. It is missing depth, practical exercises, and a single path that takes a learner from Git basics to a reviewed, tested, and released change.

Step 34 should deepen canonical lessons, add honest workflow exercises, and reuse Project Studio. It should not invent new `LES-` IDs outside the approved 160-lesson catalogue, and it should not create a second project system.

## Platform constraints that shape Step 34

| Constraint | Live evidence |
| --- | --- |
| Canonical lesson IDs | `docs/curriculum/curriculum-data.json` and `npm run validate:lessons` accept only the approved `LES-001` to `LES-160` catalogue. Unpublished lessons remain `LES-133` through `LES-157`. |
| Publication | 135 of 160 structured lessons are published. Progress denominators must stay on published lessons only. |
| Lesson quality gate | `LV-16W` warns when `coreExplanation.mechanics` has fewer than 3 paragraphs. Quiz length must be at least 2. Em dashes and en dashes fail `LV-14`. |
| Learner progress | `dfs-learning-v2` stores lesson, quiz, and exercise progress. Studio progress lives on `dfs-projects-portfolio-v1`. Assessment progress is local. No account sync. |
| Execution | Practice coding and studio starters are honest non-execution in the web app. Learners run Node locally. There is no browser IDE. |
| Admin | There is no authenticated admin CMS. Content is authored as TypeScript modules and checked by CI. Step 28 auth remains unwired. |
| Routing | The SPA uses in-memory routes. There are no URL lesson routes. |
| Search | Search indexes published lessons, glossary, cases, studio projects, labs, and a large satellite corpus. |
| Mobile nav | Seven slots. Cases and Studio currently highlight Learn. A new surface should follow that pattern unless a slot is replaced. |

## Steps 26 through 33, as they affect practices learning

- Step 26 documented product maturity, testing strategy, admin absence, and search. It did not add a practices curriculum.
- Step 27 added changelog, dist smoke, and launch readiness. Release discipline is operational, not a learner course.
- Step 28 added an unwired Postgres/RLS foundation. Anonymous local learning remains the public path.
- Step 29 added the published-curriculum dashboard, learning paths, and evidence-based recommendations.
- Step 30 added the assessment engine, practice hub, honest non-execution coding, and simulations. Admin operations remain absent.
- Step 31 audited curriculum quality. `LES-051` is in the thin-mechanics set. `LES-052` was later inspected live and now has 3 mechanics bullets, but those bullets still omit several required Git command contrasts.
- Step 32 added engineering cases with source classes. Several incidents are useful for debugging and release learning. They are not Git or review exercises.
- Step 33 added Project Studio with 11 published projects and 1 draft. Studio already requires requirements, tests, documentation, and a quality checklist. It does not yet host professional-practices capstones such as a dependency audit or a safe-release pipeline.

## Topic inventory

Quality scale used here: **strong** means a published lesson teaches the topic with mechanics, examples, and a check. **present** means the topic appears but is thin, scattered, or exercise-poor. **gap** means no dedicated practical teaching surface was found.

| Required topic | Existing coverage | Quality | Duplicate risk |
| --- | --- | --- | --- |
| 1. Understanding existing codebases | `LES-005` command line, `LES-041` Linux triage, studio architecture-first journeys. No dedicated codebase-navigation lesson. | gap | Do not invent a new `LES` ID. Teach this in the practices hub and deepen `LES-051`/`LES-052` investigation habits. |
| 2. Git and version control | `LES-052`, labs `git-refactoring` and `git-history-cicd`, qbank `cd-0012`. | present | Deepen `LES-052`. Do not write a second Git lesson. |
| 3. Branching and collaboration | `LES-052` covers trunk-based vs GitFlow at a high level. Protected branches, naming, and merge-request workflow are brief. | present | Keep `LES-052`. Add collaboration exercises. |
| 4. Code quality | `LES-046` SOLID/DI, `LES-047` DRY/KISS/YAGNI/smells/refactoring, `LES-045` encapsulation. | strong | Improve examples only if a gap remains. Do not duplicate SOLID. |
| 5. Code review | `LES-052` mentions small PRs. `LES-159` teaches review leadership, blocking vs nit, and coaching. No inspect-a-diff exercise. | present | Deepen practice, not a second review lesson. |
| 6. Testing practices | `LES-018`, `LES-053`, QA satellite catalogue, `rwe-lab-14`/`15`. | strong on pyramid and flakiness; present on risk, load, security, contract. | Deepen `LES-053`. Reuse QA labs rather than copying them. |
| 7. API engineering | `LES-084` REST/OpenAPI/pagination/versioning, `LES-085` protocols, `LES-086` idempotency/rate limits. | strong | Add a design-review exercise. Do not rewrite REST theory. |
| 8. Technical documentation | `LES-158` RFCs/ADRs, studio report prompts, Step 06 documentation notes. README, runbooks, changelogs, and incident reports are thin. | present | Deepen documentation practice around `LES-158` and studio reports. |
| 9. Debugging | `LES-041` Linux triage, `LES-099` object debugging, `LES-111` observability, `LES-112` incidents, `rwe-lab-23`. No hypothesis-driven practices exercise. | present | Connect existing lessons. Add scenarios. Do not duplicate SRE incident command. |
| 10. Refactoring | `LES-047`, git-refactoring lab smell drills, studio quality checklists. | strong on smells; present on legacy/risk. | Keep `LES-047`. Add a behavior-preserving exercise. |
| 11. Dependency management | Lockfiles and SemVer appear in `LES-054`. Supply-chain scanning appears in the CI lab toggle and `LES-118`. No audit exercise. | present | Teach in practices content and a studio dependency review. |
| 12. Build and release | `LES-054` CI/CD and SemVer, `LES-109` rolling/blue-green/canary and expand-contract. `LES-109` mechanics has 2 paragraphs. | present | Deepen `LES-109` and add a release exercise. |
| 13. CI/CD | `LES-054`, `git-history-cicd` lab, repo `.github/workflows/ci.yml`, `rwe-lab-17`. | present | Use this repo CI as a labeled real example. Simulations must stay labeled. |
| 14. Engineering security | `LES-114` to `LES-116`, `LES-118`, `LES-082` sessions. Secure coding is taught as application security, not as a review habit across the lifecycle. | strong on app security; present on secrets in Git/CI. | Link CRS-29. Add review and logging examples. |
| 15. Team collaboration | `LES-051` Scrum/Kanban, `LES-159`/`LES-160` communication. Issue writing, PR descriptions, and handover are thin. | present | Add communication exercises. Do not duplicate leadership theory. |
| 16. Technical decision-making | `LES-158` RFCs/ADRs, `LES-160` one-way vs two-way doors, case-study decision records. | present | Add a constrained decision exercise. Reuse ADR lessons. |
| 17. Maintenance and technical debt | `LES-054`, `LES-159` hotspots, `LES-132` strangler migration. | present | Deepen maintenance practice. Keep `LES-054` as the canonical intro. |

## Canonical lessons inspected live

### CRS-12 Software Engineering, Git, Testing and Delivery

| Lesson | Title | Mechanics paragraphs | Assessment of quality |
| --- | --- | --- | --- |
| `LES-051` | SDLC, Requirements, Agile, Scrum, Kanban | 2 | Useful FR/NFR teaching. Thin mechanics. Does not teach reading an unfamiliar repository before coding. |
| `LES-052` | Git internals, branching, rebase, PRs, reviews | 3 | DAG, merge vs rebase, revert, bisect, reflog, trunk-based, small PRs. Missing depth on fetch vs pull, restore vs checkout vs switch, stash, cherry-pick, tags, conflict continuation, and recovery of uncommitted work. Code example is unverified. Quiz has 2 items. |
| `LES-053` | Unit, integration, contract, E2E, TDD | 3 | Pyramid, mocks vs real SQL, injected clocks, coverage limits. Risk-based selection, smoke, load, and security testing are light. |
| `LES-054` | CI/CD, SemVer, tech debt, maintenance | 3 | Fail-fast gates, immutable artifacts, additive API evolution. Dependency lockfiles, pipeline secrets, and release verification after deploy are light. |

### Related published courses

- CRS-10 `LES-044` to `LES-047`: paradigms, OOP, SOLID, DRY/KISS/YAGNI, smells, safe refactoring. This is the code-quality home.
- CRS-11 patterns: useful, not a practices substitute.
- CRS-20 `LES-084` to `LES-086`: API contracts, pagination, OpenAPI, idempotency.
- CRS-27 `LES-108`/`LES-109`: IaC and deployment strategies. Mechanics still thin.
- CRS-29 `LES-114` to `LES-116`: threat modeling, crypto, injection and access flaws.
- CRS-39 `LES-158` to `LES-160`: RFCs, ADRs, review leadership, debt hotspots, professional disagreement.
- CRS-09 `LES-041`/`LES-043` and CRS-28 `LES-111`/`LES-112`: debugging, observability, incidents.

## Labs, cases, studio, assessment, glossary, search

- `git-refactoring`: simulated DAG for branch, merge, and rebase, plus three smell drills. It does not model a real repository. Conflict resolution is not a full exercise.
- `git-history-cicd`: merge vs rebase copy, bisect step count, and a CI gate toggle. Honest simulated labels are present.
- QA satellite labs cover pyramid, risk scoring, mocks, and API status checks. They are not wired as the practices learning path.
- Step 32 cases include documented incidents useful for debugging and rollback discussion.
- Step 33 studio projects already require tests, documentation, and quality checklists. None is a professional-practices capstone such as CI quality gates or a dependency audit.
- Assessment engine can host quizzes and journeys. Coding challenges do not execute learner code.
- Curriculum glossary has 21 systems terms. Git, lockfile, code review, and SemVer are absent from that shared list.
- Learning path `path-software-eng` already includes CRS-03, CRS-10, CRS-11, and CRS-12. A professional-practices path can compose additional published courses without deleting this path.
- Search can index a new practices catalogue the same way studio projects are indexed.
- Existing Git labs should be linked, not rewritten from scratch, unless a missing behavior such as conflict resolution needs a new labeled simulation.

## What Step 34 should do

1. Write this audit, then a curriculum architecture that maps every required topic onto existing lesson IDs.
2. Deepen `LES-051`, `LES-052`, `LES-053`, and `LES-054`. Improve `LES-109` mechanics if release teaching remains thin.
3. Add a Professional Practices hub for codebase navigation, Git exercises, review diffs, debugging scenarios, documentation review, dependency audit, release drills, and communication tasks.
4. Add honest simulations for branching, merge conflicts, review, CI gates, release, rollback, and incidents. Label them as educational models.
5. Add a learning path that composes published courses. Preserve `path-software-eng` and existing progress keys.
6. Add professional studio projects on the Step 33 architecture, with local Node starters.
7. Extend glossary, search, navigation, validation, and journey tests.
8. Keep unpublished lessons unpublished. Do not fabricate mastery. Do not claim simulated Git, CI, or deployment mutates a real system.

## What Step 34 should not do

- Do not publish `LES-133` to `LES-157`.
- Do not add `LES-161` or other IDs missing from `curriculum-data.json`.
- Do not duplicate `LES-046`, `LES-047`, `LES-084`, or `LES-159`.
- Do not create a second portfolio or project manager.
- Do not encourage force-pushing shared branches.
- Do not store secrets in examples, logs, or source.
- Do not commit, push, or deploy unless later asked.
