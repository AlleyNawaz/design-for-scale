import type { RweRubricCriterion } from './types';

type RawCrit = [string, string, string, string, string, string, string, string, string];

const RAW: RawCrit[] = [
  ['requirements', 'Requirements quality', 'Clarity of FRs, quantified NFRs, scope, and non-goals.', 'Prevents building the wrong system.', 'Basic feature list.', 'Measurable NFRs & edge cases.', 'Explicit trade-offs & acceptance criteria.', 'Ambiguity resolution & stakeholder alignment.', 'Jumping straight to code with zero non-goals.'],
  ['architecture', 'Architecture', 'Cohesive boundaries, right-sized complexity, and clear data flows.', 'Matches complexity to actual problem scale.', 'Single working flow.', 'Clean modular boundaries & C4 view.', 'Justified ADRs & failure isolation.', 'Evolution triggers & blast-radius control.', 'Using microservices blindly on a small MVP.'],
  ['database', 'Database design', 'Schema correctness, constraints, keys, indexes, and transactions.', 'Protects data integrity under concurrency.', 'Working tables.', 'FK/CHECK constraints & migrations.', 'Composite indexes & lock-safe txns.', 'Sharding/archival/residency strategy.', 'Omitting CHECK constraints or storing money as floats.'],
  ['api', 'API design', 'Resource modeling, errors, pagination, validation, and idempotency.', 'Decouples clients safely over time.', 'Working endpoints.', 'Validated schemas & status codes.', 'Cursor paging & Idempotency-Key.', 'Versioning, deprecation & rate caps.', 'Returning HTTP 200 on every error payload.'],
  ['implementation', 'Implementation quality', 'Correctness, edge-case handling, and clean error flows.', 'Keeps business logic reliable and readable.', 'Happy path works.', 'Handles errors & validation.', 'Concurrency & retry-safe invariants.', 'Production-ready resilience & fallbacks.', 'Swallowing exceptions silently in catch blocks.'],
  ['codeorg', 'Code organization', 'Readable folder structure, cohesive modules, and low coupling.', 'Speeds onboarding and safe refactoring.', 'Reasonable files.', 'Clear domain/layer separation.', 'Enforced public module facades.', 'Automated boundary fitness checks.', 'Dumping 2,000 lines inside one controller file.'],
  ['testing', 'Testing', 'Unit, integration, API, E2E, security, and failure tests.', 'Proves invariants survive change.', 'Manual smoke checks.', 'Automated unit + API tests.', 'DB integration & negative auth tests.', 'Perf, chaos & contract regression gates.', 'Reporting fake coverage percentages unmeasured.'],
  ['security', 'Security', 'AuthN, authZ, tenant scoping, input checks, secrets, and audit logs.', 'Prevents data breaches and abuse.', 'Basic input checks.', 'Hashed auth & RBAC.', 'Negative BOLA/IDOR + rate caps.', 'Threat model, rotation & tamper-evident audit.', 'Trusting client-supplied tenantId or plaintext keys.'],
  ['reliability', 'Reliability', 'Timeouts, retries, idempotency, DLQs, backups, and fallbacks.', 'Limits outage blast radius cleanly.', 'Basic error display.', 'Bounded retries & health checks.', 'Graceful degradation & restore drill.', 'Multi-AZ/region RPO/RTO game days.', 'Infinite unjittered retries hammering failed DBs.'],
  ['performance', 'Performance', 'Query efficiency, caching, async offload, and measured bottlenecks.', 'Protects user responsiveness and cost.', 'No obvious hangs.', 'Indexed queries & pagination.', 'Caching + async worker offloading.', 'Tail-latency budgets & measured load test.', 'Optimizing blindly without measuring first.'],
  ['accessibility', 'Accessibility', 'Semantic HTML, labels, focus, keyboard use, and contrast.', 'Makes software usable by everyone.', 'Basic labels.', 'Keyboard nav & visible focus.', 'Screen-reader roles & error announcements.', 'Automated a11y + manual assistive audits.', 'Icon-only clickable divs lacking aria-label.'],
  ['deployment', 'Deployment', 'Reproducible local setup, Docker, CI gates, and safe rollback.', 'Eliminates fragile manual releases.', 'Runs via README.', 'Docker Compose + CI checks.', 'Non-root image + expand-contract DB.', 'Canary abort & repeatable IaC.', 'Baking `.env` secrets straight into Docker images.'],
  ['observability', 'Observability', 'Structured logs, RED metrics, traces, and SLO definitions.', 'Shortens detection and recovery time.', 'Basic console logs.', 'Structured JSON + correlation ID.', 'RED dashboards & symptom alerts.', 'Burn-rate SLOs & sampled trace pipelines.', 'Logging raw passwords or unbounded metric IDs.'],
  ['documentation', 'Documentation', 'README, ADRs, runbooks, diagrams, and honest known limits.', 'Transfers context without verbal handoffs.', 'Short run guide.', 'Complete setup, API & schema docs.', 'ADRs, diagrams & troubleshooting runbook.', 'Operational playbooks & architecture review.', 'Leaving stale inaccurate setup steps.'],
  ['demo', 'Demonstration quality', 'Clear storytelling, honest role/metrics, trade-offs, and Q&A.', 'Communicates engineering judgment clearly.', 'Walks happy path.', 'Shows errors & architecture.', 'Defends key trade-offs clearly.', 'Connects tech choices to business impact.', 'Claiming simulated metrics are live prod numbers.'],
];

export const RWE_RUBRIC_15: RweRubricCriterion[] = RAW.map(
  ([id, title, whatIsEvaluated, whyItMatters, beginner, intermediate, advanced, expert, commonMistake], i) => ({
    id,
    number: i + 1,
    title,
    whatIsEvaluated,
    whyItMatters,
    beginner,
    intermediate,
    advanced,
    expert,
    commonMistake,
  }),
);
