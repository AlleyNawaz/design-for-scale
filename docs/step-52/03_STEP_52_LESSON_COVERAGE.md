# Step 52 Lesson Coverage

Published LessonV2 records remain 135 of 160. Step 52 did not add LessonV2 IDs. Coverage below is the Testing route curriculum plus the published lessons it reuses.

## Reused published lessons

| Lesson | Role in Step 52 |
| --- | --- |
| LES-018 | Debugging, modules, and basic testing |
| LES-053 | Unit, integration, contract, and E2E testing with TDD |
| LES-054 | CI/CD basics, semantic versioning, and maintenance |
| LES-055 | Database constraints and transactions, reused by Studio and cases |
| LES-078 | Browser rendering, reused by UI and accessibility paths |
| LES-084 | API engineering |
| LES-086 | Idempotency keys, rate limiting, and signed webhooks |
| LES-087 | Distributed failure and timeouts |
| LES-092 | Consensus context for formal-methods interview item `pl-0026` |
| LES-109 | Deployments and migration blast radius |
| LES-111 | Observability and load-testing vocabulary |
| LES-116 | Application security |
| LES-120 | Delivery guarantees, reused by the distributed Studio project |

## Module coverage

| Module | What the route lesson covers |
| --- | --- |
| Foundations | Testing purpose, verification versus validation, QA versus QC, testing versus debugging, defect vocabulary, cases, suites, oracles, positive and negative tests, SDLC placement, and the cost of defects |
| Methodologies | Black-box, white-box, grey-box, functional, non-functional, exploratory, regression, smoke, sanity, acceptance, ad hoc, risk-based, shift-left, shift-right, continuous, and session-based testing |
| Levels | Unit through acceptance, contract, API, database, UI, compatibility, installation, upgrade, and the testing pyramid |
| Design | Equivalence partitioning, boundaries, decision tables, state transitions, pairwise, use cases, error guessing, cause-effect, condition coverage, requirements, and risk-based selection |
| Unit | Isolation, Arrange Act Assert, fixtures, assertions, doubles, injection, parameterized tests, determinism, exceptions, and async work |
| API | Request and response validation, auth, pagination, filtering, sorting, rate limits, timeouts, retries, idempotency, mock servers, and consumer-driven contracts |
| Frontend | User-visible behavior, forms, navigation, accessibility, visual regression, responsive checks, and loading, error, empty, and network-failure states |
| E2E | Journeys, selectors, Page Object Model, isolation, waits, traces, flakes, parallel runs, and Playwright, Cypress, and Selenium as tools rather than required installs |
| Automation | Strategy, fixtures, factories, configuration, sharding, reports, artifacts, bounded retries, maintenance, ROI, and framework anti-patterns |
| Doubles | Stub, mock, spy, fake, in-memory stores, mock servers, time and randomness control, and when not to mock |
| Database | Constraints, transactions, migrations, isolation, seed data, cleanup, restore tests, and in-memory engine limits |
| Distributed | Delay, duplication, reordering, loss, partitions, leader and consistency checks, idempotency, recovery, and bounded chaos |
| Performance | Load, stress, spike, soak, capacity, percentiles, warm-up, workload modeling, and simulated versus measured results |
| Security | Authn, authz, sessions, input, encoding, CSRF, XSS, injection prevention, uploads, secrets, dependencies, and threat-model tests |
| Accessibility | WCAG, keyboard, focus, semantics, labels, contrast, alt text, responsive checks, localization, and internationalization |
| Coverage | Statement, branch, condition, path, function, mutation score, and the limits of 100 percent line coverage |
| Property | Invariants, generators, shrinking, seeds, fuzzing, differential testing, metamorphic testing, and stateful properties |
| Reliability | Failover, restore, degradation, breakers, retry storms, leaks, and long-running stability |
| CI | Pull-request gates, stages, artifacts, flakes, post-deploy smoke, rollback, ownership, and release readiness |
| Formal | Specifications, preconditions, postconditions, invariants, Hoare logic, model checking, temporal logic, design by contract, static analysis, symbolic execution, abstract interpretation, and limits |

## Honest depth note

Each module meets the required teaching sections and uses practical examples. The modules are engineering lessons on the Testing route. They are shorter than full textbook chapters. Step 19 QA courses remain the earlier catalogue and were not rewritten.
