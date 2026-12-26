# 00 Existing Project Studio Audit

- Date: 2026-12-26
- Scope: live repository inspection before Step 33 changes
- Branch: `main`
- Working tree: Steps 29 through 32 remain uncommitted and must be preserved

This audit records what exists in the code. Planned functionality is not treated as shipped.

## 1. Existing projects

The platform already has several project pools. They are not one studio.

### Step 22 real-world engineering catalogue

Hosted as Curriculum subtab `Projects & Portfolio (24)` in `src/components/curriculum/real-world-projects-view.tsx`.

| Asset | Count | Location |
| --- | --- | --- |
| Project specifications `rwe-01` to `rwe-24` | 24 | `src/data/real-world-projects/projects-part1.ts`, `projects-part2.ts` |
| Implementation labs | 24 | `implementation-labs.ts` |
| Engineering scenarios | 12 | `scenarios.ts` |
| Flagship capstone stages | 10 | `flagship-capstone.ts` |
| Rubric criteria | 15 | `assessment-rubric.ts` |
| Project Q and A | 96 | `questions.ts` |

Each `RweProjectSpec` has id, title, domain, difficulty, estimated hours, stack, starter classification, paired lessons, overview, requirements, architecture, ADR summary, database design, API design, security, testing, deployment, and four generic implementation levels.

Live quality limits:

- Functional and non-functional requirements for the 24 specs are generated from title templates. They are not project-specific acceptance tests.
- 23 of 24 projects are classified `documented_specification`. Only `rwe-24` points at a starter path: `examples/capstone-starter/commerce-core.mjs`.
- The four levels reuse the same deliverable lists for every project.
- Several paired lesson IDs are legacy IDs such as `sql-indexing-mvcc` and `capacity-estimation-basics`. Those IDs do not appear in `ALL_LESSONS` (`src/data/curriculum/lessons.ts`). Opening them from the current lesson reader is not reliable.

### Other project catalogues

These remain design prompts or reference modules. They are not a step-by-step studio.

| Catalogue | Count | Search behaviour |
| --- | --- | --- |
| System design projects | 20 | Opens `writing-rfcs-and-adrs` |
| Enterprise architecture projects | 20 | Opens `writing-rfcs-and-adrs` |
| Testing projects | 27 | Opens `LES-053` |
| AI/ML projects | 29 | Opens `LES-127` |
| Search projects | 18 | Opens `LES-124` |
| Data engineering projects | 15 | Opens `LES-122` |
| SRE projects | 15 | Opens a lesson |
| Cybersecurity projects | 15 | Opens a lesson |

`rwe-19` already describes a URL shortener. System design project `sd-proj-01` also describes a URL shortener. Backend example `examples/backend-projects/07-url-shortener.mjs` and system design example `examples/system-design-projects/01-url-shortener.mjs` are separate reference modules.

## 2. Existing coding environments

There is no browser IDE, no in-app file tree editor, and no sandboxed worker for learner code.

Observed execution surfaces:

- Practice coding challenges compare predicted sample output and a written approach. `evaluateCodingTrace()` states that learner code was not compiled or run. See `src/domain/assessment/coding.ts` and `docs/step-30/07-coding-challenges.md`.
- Interactive labs simulate systems in the browser. They do not compile learner project code.
- Repository example modules run locally with Node. `npm run test:examples` currently covers backend, database, system design, capstone, and other example trees. Those tests run repository code, not learner submissions.
- `examples/capstone-starter/` is a local Node module with a README and tests. It requires no cloud account.

The application server does not execute untrusted learner code. That must remain true.

## 3. Existing exercise structures

Exercises already exist in several shapes:

- Lesson exercises and quizzes in structured lessons.
- 24 implementation labs with objective, steps, code example, expected output, common mistake, and extension.
- 12 scenarios with hidden hints and solutions.
- Practice quizzes, coding traces, and written system design labs.
- Step 32 case challenges stored in `designLabSubmissions` inside `dfs-learning-v2`.

None of these is a project-phase journey with per-phase validation and acceptance criteria.

## 4. Existing project templates

Runnable local material exists, but it is not packaged as studio starters:

- `examples/capstone-starter/`
- `examples/backend-projects/` including REST, auth, chat, upload, notifications, gateway, URL shortener, ecommerce
- `examples/system-design-projects/` including URL shortener, rate limiter, LRU cache, payment state machine, notification router, consistent hash ring, job scheduler
- `examples/db-projects/` including schema, indexes, mini WAL engine, tenant isolation, outbox, sharding
- Other example trees listed in `package.json` `test:examples`

These modules are complete reference implementations. They are labeled as course projects in READMEs. They are not incomplete starter scaffolds, and they are not downloadable zip packages from the UI.

## 5. Existing assessment integration

- The Step 22 assessment tab stores a 1 to 4 self-score per rubric criterion in `dfs-projects-portfolio-v1`.
- Default scores initialize to 2 when a project has no saved assessment. That is a form default, not measured performance.
- `evaluateCapstoneAssessment()` sums scores. A learner can assign all 4s. The platform does not inspect their code.
- Practice assessment is separate and local in `dfs-learning-v2`.
- There is no automated project judge.

## 6. Existing progress tracking

Project progress is not in the main learning store.

| Store | Key | Contents |
| --- | --- | --- |
| Learning progress | `dfs-learning-v2` | Lessons, quizzes, practice, design labs, activity |
| Project portfolio | `dfs-projects-portfolio-v1` | Project statuses, capstone stages, portfolio entries, assessments |

`ProjectStatus` values are `not_started`, `in_progress`, `completed`, and `reviewed`. Status is a manual dropdown. Completing the last capstone stage does not inspect deliverables.

Portfolio entries are private by default. Repository and demo URLs must be empty or `http`/`https`. The UI can toggle a local `public` flag. Nothing is hosted or verified.

Anonymous learners can open the catalogue without an account. Progress persists only in that browser's localStorage. Step 28 auth, Postgres, and sync remain unwired.

The error boundary reset clears `dfs-projects-portfolio-v1` along with other local keys.

## 7. Missing project functionality

1. No Project Studio route, library, or reader.
2. No publication status on RWE specs. Every catalogue item is visible.
3. Search indexes RWE projects as `case-study` and opens a paired lesson, not the project. Implementation labs are indexed as `lab` with target `writing-rfcs-and-adrs`, so search tries to open a lesson ID as a lab.
4. No project-specific phases with validation steps.
5. No studio starter packages distinct from reference implementations.
6. No acceptance-criteria completion gate.
7. No links from projects to Step 32 engineering cases.
8. No project discovery by effort, technology, and prerequisites in a dedicated library.
9. No admin CMS. Content is source modules plus CI.
10. No downloadable starter archive UI. Files live in the repository.
11. Dashboard does not show project studio progress.
12. Mobile navigation has 7 slots and no Cases or Studio entry. Learn is currently highlighted for cases.

## 8. Architecture limitations

- Static React SPA. No authenticated session. No server-side project storage.
- Step 28 `LearningRepository` is not connected to the SPA.
- Learner code cannot be executed safely in this architecture.
- localStorage is per browser and can be cleared.
- Draft content imported into the client bundle can still be read by inspecting JavaScript. Public UI can hide drafts. That is not access control.
- Desktop nav is already crowded. Adding Studio is reasonable. Mobile cannot add another slot without dropping an existing one.

## 9. Reuse opportunities

Reuse these instead of creating parallel systems:

- Design system: `Badge`, `Button`, `Input`, `Textarea`, existing layout classes.
- Portfolio schema, `isSafeHttpUrl`, and `dfs-projects-portfolio-v1`.
- Lesson reader routing and published lesson IDs.
- Step 32 case library and reader routes.
- Search palette, with a studio-specific open path.
- Existing example reference modules, labeled as references.
- Implementation labs as supporting exercises, not as the studio itself.
- CI pattern used by `validate:cases`.
- Local-first, anonymous, honest non-execution rules from Steps 28 to 32.

## Inspection conclusions for Step 33

Build a Project Studio that:

- Adds a dedicated library and reader without deleting the 24 RWE specs.
- Uses a richer specification than the generated RWE templates.
- Selects a small set of educationally distinct projects.
- Gives local Node starters and acceptance tests learners run on their own machine.
- Records phase progress and portfolio notes in the existing projects store.
- Links published lessons and published engineering cases.
- States clearly that the platform does not run learner code, verify GitHub ownership, or host public portfolios.
- Keeps anonymous access to published project instructions.
- Manages publication through typed modules and CI because no admin session exists.
