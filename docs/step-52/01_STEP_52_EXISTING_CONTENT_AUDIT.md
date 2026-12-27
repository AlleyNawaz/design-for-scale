# Step 52 Existing Content Audit

Audit date: 2026-12-27
Repository: `/Users/alinawaz/Developer/design-for-scale`
Branch: `main`
Inspection rule: this document records live files and live counts. Previous step reports were used as maps only.

## 1. Application architecture

Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA. Learner progress lives in browser `localStorage`. The public learning path has no hosted learner API.

Confirmed live facts:

- `package.json` scripts include validators through `validate:distributed`. There is no software-testing engineering validator.
- CI in `.github/workflows/ci.yml` runs those validators, then typecheck, lint, `test:examples`, `npm test`, build, and `smoke:dist`.
- `src/App.tsx` lazy-loads specialized routes through `distributed`. There is no dedicated testing-engineering route.
- Desktop navigation in `src/components/shell/platform-nav.tsx` ends specialized subjects at Distributed and OS. Testing is absent as a top-level route.
- Mobile navigation still has seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep.
- `PlatformRoute` in `src/components/shell/global-search-palette.tsx` has no testing-engineering route.
- The error-boundary reset list ends at `dfs-distributed-engineering-v1`.
- Curriculum view has a Testing tab that lazy-loads `TestingView`. That tab is the Step 19 programme, not a Step 52 engineering route.
- Active phase in `docs/PROJECT_STATUS.md` is still Step 51.
- `docs/step-52/` did not exist before this audit.
- Playwright, Cypress, and Selenium are not project dependencies. The repository already uses Vitest and Testing Library.

Live validation during this audit:

- `validate:lessons`: 135 published of 160, 0 errors, 46 warnings.
- `validate:qbank`: 441 questions, 0 errors. Subjects remain the 19 schema values. There is no software-testing subject.
- `validate:cases`: passed. File inspection found 118 published `ecs-` records and unpublished draft `ecs-draft-video-pipeline`.
- `validate:distributed`: 15 / 15.
- Studio test expectation remains 177 published projects.

File inspection also found:

- 86 structured learning paths in `src/domain/learning/catalog.ts`.
- `path-software-eng` and `path-professional-practices` already mention testing, Git, and delivery. Neither is a dedicated software-testing path.
- Step 19 learning paths `path-qa-01` through `path-qa-15` live only in `src/data/testing/learning-paths.ts` and TestingView. They are not structured catalog paths.

## 2. Step 19 already teaches software testing

Testing is not missing. Step 19 already ships a large quality-engineering programme.

| Asset | Live location | Live count or fact |
| --- | --- | --- |
| Courses | `src/data/testing/courses-part1.ts` and `courses-part2.ts` | 36 courses, QA-01 through QA-36 |
| Lessons inside those courses | one lesson per course via `mkL` | 36 short lessons |
| Labs | `src/data/testing/labs.ts` and `TestingLabsSuite` | 55 labs |
| Engines | `src/domain/testing-sim-engines.ts` | pure helpers, 3 Vitest tests |
| Projects | `src/data/testing/projects.ts` and `examples/testing-projects/` | 27 Node modules |
| Cases inside TestingView | `src/data/testing/case-studies.ts` | 20 cases, 4 public-practice and 16 educational |
| Diagrams | `src/data/testing/diagrams.ts` | 62 |
| Glossary | `src/data/testing/glossary.ts` | 45 terms, `lessonRef` points at published LES ids |
| Learning paths | `src/data/testing/learning-paths.ts` | 15 paths inside TestingView |
| Docs | `docs/content/software-testing-quality-engineering/` | 51 files |
| UI tests | `src/domain/__tests__/testing-ui-search.test.tsx` and `testing-sim-engines.test.ts` | catalog counts, search, and engine helpers |

QA-01 through QA-36 already name foundations, principles, strategy, test design, exploratory testing, defect reports, unit testing, doubles, integration, API, database, UI, E2E, contracts, property testing, mutation testing, static analysis, performance, security testing, accessibility, compatibility, visual regression, test data, automation architecture, CI gates, flaky tests, distributed testing, chaos, data pipelines, AI evaluation, metrics, formal-methods introduction, enterprise strategy, and case synthesis.

That catalogue is real. It is also shallow relative to Step 52:

- Each QA course currently has one lesson.
- `mkL` writes two explanation sentences, a templated quiz whose first option is the first explanation sentence, and a short interview prompt.
- The 12 Step 52 lesson sections are not present as full engineering lessons with code, diagrams, scenarios, mistakes, exercises, knowledge checks, interview questions, and further connections.
- TestingView is a Curriculum sub-view. It has no local progress key of its own.
- The Step 19 completion report dated 2026-12-26 claims older QBank totals. Those older totals are not current. This audit uses the live validator count of 441.

Step 52 must deepen the engineering curriculum. It must not republish QA-01 through QA-36 as LessonV2 records, and it must not rewrite the Step 19 catalogue into a second course system.

## 3. Canonical published lessons to reuse

Published structured lessons remain 135 of 160. CRS-37 and CRS-38 stay unpublished. LES-133 through LES-157 must stay unpublished.

| Lesson | Title | What it already covers |
| --- | --- | --- |
| LES-018 | Error Handling, Modules, File I/O, Debugging and Basic Testing | Beginner testing beside debugging and modules |
| LES-053 | Unit, Integration, Contract and E2E Testing with TDD | Pyramid, fakes, stubs, mocks, flaky causes, contract tests, coverage limits |
| LES-054 | CI/CD Basics, Semantic Versioning, Tech Debt and Maintenance | PR gates, CI versus CD |
| LES-084 | API engineering | HTTP contracts used by API tests |
| LES-086 | Idempotency keys, rate limiting, and signed webhooks | Duplicate request safety |
| LES-109 | Rolling, Blue-Green, Canary Deployments and Platform Engineering | Release and migration blast radius |
| LES-111 | Metrics, Structured Logs, Distributed Tracing and Smart Alerting | Observability and load-testing vocabulary |
| LES-116 | Application security | Security fundamentals Step 52 must connect, not rewrite |

LES-053 is the canonical testing lesson. Step 34 deepened it to mention risk-based selection, smoke, contract, load, and security testing, and to reject high line coverage as a quality score. Step 52 must link to LES-053. It must not publish a second LessonV2 copy.

Related lessons that Step 52 may connect without rewriting:

- LES-051 for requirements and acceptance criteria.
- LES-062 and later database lessons for schema and migration context.
- LES-078 for browser rendering and frontend quality.
- LES-087, LES-095, and LES-120 for distributed failure, retries, and delivery guarantees.
- LES-097 and LES-112 for performance vocabulary.
- Step 46 database engineering laboratories for storage, transactions, and migrations.
- Step 47 language laboratories for parser and validator examples.
- Step 51 distributed laboratories for partitions, retries, and recovery.

## 4. Existing laboratories and execution limits

`TestingLabsSuite` already renders the 55 Step 19 labs inside the Labs route on the `qa` track.

Interactive bodies currently exist for a subset:

- Lab 3: pyramid mix.
- Labs 4 and 55: strategy flags.
- Lab 6: risk score.
- Labs 8 and 9: age partitions and boundaries.
- Lab 10: decision table.
- Lab 11: order state transitions.
- Labs 19 and 20: HTTP status expectation.
- Lab 25: contract compatibility.
- Labs 27 and 28: mutation score from typed killed and survived counts.
- Labs 33 and 34: load RPS model.
- Lab 35: fixed latency sample percentiles.
- Lab 40: flaky rate.
- Lab 46: WCAG contrast.
- Lab 53: quality gate.

Every other lab currently shows `spec.expectedOutcome`. Those remaining labs are catalogue entries with thin widgets. They are not the Step 52 workbenches A through K.

Reusable engines already exist and must not be rewritten as a second copy:

- `equivalencePartitionAge`, `boundaryValues`, `evaluateDecisionTable`, `transitionOrderState`
- `computeMutationScore`, `testPyramidMix`, `checkContractCompatibility`
- `modelLoadRps`, `latencyPercentiles`
- `computeFlakyRate`, `defectEscapeRate`, `evaluateQualityGate`
- `riskPriorityScore`, `wcagContrastRatio`, `checkHttpStatusExpectation`, `recommendTestStrategy`

`examples/testing-projects/` already contains 27 Node modules covering test plans, bug reports, a mini runner, TDD cart, API integration, database constraints, schema checks, locators, E2E checkout flow, browser matrix, visual mask, contracts, property sort, mutation score, load model, latency percentiles, WCAG contrast, authz headers, data quality, CI quality gate, flaky detection, event idempotency, chaos validation, ML leakage, RAG evaluation, agent guard, and a QE scorecard. `test:examples` already runs `examples/testing-projects/*.test.mjs`.

Execution limits that Step 52 must keep:

- The web app does not execute arbitrary learner code on the host.
- Studio starters run locally with Node. Acceptance tests fail until the learner implements the core operations.
- Coding challenges remain non-execution traces unless a verified isolated environment exists.
- There is no Playwright browser runner in this repository.
- Load, chaos, and security exercises must stay inside labeled educational models.

## 5. Navigation and discovery gaps

Live wiring defects found during inspection:

- Curriculum TestingView receives `onOpenTestingLabs={() => onOpenLab('git-history-cicd')}`. That opens the Git and CI history lab, not the testing laboratories.
- `openLab` always sets `labsTrack` to `core`. `labsTrack` state is typed as `'core' | 'cyber'`.
- LabsView supports a `qa` track, and the QA button works after a learner opens Labs and clicks Testing. The Curriculum button does not open that track.
- Global search indexes Step 19 testing labs and sets `targetId` to `git-history-cicd`. Search hits therefore land on the Git lab.
- Testing projects and TestingView cases search to `LES-053`. They do not open Project Studio or the Cases library.
- There is no desktop Testing route after Distributed.
- Mobile navigation must stay at seven slots. A new route can be reached through Learn, search, or Curriculum.

Step 52 should add a dedicated route and correct the Curriculum and search landing points so learners reach testing laboratories. The Step 19 TestingView and Labs `qa` track should remain available.

## 6. Question bank, cases, Studio, and practices

Question Bank live facts:

- 441 questions, 19 subjects.
- Testing items already exist under other subjects, including `pl-0004` unit testing and TDD, `pl-0005` property-based testing, `pl-0006` mutation testing versus coverage, and `cd-0017` CI quality gates.
- Distributed item `ds` history already discusses why ordinary unit tests miss distributed bugs.
- New questions must use an existing subject. Adding a 20th subject would require schema, taxonomy, loaders, and tests.
- Quality gates: beginner 90, intermediate 120, advanced 150, and expert 180 words across direct, simple, and technical answers. Jaccard duplicate threshold 0.78 on title plus prompt. `qbank.test.ts` also requires 19 subjects and zero validation issues.
- A 300-question expansion is possible only if every item meets depth and uniqueness. Filler would fail the live validator.

Cases:

- Published engineering cases: 118. Draft `ecs-draft-video-pipeline` stays unpublished.
- Step 19 cases live inside TestingView. They are not Cases-library records.
- Case domains are the 12 values in `CASE_DOMAINS`. There is no Software testing domain. Suitable existing domains include Developer infrastructure, Engineering operations, Reliability engineering, Performance engineering, Security engineering, Backend architecture, and Database engineering.
- Case glossary terms must exist in `CURRICULUM_GLOSSARY`. Current terms include Latency, Throughput, Availability, Durability, Consistency, Concurrency, Idempotency, Replication, Partitioning, Deadlock, Race condition, Backpressure, Fault tolerance, Observability, Eventual consistency, Caching, Lockfile, Code review, and Semantic versioning.
- Case `relatedPathIds` must exist in `STRUCTURED_LEARNING_PATHS`.
- Hypothetical titles must contain the word hypothetical.
- Empty `practiceLabIds` is the safest choice because testing labs are not `SYSTEM_DESIGN_PRACTICE_LABS`.

Studio:

- Published projects: 177. Draft `stu-draft-video-pipeline` stays unpublished.
- Categories are the nine values in `STUDIO_CATEGORIES`. There is no Software testing category. Step 52 projects must use an existing category or the category list must be extended and tests updated.
- Existing testing-adjacent Studio projects include `stu-ci-quality-gate` and `stu-safe-release`.
- Beginner hours must be at most 24 and phases at most 9. Expert hours must be at least 28. Every project needs at least 6 phases. Phase fingerprints must be unique.
- Each published project needs a starter under `examples/studio-starters/` and a smoke entry in `scripts/validate-studio.mjs`.
- `rwe-lab-04` is the related exercise used by recent Studio projects.
- The 27 Step 19 Node projects are example modules. They are not Project Studio records. Step 52 professional projects must reuse Project Studio.

Practices:

- Topic `testing` reuses LES-018 and LES-053 plus exercise `prc-ex-test-risk`.
- The practices topic id `testing` and the Curriculum tab `testing` already exist. A new platform route should avoid colliding with those names. A route id such as `quality` can still be labeled Testing in navigation.
- Completing a practices exercise does not mark a lesson complete.

## 7. Earlier steps that Step 52 must connect, not rewrite

| Step | Existing testing connection | Boundary |
| --- | --- | --- |
| 26 | Product maturity, CI quality gates, `docs/step-26/16_COMPLETE_TESTING_STRATEGY.md` | Do not rewrite product-maturity audits. Current live counts differ from 2026-12-26. |
| 28 | Backend architecture, API design, and backend testing reports | The live product still has no hosted learner API. Do not claim those backend tests run in production. |
| 30 | Assessment and practice engine | Reuse quizzes, practice, and the Question Bank. Do not add a second assessment engine. |
| 34 | Software engineering workflows and the testing practices topic | Reuse LES-053 and `prc-ex-test-risk`. |
| 39 | SRE operations, synthetic telemetry, load and recovery vocabulary | Connect reliability testing to SRE. Do not rewrite the SRE curriculum. |
| 46 | Database engineering laboratories and migration work | Connect database testing. Do not rewrite database lessons. |
| 47 | Language and compiler laboratories | Use parser and validator examples. Do not rewrite compiler lessons. |
| 51 | Distributed failure, retry, and recovery laboratories | Connect distributed testing. Do not rewrite distributed lessons or claim a real cluster. |

Other reusable systems:

- Notes and bookmarks in `dfs-learning-v2`.
- Knowledge Workspace in `dfs-knowledge-v1`.
- Studio portfolio notes in `dfs-projects-portfolio-v1`.
- Practices progress in `dfs-practices-v1`.
- Existing error boundary, search palette, and Curriculum open buttons.

## 8. Gaps Step 52 should fill

The following are real gaps after live inspection:

1. No dedicated testing-engineering route with progressive modules that meet the 12 required lesson sections.
2. Step 19 lessons remain one short lesson per course.
3. Laboratories A through K from the Step 52 brief are not present as deeper workbenches. Some overlapping Step 19 widgets exist and should be reused.
4. The unit testing playground, mock API laboratory, coverage explorer, flaky-test diagnosis lab, accessibility defect lab, and strategy builder are not implemented as inspectable teaching models.
5. Curriculum and search currently send testing-lab intents to `git-history-cicd`.
6. Structured catalog paths do not include the twelve Step 52 testing paths.
7. The 20 requested Studio projects are not Project Studio records.
8. The 15 requested case studies are not Cases-library records.
9. The five requested quality-engineering challenges are not on a testing route.
10. The Question Bank has no dedicated testing subject and only a small set of testing items under other subjects.
11. There is no `dfs` testing-engineering progress key and no testing-engineering validator.
12. Formal verification, mutation laboratories that change real sample code, and registration-form boundary design are thin in the current interactive labs.

## 9. Duplication risks

Step 52 must avoid:

- Republishing QA-01 through QA-36 as new LessonV2 lessons.
- Creating a second TestingView course browser.
- Creating a second notes, assessment, dashboard, or Studio system.
- Rewriting architecture, security fundamentals, SRE, CI/CD infrastructure, distributed systems, or compiler lessons.
- Claiming Playwright, k6, a real API, unauthorized scanning, host code execution, or measured benchmarks.
- Treating Step 19 case sketches as Cases-library engineering cases.
- Marking Studio projects complete because a description exists.
- Adding 300 shallow Question Bank items.

## 10. Implementation direction after this audit

Add a lazy testing-engineering route labeled Testing, using a route id that does not collide with the practices topic `testing`. Reuse Step 19 engines, labs, examples, LES-018, LES-053, LES-054, and related lessons. Deepen the curriculum on the new route. Build laboratories A through K as deterministic educational models. Integrate paths, Cases, Project Studio, challenges, and unique Question Bank items through existing systems. Persist route evidence locally. Keep mobile navigation at seven slots. Do not start Step 53. Do not push or deploy.
