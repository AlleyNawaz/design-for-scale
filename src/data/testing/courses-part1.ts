import type { TestingCourse, TestingLesson } from './types';

function mkL(
  id: string,
  title: string,
  minutes: number,
  summary: string,
  whyItMatters: string,
  explanation: string[],
  misconception: string,
  tradeoff: string,
  exPrompt: string,
  exSol: string,
  refTitle: string,
  refUrl: string,
): TestingLesson {
  return {
    id,
    title,
    minutes,
    summary,
    whyItMatters,
    objectives: [`Apply ${title} systematically.`, 'Avoid common anti-patterns and blind spots.'],
    explanation,
    misconception,
    tradeoff,
    exercise: { prompt: exPrompt, solution: exSol },
    quiz: {
      question: `Which statement best captures ${title}?`,
      options: [explanation[0], 'Skip assertions to boost speed', 'Run destructive checks on prod', 'Replace all tests with sleeps'],
      correctIndex: 0,
      explanation: explanation[0],
    },
    interviewPrompt: `Explain ${title} with a concrete failure it catches.`,
    references: [{ title: refTitle, url: refUrl }],
  };
}

function mkC(
  n: number,
  levelGroup: string,
  title: string,
  level: TestingCourse['level'],
  hours: number,
  summary: string,
  prereqs: string[],
  core: string[],
  standards: string[],
  dedup: string,
  lessons: TestingLesson[],
  architectures?: TestingCourse['architectures'],
): TestingCourse {
  return {
    id: `QA-${String(n).padStart(2, '0')}`,
    number: n,
    levelGroup,
    title,
    level,
    estimatedHours: hours,
    summary,
    prerequisites: prereqs,
    pairedCoreLessons: core,
    standardsReferenced: standards,
    dedupNote: dedup,
    architectures,
    lessons,
  };
}

export const TESTING_COURSES_PART1: TestingCourse[] = [
  mkC(1, 'Level 1: Foundations', 'Software Quality Engineering Foundations', 'Beginner', 4, 'Quality attributes, verification vs validation, QA vs QC, errors vs defects vs failures, defect prevention vs detection, and shared ownership.', ['CRS-12'], ['LES-053'], ['ISO/IEC 25010', 'ISTQB CTFL'], 'Focuses on quality engineering rather than repeating Git/Scrum basics.', [
    mkL('qa-01-01', 'Verification vs Validation and Shared Quality Ownership', 35, 'Separate building the product right (spec) from building the right product (user needs).', 'Catching requirements defects early costs orders of magnitude less than patching outages.', ['Verification checks conformance to specifications (reviews, unit tests, static checks).', 'Validation confirms the software actually solves the real user problem (acceptance, usability, beta).'], 'Assuming only a separate QA team owns software quality.', 'Stronger defect prevention upfront trims late rework while requiring engineering discipline.', 'Classify a code review vs a user checkout walkthrough.', 'Code review verifies spec/style; checkout walkthrough validates user value.', 'ISTQB Foundation Syllabus', 'https://www.istqb.org/'),
  ]),
  mkC(2, 'Level 1: Foundations', 'Software Testing Principles and Fundamentals', 'Beginner', 4, 'Seven core principles (presence not absence, exhaustive impossible, early testing, defect clustering, pesticide paradox, context, absence-of-errors fallacy), static vs dynamic.', ['QA-01'], ['LES-053'], ['ISTQB 7 Principles'], 'Grounded in realistic engineering examples rather than rote definitions.', [
    mkL('qa-02-01', 'Core Principles and Pesticide Paradox', 35, 'Understand why identical tests eventually stop finding new defects.', 'Exhaustive testing of complex state spaces is mathematically infeasible.', ['Early shift-left checks reduce cost exponentially compared to production hotfixes.', 'Defects cluster heavily in complex, frequently modified modules (Pareto effect).'], 'Claiming zero failing tests proves zero bugs exist in the software.', 'Repeating old regression checks prevents backslides yet rarely reveals brand-new failure modes.', 'How do you fight the pesticide paradox?', 'Rotate exploratory charters, add mutation checks, and update tests around new risks.', 'Google Testing Blog', 'https://testing.googleblog.com/'),
  ]),
  mkC(3, 'Level 1: Foundations', 'SDLC and Testing Strategy', 'Beginner', 4, 'Waterfall, Agile, Scrum, Kanban, DevOps, shift-left, shift-right, test planning, risk-based testing, quality gates, and release readiness.', ['QA-02'], ['LES-053'], ['Shift-Left & Shift-Right'], 'Connects testing cadence directly to delivery models.', [
    mkL('qa-03-01', 'Shift-Left, Shift-Right and Risk-Based Strategy', 35, 'Balance preventive design-time testing with real production telemetry.', 'Uniformly testing low-risk copy pages as heavily as payments wastes CI time.', ['Shift-left pulls static analysis, specs, and unit tests into PRs; shift-right validates canaries and SLOs live.', 'Risk score = Likelihood x Impact focuses limited engineering hours where failures hurt most.'], 'Believing shift-right replaces pre-release automated testing.', 'Higher risk-based focus accelerates releases while risking rare minor UI regressions.', 'Rank risk for payment double-charge vs footer copyright typo.', 'Double-charge is critical (high impact); typo is low priority.', 'ISTQB Agile Tester', 'https://www.istqb.org/'),
  ]),
  mkC(4, 'Level 1: Foundations', 'Requirements Analysis and Test Planning', 'Beginner', 4, 'Functional/NFR specs, acceptance criteria, eliminating ambiguity, traceability matrix, environments, entry/exit criteria, risks, and schedules.', ['QA-03'], ['LES-051'], ['Traceability Matrix'], 'Links directly to Step 6 FR/NFR lesson LES-051.', [
    mkL('qa-04-01', 'Converting Ambiguous Specs to Testable Acceptance Criteria', 35, 'Rewrite vague adjectives ("fast", "secure") into verifiable pass/fail assertions.', 'Untestable requirements guarantee disagreements right before release.', ['Given-When-Then clarifies preconditions, triggers, and observable outcomes cleanly.', 'Entry/exit criteria define objective readiness gates instead of gut feel.'], 'Writing acceptance criteria saying "system should be user-friendly".', 'Precise numeric thresholds sharpen clarity while requiring product alignment upfront.', 'Rewrite "API must be fast" as a testable NFR.', '"GET /orders returns p95 <= 150 ms at 200 RPS with 0.1% max error rate."', 'Google SRE Workbook', 'https://sre.google/workbook/table-of-contents/'),
  ]),
  mkC(5, 'Level 2: Core Methods', 'Test Case Design and Test Design Techniques', 'Intermediate', 6, 'Black-box (equivalence partitioning, boundary value analysis, decision tables, state transitions, pairwise), white-box (statement, branch, MC/DC, path), and grey-box testing.', ['QA-04'], ['LES-053'], ['EP / BVA / Decision Table'], 'Core analytical heart of effective test case design.', [
    mkL('qa-05-01', 'Black-Box & White-Box Techniques Beyond Naive Line Coverage', 45, 'Target boundaries, legal/illegal transitions, and combined condition branches systematically.', 'Most off-by-one bugs sit directly at `min-1`, `min`, `max`, and `max+1`.', ['Equivalence partitioning picks 1 sample per class; BVA tests right on every edge.', 'Branch coverage ensures both true and false paths execute; decision tables cover rule combinations.'], 'Assuming 100% statement coverage verifies every business edge case.', 'Pairwise/combinatorial design slashes test matrix explosions while risking rare 3-way interactions.', 'List boundary values for age range 18..65 inclusive.', '17, 18, 19, 42, 64, 65, 66.', 'ISTQB Test Techniques', 'https://www.istqb.org/'),
  ]),
  mkC(6, 'Level 2: Core Methods', 'Manual Testing and Exploratory Testing', 'Beginner', 4, 'Session-based exploratory testing, test charters, boundary poking, multi-step forms, uploads, permissions, evidence logs, and finding defects scripts miss.', ['QA-05'], ['LES-053'], ['Session-Based Testing'], 'Demonstrates why human curiosity complements automated checks.', [
    mkL('qa-06-01', 'Test Charters and Session-Based Exploration', 35, 'Run time-boxed 60-minute exploratory charters targeting real risks.', 'Scripted tests only verify what you already imagined; exploration uncovers surprises.', ['Good charters specify target area, resources/personas, and risk to investigate.', 'Probe empty inputs, rapid double-clicks, expired sessions, huge unicode text, and back-button navigation.'], 'Treating exploratory testing as unstructured random clicking.', 'Fast defect discovery without brittle automation maintenance, yet non-repeatable until codified.', 'Design a 30-min charter for a multi-step checkout form.', 'Explore promo codes + back button + double submit + expired card token.', 'Exploratory Testing Notes', 'https://www.satisfice.com/'),
  ]),
  mkC(7, 'Level 2: Core Methods', 'Bug Reporting and Defect Management', 'Beginner', 4, 'Defect lifecycle, severity vs priority, reproducibility, root cause, triage, verification, reopening, and writing crystal-clear actionable bug reports.', ['QA-06'], ['LES-053'], ['Defect Lifecycle'], 'Eliminates back-and-forth "cannot reproduce" churn.', [
    mkL('qa-07-01', 'Severity vs Priority and Reproducible Bug Reports', 35, 'Write concise titles, exact env, minimal steps, expected vs actual, and redacted logs.', 'Missing reproduction steps wastes hours across QA and engineering.', ['Severity measures technical impact; priority measures business urgency to fix now.', 'Always redact tokens, PII, and passwords before attaching logs or HAR traces.'], 'Assuming every high-severity bug is automatically top priority (e.g., rare legacy screen crash).', 'Detailed evidence accelerates fixes sharply at slightly higher reporting effort.', 'Give one high-severity/low-priority and one low-severity/high-priority bug.', 'Crash on deprecated admin export (high sev/low prio); wrong CEO name on homepage launch banner (low sev/high prio).', 'Atlassian Bug Triage Guide', 'https://www.atlassian.com/'),
  ]),
  mkC(8, 'Level 3: Automated Testing', 'Unit Testing and Test-Driven Development', 'Intermediate', 5, 'Pure functions, Arrange-Act-Assert, isolation, parameterized tests, pytest 9.2.0, Vitest 5.1.2 (repo uses 3.2.7), JUnit, Jest, TDD Red-Green-Refactor.', ['QA-05'], ['LES-053'], ['Vitest 5.1.2', 'pytest 9.2.0'], 'Notes repo Vitest 3.2.7 vs latest ecosystem 5.1.2 honestly.', [
    mkL('qa-08-01', 'AAA Pattern, Parameterized Tests and TDD Trade-Offs', 40, 'Write fast deterministic unit tests verifying observable behavior instead of private internals.', 'Slow or flaky unit suites stop developers from running them before committing.', ['Arrange sets up inputs/state; Act executes one behavior; Assert checks exact output/state.', 'TDD Red-Green-Refactor shines on clear business rules and algorithms, less so on fuzzy UI exploration.'], 'Testing private helper methods tightly coupled to refactors.', 'Fast isolated feedback vs zero assurance that real external DB/HTTP wiring works.', 'Name the 3 steps of TDD.', 'Red (failing test), Green (minimal code to pass), Refactor (clean while green).', 'Vitest Documentation', 'https://vitest.dev/'),
  ]),
  mkC(9, 'Level 3: Automated Testing', 'Test Doubles, Mocking and Isolation', 'Intermediate', 5, 'Dummies, fakes, stubs, mocks, spies, dependency injection, clock/RNG control, state vs interaction testing, over-mocking, and brittleness.', ['QA-08'], ['LES-053'], ['Test Doubles'], 'Prevents green suites hiding broken production wiring.', [
    mkL('qa-09-01', 'Mocks vs Stubs vs Fakes and Avoiding Over-Mocking', 40, 'Prefer real objects or faithful in-memory fakes over brittle call-count mocks.', 'Over-mocking tests your mock setup instead of real production code.', ['Stubs return canned values; fakes implement lightweight working behavior (e.g., SQLite in-memory); mocks verify interactions.', 'Inject clock and ID generators so tests never sleep or depend on wall time.'], 'Mocking the database query layer in a SQL repository test.', 'Heavy mocking boosts speed while eroding real SQL/serialization integration confidence.', 'Contrast a Fake vs a Mock for a repository.', 'Fake holds real map/SQLite state queried normally; Mock asserts `save()` was called once.', 'Martin Fowler Mocks Aren\'t Stubs', 'https://martinfowler.com/articles/mocksArentStubs.html'),
  ]),
  mkC(10, 'Level 3: Automated Testing', 'Integration Testing', 'Intermediate', 5, 'Component/DB/API integration, real ephemeral dependencies, Testcontainers, Docker Compose fixtures, transaction rollback isolation, and cleanup.', ['QA-09'], ['LES-053', 'LES-062'], ['Testcontainers'], 'Catches SQL dialect, serialization, and migration errors mocks miss.', [
    mkL('qa-10-01', 'Real Ephemeral Dependencies with Testcontainers', 40, 'Spin up real PostgreSQL/Redis containers scoped cleanly per test suite.', 'In-memory SQLite fakes often miss Postgres JSONB, locks, and strict types.', ['Transaction rollbacks or unique test schemas isolate parallel runs cleanly without manual wipes.', 'Containerized integration checks run slower than unit tests, so execute them in a dedicated CI stage.'], 'Sharing one persistent staging database across all developers CI runs.', 'High real-world fidelity vs Docker startup time and memory cost.', 'Why test Postgres repositories against real Postgres?', 'Locks, SQL syntax, partial indexes, and MVCC behavior differ subtly across DB engines.', 'Testcontainers Docs', 'https://testcontainers.com/'),
  ]),
  mkC(11, 'Level 3: Automated Testing', 'API Testing and Automation', 'Intermediate', 5, 'REST & GraphQL validation, status codes, headers, schemas, auth/authz negative tests, pagination, filtering, idempotency, rate limits, Postman/Newman, pytest, Playwright API.', ['QA-10'], ['LES-084'], ['OpenAPI', 'Playwright 1.66.0'], 'Focuses on verification contracts beyond Step 8 API design.', [
    mkL('qa-11-01', 'Schema, AuthZ Negative Paths and Idempotency Testing', 40, 'Validate happy paths AND 400/401/403/404/409/429 responses cleanly.', 'Missing cross-tenant 403 checks let authorization bugs slip straight into prod.', ['Verify duplicate `Idempotency-Key` POST retries return identical result without double charging.', 'Run automated contract/schema checks validating every JSON field type and required key.'], 'Only testing HTTP 200 OK happy paths with admin credentials.', 'API tests run much faster and more stably than full browser click suites.', 'List 3 negative tests for `GET /tenants/:t/invoices/:id`.', 'Unauthenticated (401), wrong-tenant token (403/404), malformed ID (400).', 'Playwright API Testing', 'https://playwright.dev/docs/api-testing'),
  ]),
  mkC(12, 'Level 3: Automated Testing', 'Database Testing and Data Validation', 'Intermediate', 5, 'Schema/constraint checks, FK/unique/NOT NULL, transactions/rollbacks, migrations (expand-contract), seed data, backup restore verification.', ['QA-10', 'CRS-14'], ['LES-062', 'LES-109'], ['PostgreSQL', 'SQLite'], 'Never runs destructive scripts on production databases.', [
    mkL('qa-12-01', 'Testing Migrations, Constraints and Rollbacks Safely', 40, 'Apply migrations forward + backward against seeded staging copies.', 'Untested schema migrations lock hot tables or silently drop columns.', ['Test NOT NULL, CHECK, UNIQUE, and FK rejections explicitly with invalid inserts.', 'Verify concurrent double-spend races using conditional updates or row locks.'], 'Assuming ORM unit tests verify real DB constraint enforcement.', 'Real DB tests catch constraint gaps while requiring clean teardown fixtures.', 'How do you test an expand-contract rename migration?', 'Verify old app version works during expand/dual-write and new version works before contract drop.', 'PostgreSQL Docs', 'https://www.postgresql.org/docs/'),
  ]),
  mkC(13, 'Level 3: Automated Testing', 'UI Testing and Browser Automation', 'Intermediate', 6, 'Playwright 1.66.0, Selenium, Cypress compared; accessible role/label locators, web-first auto-waiting assertions, auth state reuse, uploads, responsive & cross-browser checks.', ['QA-11'], ['LES-078'], ['Playwright 1.66.0', 'WCAG'], 'Explicitly bans brittle fixed sleeps in favor of auto-waiting assertions.', [
    mkL('qa-13-01', 'Resilient Role Locators and Auto-Waiting Assertions', 45, 'Locate buttons/inputs by accessible role and label instead of fragile CSS/XPath.', 'Hardcoded `waitForTimeout(3000)` slows suites and still flakes on slow CI runners.', ['Playwright 1.66.0 auto-waits for visibility, actionability, and web-first assertions across Chromium/Firefox/WebKit.', 'Accessible locators validate usability and test stability simultaneously.'], 'Targeting `.css-18x3ab > div:nth-child(4)` for critical checkout buttons.', 'Playwright runs fast multi-context parallelism; Selenium fits wide legacy grid ecosystems.', 'Why replace `sleep(2000)` with `expect(locator).toBeVisible()`?', 'Web-first assertions poll deterministically until ready or timeout cleanly.', 'Playwright Best Practices', 'https://playwright.dev/docs/best-practices'),
  ]),
  mkC(14, 'Level 3: Automated Testing', 'End-to-End Testing', 'Intermediate', 5, 'Critical user journeys, auth/session setup, data isolation, cleanup, parallel sharding, failure trace artifacts, and keeping E2E lean.', ['QA-13'], ['LES-053'], ['Playwright Trace'], 'Prevents slow brittle ice-cream-cone suites.', [
    mkL('qa-14-01', 'Designing Lean, Parallel, Isolated E2E Suites', 40, 'Test 10-20 revenue/auth journeys deeply instead of duplicating unit logic.', 'E2E tests break far more often from timing/network noise than unit tests.', ['Provision unique test users via API setup rather than clicking login UI before every test.', 'Capture traces, console logs, and screenshots strictly on failure for rapid triage.'], 'Running 400 UI tests covering every validation regex permutation.', 'Broad system confidence vs higher runtime, infra cost, and maintenance.', 'How do you eliminate state collisions during parallel E2E runs?', 'Create fresh isolated user/tenant fixtures per worker and avoid shared mutable seed rows.', 'Playwright Sharding', 'https://playwright.dev/docs/test-sharding'),
  ]),
  mkC(15, 'Level 4: Advanced Testing', 'Contract Testing and Service Boundaries', 'Advanced', 5, 'Consumer-driven contracts (Pact-JVM v4.7.6, Pact Broker v2.125.0), schema evolution, backward compatibility, event/message contracts, independent deploys.', ['QA-11', 'CRS-20'], ['LES-084', 'LES-120'], ['Pact', 'JSON Schema'], 'Decouples microservice release verification from full E2E staging.', [
    mkL('qa-15-01', 'Consumer-Driven Contracts with Pact and Message Schemas', 40, 'Verify consumer expectations directly against provider handlers without full staging stacks.', 'Shared E2E staging environments routinely fail when one unrelated team breaks a deploy.', ['Consumers record exact fields they read; providers verify every consumer pact prior to merge.', 'Combine HTTP contracts with Avro/Protobuf/JSON Schema compatibility checks on Kafka events.'], 'Thinking provider unit tests alone catch breaking field renames.', 'Fast isolated compatibility gates vs upfront contract broker coordination.', 'Why verify consumer-driven instead of only provider-published docs?', 'Providers learn immediately which fields real consumers depend on before removing them.', 'Pact Documentation', 'https://docs.pact.io/'),
  ]),
  mkC(16, 'Level 4: Advanced Testing', 'Property-Based and Generative Testing', 'Advanced', 5, 'Invariants, preconditions/postconditions, randomized generators, shrinking minimal counterexamples, stateful/model-based & metamorphic testing (Hypothesis, fast-check).', ['QA-08'], ['LES-053'], ['Hypothesis', 'fast-check'], 'Finds subtle edge cases humans rarely write manually.', [
    mkL('qa-16-01', 'Invariants, Round-Trips and Automatic Shrinking', 40, 'Assert universal properties (`decode(encode(x)) === x`) across hundreds of generated inputs.', 'Handpicked examples confirm your assumptions; generators break them.', ['Shrinking reduces a 500-char failing string down to the tiniest counterexample (`"\\0"`).', 'Seed failing runs deterministically so CI reproduces exact failures reliably.'], 'Re-implementing the exact production formula inside the property test assertion.', 'Huge edge-case discovery vs slightly trickier property formulation.', 'Name 3 strong properties for a sorting function.', 'Same length, exact same element multiset, and monotonically non-decreasing pairs.', 'fast-check Docs', 'https://fast-check.dev/'),
  ]),
  mkC(17, 'Level 4: Advanced Testing', 'Mutation Testing and Test Suite Quality', 'Advanced', 5, 'Mutants, operators (flip `<` to `<=`, drop return), mutation score, equivalent mutants, surviving vs killed mutants (Stryker, mutmut, PIT).', ['QA-05', 'QA-08'], ['LES-053'], ['Stryker', 'PIT', 'mutmut'], 'Proves quantitatively why line coverage alone misleads.', [
    mkL('qa-17-01', 'Killing Surviving Mutants to Strengthen Assertions', 40, 'Seed tiny deliberate bugs and verify your test suite actually fails.', 'A test executing every line with zero assertions hits 100% coverage and 0% mutation score.', ['Mutation score = `killed / (killed + survived)` excluding provably equivalent mutants.', 'Run mutation testing incrementally on changed files/critical modules to stay fast in CI.'], 'Running full-repo mutation testing synchronously on every tiny PR.', 'Sharpest measure of assertion strength vs substantial CPU runtime.', 'What does a surviving mutant changing `>=` to `>` tell you?', 'You are missing an exact boundary-value assertion right at the equality edge.', 'Stryker Mutator Docs', 'https://stryker-mutator.io/'),
  ]),
  mkC(18, 'Level 4: Advanced Testing', 'Static Analysis and Code Quality Testing', 'Intermediate', 4, 'Linting, formatting, type checking, complexity, dead code, dependency audits, Semgrep/SonarQube/ESLint/Ruff/mypy quality gates.', ['QA-02'], ['LES-053'], ['ESLint', 'TypeScript', 'Semgrep'], 'Separates compile-time bug prevention from runtime verification.', [
    mkL('qa-18-01', 'Combining Linters, Type Checkers and SAST Safely', 35, 'Catch type errors, unsafe sinks, and style drift in seconds before tests run.', 'Static tools inspect every branch including unreachable error handlers cheaply.', ['Separate formatter (zero opinion churn), type checker (soundness), linter (bugs), and SAST (security sinks).', 'Tune rulesets deliberately so noisy false positives do not train developers to ignore warnings.'], 'Using ESLint rules as a replacement for behavioral unit tests.', 'Instant whole-codebase scan vs inability to prove runtime business logic.', 'Contrast type checking vs dynamic testing.', 'Type checking prevents entire classes of shape errors statically; dynamic tests verify actual runtime outputs.', 'Semgrep Docs', 'https://semgrep.dev/docs/'),
  ]),
];
