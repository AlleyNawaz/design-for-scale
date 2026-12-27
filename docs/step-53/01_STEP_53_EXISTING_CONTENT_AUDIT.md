# Step 53 Existing Content Audit

Audit date: 2026-12-27
Repository: `/Users/alinawaz/Developer/design-for-scale`
Branch: `main`
Inspection rule: this document records live files and live counts. Previous step reports were used as maps only.

## 1. Application architecture

Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA. Learner progress lives in browser `localStorage`. The public learning path has no hosted learner API.

Confirmed live facts:

- `package.json` scripts include validators through `validate:testingengineering`. There is no software-architecture engineering validator.
- CI in `.github/workflows/ci.yml` runs those validators, then typecheck, lint, `test:examples`, `npm test`, build, and `smoke:dist`.
- `src/App.tsx` lazy-loads specialized routes through `testingeng`. There is no dedicated software-architecture route.
- Desktop navigation in `src/components/shell/platform-nav.tsx` ends specialized subjects at Testing and OS. Software architecture is absent as a top-level route.
- Mobile navigation still has seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep.
- `PlatformRoute` in `src/components/shell/global-search-palette.tsx` has no software-architecture route.
- The error-boundary reset list ends at `dfs-testing-engineering-v1`.
- Curriculum view has an Enterprise Arch catalogue inside Curriculum. That catalogue is the Step 20 programme, not a Step 53 engineering route.
- Active phase in `docs/PROJECT_STATUS.md` is still Step 52.
- `docs/step-53/` did not exist before this audit.
- Playwright is not a project dependency. The repository already uses Vitest and Testing Library.
- Route id `architecture` is already used conceptually by computer architecture: the `hardware` route is labeled Hardware, and `path-architecture-interview` is CPU interview prep. A Step 53 route must not reuse `architecture` as the route id.

Live validation during this audit:

- `validate:lessons`: 135 published of 160, 0 errors, 46 warnings.
- `validate:qbank`: 495 questions, 0 errors, 0 warnings. Subjects remain the 19 schema values. There is no software-architecture subject.
- Question Bank difficulty mix: beginner 89, intermediate 213, advanced 136, expert 57.
- Architecture-related Question Bank subjects: oop 5, software-design-patterns 9, low-level-design 11, high-level-design 14, api-design 18.
- `validate:cases`: passed. File inspection found published `ecs-` records through the Step 52 testing cases, plus unpublished draft `ecs-draft-video-pipeline`.
- `validate:assessment`: 135 lessons, 274 quizzes, 12 applied, 0 errors.
- `validate:testingengineering`: 9 / 9.
- Studio test expectation remains 197 published projects.
- Structured learning paths in `src/domain/learning/catalog.ts`: 98.

File inspection also found:

- `path-software-eng` covers CRS-03, CRS-10, CRS-11, and CRS-12.
- `path-architecture` covers CRS-10, CRS-11, CRS-24, and CRS-36.
- `path-architecture-interview` is computer-architecture interview prep for CRS-02, not software architecture.
- Step 20 learning paths `path-ea-01` and related Enterprise Arch paths live only in `src/data/enterprise-arch/learning-paths.ts` and the Enterprise Arch Curriculum tab. They are not structured catalog paths.

## 2. Steps 26 through 52 already in the repository

| Step | Live location | What it already covers |
| --- | --- | --- |
| 26 | `docs/step-26/` | Static SPA production readiness |
| 27 | `docs/step-27/` | Release readiness |
| 28 | `docs/step-28/` | Local backend foundation. Auth, database, and sync remain unwired |
| 29 | `docs/step-29/` | Personalized learning, progress, and structured paths |
| 30 | `docs/step-30/` | Practice and assessment |
| 31 | `docs/step-31/` | Curriculum excellence. CRS-37 and CRS-38 stay unpublished |
| 32 | `docs/step-32/` | Engineering case library |
| 33 | `docs/step-33/` | Project Studio |
| 34 | `docs/step-34/` | Professional practices, including `stu-legacy-api-refactor` |
| 35 | `docs/step-35/` | Local collaboration |
| 36 | `docs/step-36/` | Knowledge workspace |
| 37 | `docs/step-37/` | Local developer platform |
| 38 | `docs/step-38/` | Architecture workbench on the existing Playground |
| 39 | `docs/step-39/` | SRE operations |
| 40 | `docs/step-40/` | Data platform |
| 41 | `docs/step-41/` | AI engineering |
| 42 | `docs/step-42/` | Cloud-native architecture and Kubernetes labs |
| 43 | `docs/step-43/` | Cybersecurity engineering |
| 44 and 49 | `docs/step-44/`, `docs/step-49/` | Networking |
| 45 | `docs/step-45/` | Operating systems |
| 46 | `docs/step-46/` | Database engineering |
| 47 | `docs/step-47/` | Language and compiler engineering |
| 48 | `docs/step-48/` | Algorithm engineering |
| 50 | `docs/step-50/` | Computer architecture |
| 51 | `docs/step-51/` | Distributed systems |
| 52 | `docs/step-52/` | Software testing engineering |

Step 53 must connect to these subjects. It must not rewrite the Step 38 workbench, Step 51 distributed systems curriculum, Step 52 testing methodology, Step 46 database internals, Step 47 compiler implementation, or Step 42 Kubernetes curriculum.

## 3. Existing architecture concepts

Architecture is not missing. The published curriculum and later programmes already teach large parts of software architecture.

| Asset | Live location | Live count or fact |
| --- | --- | --- |
| CRS-10 | LES-044 through LES-047 | Paradigms, OOP, SOLID, DI, coupling, cohesion, DRY, KISS, YAGNI, refactoring |
| CRS-11 | LES-048 through LES-050 | Creational, structural, and behavioral patterns |
| CRS-12 | LES-051, LES-053, LES-054 | Requirements, testing, CI, SemVer, technical debt |
| CRS-24 | LES-099 through LES-101 | UML class and sequence diagrams, LLD walkthroughs |
| CRS-36 | LES-131, LES-132 | Modular monoliths, hexagonal architecture, DDD, strangler migration |
| CRS-39 | LES-158, LES-159, LES-160 | RFCs, ADRs, technical debt, leadership |
| Step 20 Enterprise Arch | `src/data/enterprise-arch/` | 36 courses EA-01 through EA-36 |
| Step 06 docs | `docs/content/software-engineering/` | 21 files, including design principles, SOLID, patterns, architecture, DDD |
| Step 38 workbench | Playground, `dfs-workbench-v1` | Topology, trade-offs, ADRs, export |
| API design | LES-084, LES-086, QBank `api-design` | Contracts, idempotency, webhooks |
| Messaging | LES-119 through LES-121, `examples/messaging-projects/` | Events, outbox, in-memory CQRS and event-sourced ledger |

EA-01 through EA-36 already name architecture foundations, thinking, frameworks, capability mapping, advanced DDD, event storming, context mapping, modular monoliths, microservices, SOA, application styles, plugins, event-driven architecture, CQRS, APIs, data ownership, multi-tenancy, platform architecture, cloud, global systems, security, reliability, performance, AI, search, data platforms, documentation, decisions, quality attributes, governance, modernization, strangler, portfolio, leadership, communication, and principal skills.

That catalogue is real. It is also shallow relative to Step 53:

- Each EA course currently has one short lesson created by `mkC`.
- The 12 Step 53 lesson sections are not present as full engineering lessons with code, diagrams, scenarios, mistakes, exercises, knowledge checks, interview questions, and further connections.
- Enterprise Arch is a Curriculum sub-view. It has no local progress key of its own.
- Search hits `ealab:` currently target `storage-sharding-lab`.

Step 53 must deepen the engineering curriculum. It must not republish EA-01 through EA-36 as LessonV2 records, and it must not rewrite the Step 20 catalogue into a second course system.

## 4. Canonical published lessons to reuse

Published structured lessons remain 135 of 160. CRS-37 and CRS-38 stay unpublished. LES-133 through LES-157 must stay unpublished.

| Lesson | Title | What it already covers |
| --- | --- | --- |
| LES-044 | Procedural, Object-Oriented, Functional and Declarative Paradigms | Paradigm choice |
| LES-045 | Encapsulation, Abstraction, Inheritance, Polymorphism and Composition | Object boundaries, value objects, composition |
| LES-046 | SOLID Principles, Dependency Injection, Coupling and Cohesion | SRP, OCP, LSP, ISP, DIP, DI |
| LES-047 | DRY, KISS, YAGNI, Clean Code Organization and Safe Refactoring | Principles with trade-offs, smells, safe refactoring |
| LES-048 | Creational Patterns: Factory, Builder, Prototype and Singleton Risks | Five GoF creational patterns. Object Pool is not in the tags |
| LES-049 | Structural Patterns: Adapter, Decorator, Facade, Proxy and Composite | Seven GoF structural patterns |
| LES-050 | Behavioral Patterns, State Machines and Common Anti-Patterns | Ten GoF behavioral patterns. Interpreter is omitted from the learning objectives |
| LES-099 | UML Class Diagrams, Sequence Diagrams, Interfaces and State Machines | UML for LLD |
| LES-100 | LLD Walkthrough: Parking Lot, Elevator Scheduler and LRU/TTL Cache | Object design practice |
| LES-101 | LLD Walkthrough: Rate Limiter, Logger, Splitwise and Booking Engine | Further LLD practice |
| LES-131 | Monoliths, Modular Monoliths, Microservices, SOA and Hexagonal Architecture | Architectural styles |
| LES-132 | Domain-Driven Design and Legacy Migration | Strategic and tactical DDD, strangler |
| LES-158 | Writing Technical Design Documents, RFCs and Architecture Decision Records | ADRs and RFCs |
| LES-051 | SDLC, Requirements Engineering, Agile, Scrum and Kanban | Functional and non-functional requirements |
| LES-084 | API engineering | Public contracts |
| LES-086 | Idempotency keys, rate limiting, and signed webhooks | Duplicate request safety |
| LES-120 and LES-121 | Messaging | Events, delivery, outbox |
| LES-053 | Testing | Connect architecture to testability. Do not rewrite Step 52 |

LES-048 tags list factory, abstract-factory, builder, prototype, and singleton. Object Pool is absent from that published lesson.

LES-050 learning objectives list Strategy, State, Observer, Command, Chain of Responsibility, Template Method, Iterator, Mediator, Memento, and Visitor. Interpreter is not in that list. LES-050 correctly treats CQRS and Event Sourcing as application patterns rather than GoF patterns.

## 5. Existing design pattern coverage

Design patterns are already taught:

- CRS-11 published lessons cover the GoF creational and structural sets, and ten of the eleven GoF behavioral patterns.
- The core lab `solid-patterns` in `src/components/labs/solid-patterns-lab.tsx` has three SOLID multiple-choice cases, a 10-item pattern explorer, and five dependency-rule checks.
- The pattern explorer currently lists Factory Method, Builder, Adapter, Decorator, Proxy, Strategy, State, Observer, Repository, and CQRS. It does not list every creational, structural, or behavioral pattern requested by Step 53.
- Question Bank subject `software-design-patterns` currently has `dp-0001` through `dp-0009`.

Gaps:

- Interpreter is thin or absent in the published behavioral lesson objectives.
- Object Pool is absent from LES-048 tags and from the SOLID lab explorer.
- The existing pattern explorer is a short catalogue, not a laboratory that inspects participants, relationships, responsibilities, and execution flow for every requested pattern.
- Singleton is already taught as a risk. Step 53 must keep that caution and must not present Singleton as a default for shared state.

## 6. Existing DDD material

DDD is already present:

- LES-132 covers strategic DDD, tactical DDD, and strangler migration.
- LES-045 already distinguishes entities from value objects.
- EA-05, EA-06, and EA-07 deepen advanced DDD, discovery, and context mapping inside the Step 20 catalogue.
- `docs/content/software-engineering/11_DOMAIN_DRIVEN_DESIGN.md` records the LES-132 coverage.
- Enterprise example `examples/enterprise-arch-projects/02-context-map-analyzer.mjs` exists.

Gaps:

- There is no dedicated DDD modeling laboratory where a learner places entities, value objects, aggregates, events, repositories, and bounded contexts and receives validation feedback.
- Cases-library records for bounded-context confusion and anti-corruption layers are absent.
- Studio does not yet include the requested DDD order, banking, and context-map projects.

## 7. Existing modularity and code organization material

Modularity is already present at several levels:

- LES-046 and LES-047 cover coupling, cohesion, and organization.
- LES-131 covers modular monoliths and hexagonal architecture.
- EA-08 and EA-11 cover modular monoliths and plugins.
- `solid-patterns` already checks five dependency rules, including a modular-monolith public-facade rule.
- `examples/enterprise-arch-projects/03-module-boundary-check.mjs` exists.
- Step 34 `stu-legacy-api-refactor` already asks learners to refactor a legacy API.

Gaps:

- There is no dependency-graph explorer where a learner can add or remove edges and observe cycles.
- There is no Clean Architecture workbench that shows valid and invalid layer dependencies as an inspectable model.
- There is no architecture refactoring laboratory that starts from an intentionally poorly structured sample application.

## 8. Existing interactive architecture tools

| Tool | Live location | Keep or reuse |
| --- | --- | --- |
| Playground topology, capacity, trade-offs, ADRs | Step 38 workbench | Reuse. Do not create a second workbench or a second product ADR system |
| SOLID, pattern, and dependency lab | `solid-patterns` | Keep. Add deeper Step 53 laboratories beside it |
| UML teaching | LES-099 | Reuse. Add a UML workbench that validates diagram structure |
| CQRS teaching model | `examples/messaging-projects/06-cqrs-app.mjs` | In-memory write log and rebuildable read model. Not a persistent store |
| Event-sourced ledger | `examples/messaging-projects/05-event-sourced-ledger.mjs` | In-memory events and snapshots. Not a persistent store |
| Transactional outbox | `examples/messaging-projects/07-transactional-outbox.mjs` | Local teaching module |
| Enterprise examples | capability mapper, context map, module boundary, tenant planner, tradeoff scorecard, strangler router, tech debt scorer, fitness gate | Reuse as related Node modules |
| Notes and bookmarks | `dfs-learning-v2` and Knowledge Workspace | Reuse |
| Assessment | Practice, Question Bank, lesson quizzes | Reuse. Do not create a second assessment engine |
| Progress | published lessons in `dfs-learning-v2` | Do not merge a new route score into dashboard mastery |

A teaching ADR builder on a new route is acceptable if it does not replace the workbench Trade-offs and ADRs view.

## 9. Existing learner progress and assessment infrastructure

- Published lesson progress uses `dfs-learning-v2`.
- Specialized routes keep separate local keys, including `dfs-testing-engineering-v1`.
- Route progress is not merged into the Step 29 mastery dashboard.
- Notes, bookmarks, Question Bank, Practice, Cases, and Project Studio already exist.
- Question Bank depth minimums are beginner 90, intermediate 120, advanced 150, and expert 180 words across direct, simple, and technical explanations.
- Near-duplicate detection uses Jaccard 0.78 on title plus prompt.
- Node `validate:qbank` needs explicit `.ts` on relative shard imports.
- Case related lessons must be published. Glossary terms must exist in `CURRICULUM_GLOSSARY`. Related path ids must exist in `STRUCTURED_LEARNING_PATHS`. Hypothetical titles must contain `hypothetical`. Practice lab ids should stay empty unless they are real `SYSTEM_DESIGN_PRACTICE_LABS` ids.
- Studio categories stay the existing nine values. Beginner hours must stay at or below 24 and phases at or below 9. Expert hours must be at least 28. Every published project needs at least 6 phases. Phase fingerprints must be unique.
- `npm test` must run alone.
- Mobile navigation must stay at seven slots.

## 10. Missing topics relative to Step 53

1. A dedicated software-architecture engineering route with 18 progressive modules.
2. Deeper laboratories for SOLID refactoring, the full pattern catalogue including Interpreter and Object Pool, UML validation, dependency graphs, Clean Architecture layer rules, DDD modeling, architecture-pattern comparison, CQRS and event sourcing, refactoring, and ADR writing.
3. Structured learning paths for the 12 requested architecture paths.
4. Cases-library records for the 16 requested architecture scenarios.
5. The 20 requested Project Studio projects and starters.
6. A larger unique Question Bank collection for architecture, SOLID, patterns, DDD, CQRS, ADRs, and maintainability.
7. A local progress key and a software-architecture validator.
8. Explicit teaching of when the simplest design is enough, including when not to introduce microservices, CQRS, or event sourcing.

## 11. Reusable components

- Published lessons LES-044 through LES-050, LES-099 through LES-101, LES-131, LES-132, LES-158, and related lessons.
- `solid-patterns` lab, Enterprise Arch catalogue, messaging examples, enterprise-arch Node examples, Playground ADRs, Cases, Project Studio, Question Bank, notes, bookmarks, search, and structured paths.
- Step 51 distributed route for eventual consistency and messaging context. Step 52 testing route for architecture testability. Step 28 backend route for API and service shape. Step 34 practices for professional workflow. Step 42 cloud route for deployment context.

## 12. Potential duplication

- Do not publish new LessonV2 records that copy LES-044 through LES-050, LES-099 through LES-101, LES-131, LES-132, or LES-158.
- Do not create a second EnterpriseArchView, SolidPatternsLab, Playground, workbench ADR editor, notes system, assessment engine, or dashboard.
- Do not create a CQRS engine that claims persistent storage.
- Do not treat microservices as automatically better than a modular monolith.
- Do not add a 20th Question Bank subject. Use existing subjects.
- Do not use `architecture` as the route id.

## 13. Implementation priorities

1. Write this audit from live evidence.
2. Add a lazy `softarch` route labeled Design, with 18 teaching modules and laboratories A through J.
3. Reuse published lessons and existing labs. Keep `solid-patterns` and the Step 38 workbench.
4. Add 12 structured learning paths, 16 hypothetical architecture cases, 20 Studio projects, 6 design challenges, and unique Question Bank items.
5. Persist route evidence in `dfs-software-architecture-v1`. Add `validate:softwarearchitecture`.
6. Keep mobile navigation at seven slots.
7. Label every laboratory as an educational simulation. Do not execute learner code on the host. Do not invent architecture metrics.
8. If Question Bank quality controls cannot support 300 unique deep items without filler, add only unique items that pass the validator and report the shortfall honestly.

## 14. Scope boundaries

Step 53 focuses on software architecture and maintainable software design: code, modules, applications, and the decisions that keep a codebase changeable.

Connect to system design, backend, databases, distributed systems, testing, cloud-native, professional workflows, and security. Do not rewrite those curricula.

Account sync remains blocked. Live browser QA is unavailable because Playwright is not a project dependency.
