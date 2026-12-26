import type { RweImplementationLab } from './types';

type RawLab = [number, string, string, RweImplementationLab['difficulty'], string, string, string, string, string];

const RAW: RawLab[] = [
  [1, 'Convert a Problem Statement into User Stories', 'Requirements', 'Beginner', 'Turn vague product ideas into testable actor/action/outcome stories.', 'As a <buyer>, I want to <reserve stock> so that <checkout never oversells>.', 'Acceptance criteria include both happy path and failure path.', 'Writing technical tasks ("add Redis") instead of user value.', 'Add non-goal exclusions to prevent scope creep.'],
  [2, 'Create a Project Requirements Document (PRD)', 'Requirements', 'Beginner', 'Structure FRs, quantified NFRs, constraints, assumptions, and MVP boundaries.', 'NFR: p95 < 200 ms at 500 RPS; 99.9% uptime (~43 min/mo budget).', 'Complete one-page PRD ready for architecture review.', 'Leaving NFRs as vague adjectives ("scalable, secure").', 'Attach measurable launch success metrics.'],
  [3, 'Draw a C4 System Context Diagram', 'Architecture', 'Beginner', 'Separate owned software cleanly from users and external third-party systems.', '[Buyer] -> [Commerce Platform] -> [Mock Payment Provider]', 'Clear 1-page diagram understandable by PMs and engineers.', 'Stuffing database columns and helper classes into Context view.', 'Produce matching Container Level-2 diagram.'],
  [4, 'Design a Relational Database Schema', 'Databases', 'Beginner', 'Model entities, FKs, unique constraints, CHECK invariants, and indexes.', 'CREATE TABLE inventory (sku TEXT PRIMARY KEY, available INT CHECK (available >= 0));', 'Schema rejects negative stock at storage layer.', 'Omitting foreign keys or CHECK constraints in SQL.', 'Add composite covering index for top read query.'],
  [5, 'Create and Document REST APIs', 'APIs', 'Beginner', 'Define predictable resource URLs, status codes, errors, and OpenAPI schema.', 'POST /v1/orders -> 201 Created { id, status: "PENDING" }', 'Consistent machine-readable error responses (400/401/403/409/429).', 'Returning HTTP 200 OK with `{ error: "failed" }`.', 'Add Sunset deprecation header policy.'],
  [6, 'Implement Secure Authentication', 'Security', 'Intermediate', 'Hash passwords with memory-hard salted hashing and verify short-lived sessions.', 'scrypt/Argon2id hash + random salt + timingSafeEqual check.', 'Zero plaintext passwords stored or logged.', 'Using plain SHA-256 or MD5 for passwords.', 'Add rotating refresh tokens with reuse detection.'],
  [7, 'Implement Role-Based Authorization (RBAC)', 'Security', 'Intermediate', 'Enforce role + resource-ownership checks on every protected mutation.', 'if (order.tenantId !== ctx.tenantId) throw new ForbiddenError();', 'Cross-tenant and unauthorized role calls fail with HTTP 403.', 'Checking only JWT validity without checking object ownership.', 'Extend with ABAC policy attributes.'],
  [8, 'Add Safe Database Migrations', 'Databases', 'Intermediate', 'Execute backward-compatible expand-contract schema changes without locks.', 'Step 1: ADD COLUMN new_name NULL -> backfill -> switch reads -> drop old.', 'Zero downtime across rolling app deployments.', 'Dropping live columns while old containers still query them.', 'Write automated down/rollback verification.'],
  [9, 'Build a Keyset-Paginated API', 'APIs', 'Intermediate', 'Implement cursor paging avoiding OFFSET drift and slow full scans.', 'WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 21', 'Stable pages with `has_more` flag and zero COUNT(*).', 'Sorting by non-unique timestamp with no tie-breaker ID.', 'Sign cursor tokens with HMAC.'],
  [10, 'Implement Cache-Aside with Fallback', 'Performance', 'Intermediate', 'Cache hot reads cleanly with TTL jitter and DB fallback when cache fails.', 'const hit = cache.get(k); if (hit) return hit; const v = await db.load(k);', 'App still serves reads cleanly even if cache returns empty/down.', 'Throwing HTTP 500 when Redis hiccups.', 'Add single-flight stampede coalescing.'],
  [11, 'Add Background Jobs', 'Async', 'Intermediate', 'Move slow non-blocking side effects (emails, reports) off HTTP request path.', 'enqueue({ type: "receipt", orderId }) -> return 202 Accepted.', 'Fast HTTP latency unaffected by slow SMTP delays.', 'Running 10-second PDF generation inside Express request handler.', 'Add per-job progress polling endpoint.'],
  [12, 'Build a Message-Processing Worker', 'Messaging', 'Intermediate', 'Process queued jobs with bounded retries, exponential backoff, and DLQ.', 'if (attempts >= max) moveToDlq(msg); else scheduleRetry(msg, 2 ** attempts);', 'Poison messages park safely without blocking healthy queue items.', 'Infinite zero-delay retry loops crashing workers.', 'Emit dead-letter alert metric.'],
  [13, 'Add Idempotency Protection', 'Reliability', 'Intermediate', 'Guarantee repeated mutating requests with identical keys execute once.', 'if (seen.has(key)) return seen.get(key);', 'Zero double charges under simulated network timeout retries.', 'Generating idempotency key on the server instead of client.', 'Reject reused key with mismatched payload hash (422).'],
  [14, 'Write Integration Tests', 'Testing', 'Intermediate', 'Verify SQL constraints, service logic, and API contracts together.', 'assert.throws(() => reserve(stock, 999));', 'Tests prove real DB behavior without mocking away SQL invariants.', 'Over-mocking every dependency until tests pass on broken code.', 'Isolate test DB runs with clean transactions.'],
  [15, 'Add an End-to-End User Flow Test', 'Testing', 'Intermediate', 'Validate critical user journey from browse -> reserve -> checkout -> receipt.', 'Submit checkout -> verify order status PENDING -> PAID in summary.', 'Protects core revenue path from UI/API contract drift.', 'Writing fragile CSS-selector waits instead of accessible roles.', 'Run smoke subset on every PR.'],
  [16, 'Containerize an Application Safely', 'DevOps', 'Intermediate', 'Package minimal multi-stage image running as non-root with read-only fs.', 'FROM node:22-alpine AS run\nUSER node', 'Small auditable container image passing security lint.', 'Running as root or baking `.env` secrets inside layers.', 'Add `.dockerignore` and healthcheck probe.'],
  [17, 'Create a CI Quality Gate Workflow', 'DevOps', 'Intermediate', 'Run typecheck, lint, unit tests, and build automatically on every push.', 'npm run typecheck && npm run lint && npm test && npm run build', 'Broken merges blocked before reaching main branch.', 'Skipping failing checks with `|| true` in YAML.', 'Add dependency audit & secret scanning steps.'],
  [18, 'Add Structured Logging and Metrics', 'Observability', 'Intermediate', 'Emit JSON logs carrying trace/request IDs plus RED counters/histograms.', 'logger.info({ reqId, route, status, ms: 42 });', 'Instant incident filtering by request ID and tenant.', 'Logging plain text strings or leaking passwords/tokens.', 'Add `/healthz` and `/readyz` endpoints.'],
  [19, 'Perform a Basic Performance Test', 'Performance', 'Advanced', 'Measure p50/p95/p99 latency and error rate under controlled synthetic load.', 'Record baseline RPS -> step load 2x -> pinpoint saturation knee.', 'Evidence-based bottleneck memo replacing guesswork.', 'Claiming invented production benchmarks without running load.', 'Compare pre- vs post-index latency.'],
  [20, 'Write a Production Runbook', 'Operations', 'Intermediate', 'Document symptoms, impact, safe diagnostic commands, mitigation, and rollback.', 'Check `/readyz` -> inspect queue lag -> toggle fallback -> verify.', 'On-call engineer resolves simulated alert calmly in minutes.', 'Writing vague advice like "check the server".', 'Test runbook during a tabletop drill.'],
  [21, 'Perform a Threat-Model Review', 'Security', 'Advanced', 'Map trust boundaries and apply STRIDE to uncover auth/injection/IDOR flaws.', 'Asset: Order Ledger | Threat: BOLA swap orderId | Control: tenant check.', 'Prioritized risk table with concrete code mitigations.', 'Running threat modeling only after production breach.', 'Add regression tests for top-3 threats.'],
  [22, 'Test Backup and Restoration', 'Reliability', 'Intermediate', 'Create logical DB dump, restore into clean instance, and verify row checksums.', 'sqlite3 app.db ".backup backup.db" && verify counts match.', 'Proven RPO/RTO instead of assumed working backups.', 'Storing unverified backups inside the same failing disk.', 'Automate weekly restore checks.'],
  [23, 'Investigate a Simulated Production Incident', 'SRE', 'Advanced', 'Trace timeline, correlate logs/metrics, contain blast radius, and draft postmortem.', 'Isolate failing release -> rollback -> write blameless action items.', 'Systemic fix eliminating recurrence rather than blame.', 'Stopping at "restarted pod, looks fine now".', 'Add alert catching symptom earlier.'],
  [24, 'Perform a Release and Rollback Exercise', 'DevOps', 'Intermediate', 'Ship backward-compatible change, simulate regression, and revert cleanly.', 'Flip feature flag off -> verify error drop -> rollback artifact.', 'Fast, calm recovery with zero data corruption.', 'Coupling irreversible DB drop inside app code deploy.', 'Automate canary abort threshold.'],
];

export const RWE_IMPLEMENTATION_LABS_24: RweImplementationLab[] = RAW.map(
  ([number, title, skill, difficulty, objective, codeExample, expectedOutput, commonMistake, extensionChallenge]) => ({
    id: `rwe-lab-${String(number).padStart(2, '0')}`,
    number,
    title,
    skill,
    difficulty,
    objective,
    prerequisites: ['Basic programming & Git familiarity'],
    steps: [
      `Define scope and expected verification check for ${title}.`,
      `Implement minimal working change locally following the reference snippet.`,
      'Run automated test/check proving both happy path and failure path.',
      'Document trade-off or decision note in your project README.',
    ],
    codeExample,
    expectedOutput,
    commonMistake,
    extensionChallenge,
  }),
);
