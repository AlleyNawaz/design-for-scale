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
    objectives: [`Execute ${title} safely.`, 'Evaluate trade-offs and edge cases.'],
    explanation,
    misconception,
    tradeoff,
    exercise: { prompt: exPrompt, solution: exSol },
    quiz: {
      question: `What is the key engineering rule in ${title}?`,
      options: [explanation[0], 'Skip safety limits', 'Ignore tail latency', 'Delete test artifacts'],
      correctIndex: 0,
      explanation: explanation[0],
    },
    interviewPrompt: `Explain ${title} and how you validate it in CI/CD or staging.`,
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

export const TESTING_COURSES_PART2: TestingCourse[] = [
  mkC(19, 'Level 5: Specialized QE', 'Performance Testing', 'Advanced', 7, 'Workload modeling, Little Law, concurrency, p50/p95/p99, load/stress/spike/soak/volume/capacity tests using Grafana k6 v2.4.0, Locust, JMeter, Gatling.', ['QA-11', 'CRS-23'], ['LES-097', 'LES-112'], ['Grafana k6 v2.4.0'], 'Focuses on test design and bottleneck analysis without repeating Step 9 theory.', [
    mkL('qa-19-01', 'Workload Modeling, Coordinated Omission and k6 v2.4', 45, 'Model realistic arrival rates, warm caches, and separate load, stress, spike, and soak runs.', 'Generating traffic from one saturated laptop measures the laptop, not the API.', ['Use open-model arrival rates in k6 to avoid coordinated omission hiding slowdowns.', 'Soak tests reveal slow memory/connection leaks invisible in 5-minute load checks.'], 'Checking only average response time instead of p95 and p99 tails.', 'Realistic multi-generator load tests cost staging budget yet prevent launch-day meltdowns.', 'Estimate RPS for 100 VUs, 200ms RT, and 1.8s think time.', 'RPS = 100 / (0.2 + 1.8) = 50 RPS.', 'Grafana k6 Docs', 'https://grafana.com/docs/k6/latest/'),
  ]),
  mkC(20, 'Level 5: Specialized QE', 'Web Performance and Frontend Quality Testing', 'Intermediate', 5, 'Core Web Vitals (LCP, INP, CLS), waterfalls, bundle splitting, caching, fonts/images, Lighthouse, DevTools, WebPageTest, budgets.', ['QA-13'], ['LES-078'], ['Core Web Vitals'], 'Connects LES-078 browser rendering directly to automated performance budgets.', [
    mkL('qa-20-01', 'Lab vs Field Web Vitals and Bundle Budgets', 40, 'Enforce CI bundle caps alongside real-user field telemetry (RUM).', 'A 100 Lighthouse desktop score can still stall on a throttled mid-tier phone.', ['Track LCP (load), INP (responsiveness), and CLS (visual stability) in both lab and RUM.', 'Enforce gzip/brotli JS chunk budgets inside Vite/CI builds.'], 'Treating one fast developer MacBook run as proof of global web speed.', 'Strict CI budgets block bloat early while requiring conscious dependency review.', 'Why measure INP alongside LCP?', 'Fast paint means little if heavy hydration freezes taps for 600ms.', 'web.dev Vitals', 'https://web.dev/articles/vitals'),
  ]),
  mkC(21, 'Level 5: Specialized QE', 'Security Testing and Application Validation', 'Advanced', 6, 'Authorized OWASP WSTG testing: auth, authz/IDOR, sessions, validation, encoding, uploads, rate limits, headers, SCA, secrets, config verification.', ['QA-11', 'CRS-29'], ['LES-116'], ['OWASP WSTG'], 'Strictly authorized local/training environments only; complements Step 14.', [
    mkL('qa-21-01', 'Authorized AuthZ/IDOR Verification and Control Testing', 45, 'Prove negative security controls hold on every sensitive endpoint.', 'Security regressions re-open silently during routine feature refactors.', ['Test unauthenticated (401), wrong-role (403), and cross-tenant ID swaps automatically in CI.', 'Pair SAST/SCA/secret scanning with safe local DAST against staging/ephemeral apps only.'], 'Testing unauthorized public targets or skipping written scope approval.', 'Automated security gates block obvious regressions yet cannot replace threat modeling.', 'How do you verify a fixed IDOR bug stays fixed?', 'Add an integration test attempting Tenant A token reading Tenant B record ID asserting 403/404.', 'OWASP WSTG', 'https://owasp.org/www-project-web-security-testing-guide/'),
  ]),
  mkC(22, 'Level 5: Specialized QE', 'Accessibility Testing', 'Intermediate', 5, 'WCAG POUR principles, keyboard navigation, focus order, screen readers, forms, contrast (>=4.5:1 AA), axe-core, Lighthouse, manual checks.', ['QA-13'], ['LES-078'], ['WCAG 2.2 AA', 'axe-core'], 'Shows honestly why automated scans catch only ~30-40% of real issues.', [
    mkL('qa-22-01', 'Automated axe-core Plus Manual Keyboard/Screen-Reader Checks', 40, 'Verify contrast, semantics, tab order, escape-to-close dialogs, and ARIA live announcements.', 'Automated scanners miss confusing tab order, bad alt text meaning, and trapped focus.', ['Check normal text luminance contrast >= 4.5:1 (AA) and >= 7:1 (AAA).', 'Verify every interactive button/tab works using keyboard Tab/Enter/Space/Escape alone.'], 'Claiming 100% accessibility compliance from a single Lighthouse run.', 'Combining CI axe-core with manual checklists catches both structural and UX barriers.', 'Why verify `role="status"` and `aria-live="polite"` on lab updates?', 'Screen readers otherwise stay silent when dynamic calculations update.', 'W3C WCAG 2.2', 'https://www.w3.org/TR/WCAG22/'),
  ]),
  mkC(23, 'Level 5: Specialized QE', 'Cross-Browser, Device and Compatibility Testing', 'Intermediate', 4, 'Chromium/Firefox/WebKit differences, touch vs pointer, 320px..1440px responsive breakpoints, slow networks, prioritized compatibility matrices.', ['QA-13'], ['LES-078'], ['Responsive Matrix'], 'Prioritizes coverage by real user share rather than buying 50 phones.', [
    mkL('qa-23-01', 'Prioritizing Matrices Without Testing Every Device', 35, 'Test core engines across 320px mobile, tablet, and desktop widths.', 'Trying to test every OS x browser x screen explodes CI cost exponentially.', ['Cover top browser engines plus lowest/narrowest supported phone viewport (320px-360px).', 'Throttle network and CPU occasionally to expose race conditions hidden on gigabit fiber.'], 'Testing solely on one 1440px wide Chromium laptop.', 'Targeted matrices balance risk reduction sharply against CI duration.', 'Name 3 common defects visible at 320px mobile width.', 'Horizontal overflow, clipped modals, and sub-44px overlapping tap targets.', 'Playwright Devices', 'https://playwright.dev/docs/emulation'),
  ]),
  mkC(24, 'Level 5: Specialized QE', 'Visual Regression and Snapshot Testing', 'Intermediate', 4, 'Perceptual pixel diff, masking dynamic timestamps/avatars, font pinning, DOM snapshots vs visual screenshots, baseline review.', ['QA-13'], ['LES-078'], ['Visual Diff'], 'Prevents blind snapshot updating.', [
    mkL('qa-24-01', 'Stable Visual Diffs and Avoiding Snapshot Fatigue', 35, 'Mask dynamic regions and run inside deterministic container fonts.', 'Huge unreviewed snapshot diffs get blindly overwritten with `--update`.', ['Freeze clocks, seed avatars, and disable CSS animations prior to screenshot capture.', 'Prefer small focused component assertions over massive multi-screen DOM dumps.'], 'Assuming DOM unit tests catch broken CSS z-index overlaps.', 'Perceptual visual checks catch layout regressions well at higher baseline review overhead.', 'Why pin OS fonts inside visual regression CI containers?', 'Subtle anti-aliasing differences across Mac vs Linux trigger noisy false diffs.', 'Playwright Visual Comparisons', 'https://playwright.dev/docs/test-snapshots'),
  ]),
  mkC(25, 'Level 6: Continuous QE', 'Test Data Management and Environment Engineering', 'Intermediate', 5, 'Synthetic factories, deterministic seeds, PII masking, ephemeral PR environments, isolation, cleanup, external fakes.', ['QA-10'], ['LES-062'], ['Synthetic Factories'], 'Zero real production PII inside dev/test databases.', [
    mkL('qa-25-01', 'Synthetic Data Factories and Ephemeral Environments', 40, 'Generate minimal valid objects per test using builder factories.', 'Shared static JSON fixtures break dozens of tests whenever one schema field changes.', ['Factories keep test intent obvious by specifying only overridden fields relevant to the assertion.', 'Ephemeral per-PR stacks isolate concurrent feature branches completely.'], 'Dumping unmasked production customer tables into local laptops.', 'Ephemeral environments erase drift while adding cloud teardown automation work.', 'Why avoid giant shared fixture files?', 'Hidden coupling makes tests brittle and obscures which field caused the assertion.', 'Faker Safety Patterns', 'https://martinfowler.com/bliki/TestData.html'),
  ]),
  mkC(26, 'Level 6: Continuous QE', 'Test Automation Architecture and Framework Design', 'Advanced', 5, 'POM, Screenplay, fixtures, data-driven vs modular helpers, parallel shards, tagging, configuration, retry policies, automation ROI.', ['QA-14'], ['LES-053'], ['POM / Screenplay'], 'Avoids over-engineered abstraction wrappers.', [
    mkL('qa-26-01', 'Maintainable POM, Fixtures and Tagging Strategy', 40, 'Encapsulate fragile selectors inside clean helpers without hiding assertions.', 'Deep inheritance hierarchies make simple test edits painful to trace.', ['Prefer composable fixtures (`authenticatedPage`) over deep base-class inheritance.', 'Tag `@smoke`, `@regression`, `@slow` to match fast PR gates vs nightly runs.'], 'Writing assertions hidden deep inside page-object helper methods.', 'Thin abstractions curb churn; excessive DSL wrappers hurt readability.', 'When is Page Object Model overkill?', 'On tiny 3-page static apps or single-purpose component tests.', 'Playwright POM Guide', 'https://playwright.dev/docs/pom'),
  ]),
  mkC(27, 'Level 6: Continuous QE', 'CI/CD Test Automation and Quality Gates', 'Advanced', 5, 'Tiered pipeline stages (lint/type -> unit -> contract/integration -> E2E/perf/security), GitHub Actions/GitLab/Jenkins, artifacts, post-deploy smoke.', ['QA-26', 'CRS-27'], ['LES-054', 'LES-109'], ['GitHub Actions'], 'Integrates Step 13 pipelines strictly as test gating.', [
    mkL('qa-27-01', 'Tiered Quality Gates and Fast-Fail CI', 40, 'Run cheapest high-signal checks first; defer heavy E2E/soak suites intelligently.', 'Running 45-minute full suites on every typo fix kills developer throughput.', ['Upload failure traces/reports as CI artifacts while keeping successful PR checks fast.', 'Run post-deployment read-only smoke checks automatically with rollback triggers.'], 'Silencing failing test steps with `continue-on-error: true` permanently.', 'Tiered gates balance rapid PR flow against deep nightly regression safety.', 'Order these checks fastest-to-slowest: E2E, lint/type, unit, soak.', 'lint/type -> unit -> integration/contract -> targeted E2E -> nightly soak.', 'GitHub Actions Docs', 'https://docs.github.com/en/actions'),
  ]),
  mkC(28, 'Level 6: Continuous QE', 'Flaky Tests, Test Debugging and Failure Analysis', 'Advanced', 5, 'Timing races, shared state, order dependence, timezones, parallel collisions, retry masking, failure classification, quarantine SLA.', ['QA-27'], ['LES-053'], ['Flaky Triage'], 'Forbids infinite CI reruns hiding real bugs.', [
    mkL('qa-28-01', 'Root-Causing Flakes Instead of Masking with Retries', 40, 'Classify failures cleanly: product bug, broken test, infra flake, or external dep.', 'Blindly retrying failed suites wastes CI compute and lets real race conditions ship.', ['Fix flakes by injecting clocks, isolating DB rows, and awaiting observable state instead of sleeps.', 'Quarantine chronic flakes out of blocking merge gates with an owner and SLA to fix or delete.'], 'Setting `retries: 5` globally and celebrating green pipelines.', 'Quarantine keeps PRs unblocked while requiring disciplined backlog resolution.', 'Why does passing only on retry indicate risk?', 'Intermittent timing races often correspond directly to real concurrency bugs under load.', 'Google Flaky Tests Guide', 'https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html'),
  ]),
  mkC(29, 'Level 7: Enterprise & AI', 'Distributed Systems and Event-Driven Testing', 'Advanced', 6, 'Timeouts, retries, duplicate delivery, ordering, eventual consistency, replication lag, idempotency, outbox/saga, DLQ validation, replay.', ['QA-15', 'CRS-21', 'CRS-31'], ['LES-087', 'LES-120'], ['Idempotency / Outbox'], 'Tests asynchronous reliability without duplicating Step 10/11 theory.', [
    mkL('qa-29-01', 'Testing Duplicates, Replays and Eventual Consistency', 45, 'Verify consumers handle redelivered and out-of-order events idempotently.', 'Single happy-path synchronous tests never catch double-billing during broker retries.', ['Poll observable state with bounded timeouts (`eventually`) instead of arbitrary sleeps.', 'Verify dead-letter queue routing on poison payloads plus clean replay after fix.'], 'Assuming Kafka or webhooks deliver every message exactly once in order.', 'Deterministic simulated broker harnesses run fast while real staging catches network timing.', 'How do you prove a payment consumer is idempotent?', 'Deliver the exact same event ID twice in a test and assert exactly 1 ledger debit.', 'Distributed Testing Notes', 'https://martinfowler.com/articles/practical-test-pyramid.html'),
  ]),
  mkC(30, 'Level 7: Enterprise & AI', 'Chaos Engineering and Resilience Testing', 'Advanced', 5, 'Hypothesis-driven experiments, steady state, fault injection, latency/packet loss, blast radius, abort triggers, LitmusChaos/Chaos Mesh.', ['QA-29', 'CRS-28'], ['LES-113'], ['LitmusChaos', 'Chaos Mesh'], 'Strictly safe local/staging hypotheses; zero uncontrolled prod chaos.', [
    mkL('qa-30-01', 'Hypothesis-Driven Chaos vs Random Failure', 40, 'Define measurable steady state, limit blast radius, and automate abort conditions.', 'Randomly killing servers with no hypothesis or monitoring teaches nothing.', ['Verify circuit breakers, fallback caches, and health checks recover cleanly after injected fault.', 'Run game days in staging before carefully scoped progressive experiments.'], 'Assuming chaos engineering means breaking production randomly without rollbacks.', 'Controlled experiments uncover hidden single points of failure before real outages hit.', 'List 4 required elements of a chaos experiment plan.', 'Steady-state metric, hypothesis, bounded blast radius, and explicit rollback/abort trigger.', 'Principles of Chaos', 'https://principlesofchaos.org/'),
  ]),
  mkC(31, 'Level 7: Enterprise & AI', 'Data Pipeline and Data Quality Testing', 'Advanced', 5, 'Schema, nulls, uniqueness, referential integrity, freshness, ranges, distribution drift, idempotent backfills, dbt tests, Great Expectations, Soda.', ['QA-12', 'CRS-32'], ['LES-123'], ['dbt tests', 'Great Expectations', 'Soda'], 'Validates Step 16 data pipelines without repeating warehouse architecture.', [
    mkL('qa-31-01', 'Write-Audit-Publish (WAP) and Idempotent Backfill Tests', 40, 'Run quality assertions on staged partitions before promoting Gold tables.', 'Green DAG exit codes still publish silent zero-row or duplicate revenue bugs.', ['Re-run the exact same date partition twice and verify row count and sum remain identical.', 'Check freshness SLA, PK uniqueness, non-nulls, accepted enum values, and volume anomalies.'], 'Checking only that SQL executed without syntax error.', 'Comprehensive WAP checks add brief latency while blocking executive dashboard incidents.', 'What test proves a daily ETL job is backfill-safe?', 'Run partition `dt=2026-12-01` twice consecutively and assert identical count and SUM(amount).', 'dbt Testing Docs', 'https://docs.getdbt.com/docs/build/data-tests'),
  ]),
  mkC(32, 'Level 7: Enterprise & AI', 'AI and Machine Learning Testing', 'Advanced', 6, 'Deterministic vs probabilistic checks, dataset leakage tests, drift (PSI), robustness/fairness, golden datasets, RAG recall/faithfulness, agent tool gates, model version comparisons.', ['QA-28', 'AI-33'], ['LES-126', 'LES-130'], ['Golden Evals', 'OWASP LLM 2026'], 'Extends Step 18 AI with concrete test-engineering discipline.', [
    mkL('qa-32-01', 'Testing Probabilistic Models, RAG and Bounded Agents', 45, 'Combine exact deterministic assertions (schemas, ACLs, tool caps) with statistical eval thresholds.', 'Exact string equality breaks immediately on valid paraphrased LLM answers.', ['Test host tool authorization, tenant pre-filters, and JSON schemas 100% deterministically.', 'Evaluate RAG Recall@K and faithfulness against versioned golden datasets on every prompt/model change.'], 'Testing an LLM app strictly with 3 manual ad-hoc chat prompts.', 'Statistical golden CI runs cost modest tokens yet prevent silent quality collapses.', 'How do you separate RAG tests from LLM tests?', 'Assert expected chunk IDs appear in retrieved top-K first, then evaluate answer groundedness.', 'OWASP GenAI 2026', 'https://genai.owasp.org/'),
  ]),
  mkC(33, 'Level 7: Enterprise & AI', 'Testing Observability and Quality Metrics', 'Intermediate', 4, 'Pass/fail/duration, branch/mutation, flaky rate, defect escape rate, MTTD/MTTR, automation cost, rejecting vanity metrics.', ['QA-28'], ['LES-110'], ['DORA & Quality Metrics'], 'Separates actionable quality signals from vanity counts.', [
    mkL('qa-33-01', 'Actionable Metrics vs Vanity Test Counts', 35, 'Track defect escape rate, flaky rate, pipeline duration, and mutation strength together.', 'Celebrating "10,000 tests written" says nothing if prod outages still spike.', ['Defect escape rate = `prod defects / total defects` exposes weak pre-release detection.', 'Combine speed (PR feedback time) with safety (escaped defects + flaky %).'], 'Tying engineer bonuses to raw line-coverage percentages.', 'Balanced scorecards prevent gaming while keeping dashboards focused.', 'Why is rising flaky rate an urgent reliability tax?', 'Erodes developer trust in CI so real bug failures get ignored and rerun blindly.', 'DORA Research', 'https://dora.dev/'),
  ]),
  mkC(34, 'Level 7: Enterprise & AI', 'Advanced Testing Research and Specialized Methods', 'Expert', 5, 'Model-based testing, formal methods intro, invariants, symbolic/concolic concepts, coverage-guided & grammar fuzzing (AFL++/libFuzzer/Jazzer), differential, metamorphic, concurrency/leak testing.', ['QA-16', 'QA-17'], ['LES-053'], ['AFL++', 'libFuzzer', 'Jazzer'], 'Honest applicability and cost bounds for specialized verification.', [
    mkL('qa-34-01', 'Fuzzing, Differential and Metamorphic Testing', 40, 'Find crashes, parser edge cases, and subtle bugs lacking explicit test oracles.', 'Parsers, codecs, and security boundaries fail fatally on weird crafted inputs.', ['Coverage-guided fuzzing mutates inputs toward newly uncovered basic blocks automatically.', 'Metamorphic testing compares outputs across transformed inputs (e.g., query synonyms) when exact truth is unknown.'], 'Assuming formal verification is practical for every CRUD web screen.', 'Deep verification pays off on critical parsers, ledgers, and crypto boundaries.', 'When does differential testing shine?', 'Compare a refactored fast engine against a trusted legacy reference on identical random inputs.', 'AFL++ Docs', 'https://aflplus.plus/'),
  ]),
  mkC(35, 'Level 7: Enterprise & AI', 'Enterprise Quality Engineering and Test Strategy', 'Expert', 5, 'Quality governance, risk management, standards, shared infra, contracts, production feedback, maturity, cost, and startup vs regulated vs enterprise strategies.', ['QA-27', 'QA-33'], ['LES-159'], ['Enterprise QE'], 'Shows clearly why one strategy never fits every org.', [
    mkL('qa-35-01', 'Tailoring Quality Governance by Context and Risk', 40, 'Scale rigor from lean startup smoke checks to audited regulated traceability.', 'Copying heavy bank sign-off bureaucracy onto a 4-person startup stalls shipping.', ['Central platform QE teams enable self-service test runners, ephemeral envs, and contract brokers.', 'Feed every production incident straight back into a permanent regression test or guardrail.'], 'Creating an isolated bottleneck QA gate disconnected from feature developers.', 'High-trust automation empowers fast delivery with transparent residual risk.', 'How does banking QA differ from consumer app QA?', 'Banks prioritize auditability, reconciliation, idempotency, and strict compliance over rapid visual tweaks.', 'Accelerate / DORA', 'https://dora.dev/'),
  ]),
  mkC(36, 'Level 7: Enterprise & AI', 'End-to-End Quality Engineering and Real-World Case Studies', 'Expert', 7, '20 complete simulated quality strategies spanning e-commerce, banking, healthcare, social, payments, messaging, search, geo, video, SaaS, orders, EDA, data pipelines, ML API, RAG, AI agents, web, cloud, mobile, multi-region.', ['QA-29', 'QA-31', 'QA-32', 'QA-35'], ['LES-053', 'LES-110', 'LES-126'], ['End-to-End QE'], 'Synthesizes all 36 courses. All hypothetical scenarios labeled educational simulations.', [
    mkL('qa-36-01', 'Synthesizing Complete Test Strategies Across 20 Domains', 50, 'Map requirements, risks, layers, data, automation, perf, security, a11y, monitoring, and rollback.', 'Every product demands a tailored mix rather than a copy-paste pyramid.', ['Combine unit/property foundations, API/contract gates, targeted E2E journeys, performance baselines, authorized security checks, and prod smoke monitoring.', 'Document explicit exit criteria and rollback triggers before release day.'], 'Running identical E2E-heavy suites across fintech, search, and RAG products.', 'Deep multi-layer strategies cut escapes cleanly while demanding strong test architecture.', 'Outline a test strategy for a multi-tenant RAG assistant.', 'Unit/chunker tests -> ACL pre-filter integration -> golden Recall@K/faithfulness CI -> OWASP LLM 2026 injection suite -> load/TTFT check -> canary evals.', 'Google Testing Docs', 'https://testing.googleblog.com/'),
  ], [
    { title: '1. E-Commerce Platform', summary: 'Checkout journeys, cart race tests, flash-sale load.', keyControls: ['Playwright E2E', 'Inventory race', 'k6 spike'] },
    { title: '2. Banking App (Synthetic)', summary: 'Double-entry invariants, audit logs, authz checks.', keyControls: ['Property tests', 'IDOR suite', 'Reconciliation'] },
    { title: '3. Healthcare App (Synthetic)', summary: 'RBAC privacy, WCAG AA, traceability matrix.', keyControls: ['No real PII', 'axe-core + manual', 'Audit trail'] },
    { title: '4. Social Network', summary: 'Feed latency, privacy blocks, media upload limits.', keyControls: ['Rate limits', 'Block-list authz', 'Soak tests'] },
    { title: '5. Payment Sandbox Flow', summary: 'Idempotency keys, webhook signatures, double retry.', keyControls: ['HMAC verify', 'Replay dedup', 'Sandbox only'] },
    { title: '6. Real-Time Messaging', summary: 'Ordering, reconnect replay, WebSocket fanout.', keyControls: ['Dup delivery', 'Disconnect chaos', 'Multi-tab'] },
    { title: '7. Search Engine', summary: 'Analyzer symmetry, NDCG regressions, deep paging.', keyControls: ['Golden queries', 'search_after', 'Shard skew'] },
    { title: '8. Geospatial Web App', summary: 'Geohash seam neighbors, CRS distortion, geofence jitter.', keyControls: ['Boundary tests', 'EPSG check', 'Ray-cast'] },
    { title: '9. Video Streaming', summary: 'Adaptive bitrate switches, seek latency, CDN fail.', keyControls: ['Network throttle', 'DRM authz', 'Multi-browser'] },
    { title: '10. Multi-Tenant SaaS', summary: 'Strict tenant isolation across DB, cache, search, API.', keyControls: ['Cross-tenant matrix', 'RLS checks', 'Quota caps'] },
    { title: '11. Distributed Order Mgmt', summary: 'Saga compensation, outbox replay, partial outage.', keyControls: ['Contract tests', 'Fault inject', 'Idempotency'] },
    { title: '12. Event-Driven Microservices', summary: 'Schema compat, poison DLQ handling, consumer lag.', keyControls: ['Avro/JSON schema', 'DLQ verify', 'Chaos'] },
    { title: '13. Data Processing Pipeline', summary: 'WAP gates, idempotent backfills, freshness SLAs.', keyControls: ['dbt tests', '2x rerun equal', 'Drift check'] },
    { title: '14. ML Prediction API', summary: 'Train-only scaler, PR-AUC, PSI drift, shadow rollout.', keyControls: ['Leakage test', 'Calibration', 'Latency SLA'] },
    { title: '15. RAG Knowledge Assistant', summary: 'ACL pre-filter, Recall@K, faithfulness, delete sync.', keyControls: ['Golden dataset', 'Orphan sweep', 'Citations'] },
    { title: '16. AI Agent Workflow', summary: 'Tool allowlists, maxSteps, human approvals, injections.', keyControls: ['OWASP 2026', 'Schema strict', 'Cost cap'] },
    { title: '17. High-Traffic Web App', summary: 'Core Web Vitals budgets, CDN cache headers, spikes.', keyControls: ['Bundle caps', 'RUM check', 'k6 load'] },
    { title: '18. Cloud-Native Enterprise', summary: 'IaC policy tests, K8s probes/PDBs, rollback drills.', keyControls: ['OPA/policy', 'Canary gate', 'DR restore'] },
    { title: '19. Mobile App + Backend', summary: 'Offline sync, weak cellular, backward API compat.', keyControls: ['Pact v2/v1', 'Touch a11y', '320px view'] },
    { title: '20. Multi-Region App', summary: 'Region failover, DNS TTL, RPO/RTO game days.', keyControls: ['Active-active', 'Split-brain', 'Synthetic'] },
  ]),
];
