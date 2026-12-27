export const SRE_FUNDAMENTALS = [
  {
    id: 'what-sre',
    title: 'What Site Reliability Engineering means',
    body: 'Site Reliability Engineering treats reliability as a software problem. The team writes code, measures user experience, and uses error budgets to decide when to ship and when to repair. Traditional operations often focuses on keeping servers running. SRE asks whether users can complete the work they came to do.',
  },
  {
    id: 'sre-vs-ops',
    title: 'How SRE differs from traditional operations',
    body: 'A traditional operations team may receive tickets and keep hosts alive. SRE uses engineering to reduce that load. If a restart is required every night, the SRE response is a safer automated recovery, a better health check, and a change that stops the crash. The goal is a system that needs less heroics.',
  },
  {
    id: 'software-and-ops',
    title: 'Software engineering and operations together',
    body: 'A service is not finished when it deploys. The same team, or a closely paired team, owns production behavior: latency, errors, capacity, and recovery. Production ownership means the people who change the service also watch it, page for it, and repair it.',
  },
  {
    id: 'availability',
    title: 'Availability, durability, and performance',
    body: 'Availability is the share of time or requests that succeed. Durability is whether accepted data remains intact. Performance is how long successful work takes. A service can be available and still too slow, or fast and still lose acknowledged writes. Reliability includes both successful outcomes and acceptable delay.',
  },
  {
    id: 'toil',
    title: 'Toil, automation, and ownership',
    body: 'Toil is repetitive operational work that scales with traffic and does not permanently improve the system. Restarting the same process every night is toil. Automating a safe restart with a verified health check is engineering. Repeatable work should become code, a runbook, or a design change.',
  },
  {
    id: 'budget',
    title: 'Error budgets and blameless culture',
    body: 'An error budget is the unreliability allowed by an SLO. When the budget is healthy, the team can take release risk. When the budget burns quickly, reliability work takes priority. Blameless reviews look for missing guardrails. They do not stop at the last person who typed a command.',
  },
  {
    id: 'expectations',
    title: 'Service-level expectations',
    body: 'Users expect checkout to succeed, pages to load, and accepted orders not to vanish. A service-level expectation is that promise in operational language. An SLI measures it. An SLO sets the internal target. An SLA is the external contract. Mixing those three words hides who is accountable for what.',
  },
];

export const RELIABILITY_NOTES = [
  'MTTD is mean time to detect. MTTA is mean time to acknowledge. MTTR is mean time to recover. MTBF is mean time between failures.',
  'Serial dependencies multiply failure risk. Parallel redundancy helps only when the replicas do not share the same failure.',
  'RPO is how much data loss is acceptable. RTO is how long recovery may take.',
  'A downtime calculation for 99.9 percent over 30 days is 43.2 minutes. That figure is a window calculation, not a guarantee that an outage will stay inside the budget.',
  'Fault tolerance keeps serving when a component fails. Graceful degradation keeps a reduced service available. Disaster recovery restores service after a larger loss.',
  'Availability math is a teaching model. Real outages are bursty, partial, and user-specific. Never treat a nine as a production guarantee.',
];

export const METRIC_NOTES = [
  'A counter only increases, such as http_requests_total. A gauge can rise and fall, such as queue depth or memory.',
  'A histogram stores bucket counts. A summary stores precomputed quantiles. Histograms can be aggregated across instances. Summaries usually cannot.',
  'Rate turns a counter into change per second. Percentiles describe the tail. An average can hide a slow 1 percent of requests.',
  'Cardinality is the number of unique label combinations. A user_id label can create a new series per user and exhaust the metric store.',
  'Scraping pulls metrics on an interval. Push sends them from the process. Either way, a missing scrape is not the same as a zero value.',
  'Averaging per-interval p95 values is not a fleet p95. Histogram buckets also limit how precisely a quantile can be estimated.',
];

export const LOG_NOTES = [
  'Structured logs use fields such as service, level, request_id, and trace_id. Unstructured lines are harder to filter at volume.',
  'Correlation IDs and request IDs join records for one call. Trace IDs join work that crossed process boundaries.',
  'Redact tokens, passwords, and personal data before export. Retention and sampling control cost. High-volume debug logs can hide the useful error.',
];

export const TRACE_NOTES = [
  'A trace is the full request journey. A span is one timed operation. Parent-child links show which call waited on which dependency.',
  'Context propagation carries trace identity across services. Sampling keeps cost bounded and can hide rare failures if the sample is too small.',
  'Trace baggage can carry extra keys across services. Do not put secrets or personal data in baggage.',
  'The critical path is the chain that determines total latency. A slow child on that path matters more than a slow sibling that finished early.',
];

export const OTEL_PIPELINE = [
  'Application code creates spans, metrics, and logs.',
  'Instrumentation libraries record those signals.',
  'The OpenTelemetry SDK batches and exports them.',
  'A collector can receive, process, and export telemetry.',
  'A backend stores the signals.',
  'A dashboard or query tool lets an engineer investigate.',
];

export const OTEL_NOTES = [
  'OpenTelemetry exists so applications can emit vendor-neutral telemetry.',
  'The API is what application code calls. The SDK implements that API, including batching and export.',
  'Receivers accept data. Processors batch, filter, or sample it. Exporters send it onward.',
  'Resource attributes describe the service, such as service.name.',
  'Semantic conventions keep names such as http.route consistent across languages.',
  'Context propagation carries trace identity across process boundaries.',
  'This application does not run an OpenTelemetry Collector, Prometheus, Grafana, Loki, or Jaeger.',
];

export const OTEL_EXAMPLE = `// Teaching example only. This app does not start a collector.
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('checkout');
await tracer.startActiveSpan('create order', async (span) => {
  span.setAttribute('service.name', 'orders');
  try {
    await reserveInventory();
  } catch (error) {
    span.recordException(error as Error);
    span.setStatus({ code: 2 });
    throw error;
  } finally {
    span.end();
  }
});`;

export const ALERT_NOTES = [
  'Symptom alerts watch user impact: error rate, latency, freshness, or correctness.',
  'Cause alerts watch CPU, disk, or pool usage. They explain a page. They are usually a poor sole paging signal.',
  'Grouping, deduplication, and inhibition stop one outage from becoming twenty pages.',
  'Alert fatigue starts when responders cannot tell which page needs action.',
  'A CPU spike with healthy latency and error rate should not wake someone at 03:00.',
];

export const INCIDENT_LIFECYCLE = [
  'Detection',
  'Alert validation',
  'Triage',
  'Severity classification',
  'Incident declaration',
  'Incident ownership',
  'Investigation',
  'Mitigation',
  'Recovery',
  'Verification',
  'Communication',
  'Resolution',
  'Post-incident review',
];

export const INCIDENT_ROLES = [
  { id: 'ic', title: 'Incident Commander', body: 'Owns the incident, sets priorities, and decides when to escalate or resolve.' },
  { id: 'ops', title: 'Operations Lead', body: 'Drives technical investigation and mitigation.' },
  { id: 'comms', title: 'Communications Lead', body: 'Writes internal and customer updates from verified facts.' },
  { id: 'sme', title: 'Subject Matter Expert', body: 'Brings deep knowledge of the failing service or dependency.' },
  { id: 'scribe', title: 'Scribe', body: 'Records the timeline, decisions, and open actions.' },
];

export const RUNBOOK_NOTES = [
  'A runbook is a procedure for a known operational task. A playbook is a broader decision guide for a class of incidents.',
  'A useful runbook names symptoms, impact, diagnostics, mitigation, verification, escalation, and rollback.',
  'Commands in a runbook must be safe to follow under stress. Ownership and review dates keep the document current.',
];

export const POSTMORTEM_NOTES = [
  'A postmortem reconstructs what happened, why detection or mitigation was late, and which guardrails were missing.',
  'Root cause and contributing factors are not the same. Most outages have several contributing conditions.',
  'Five Whys and fault trees are tools for causal analysis. They fail if the team stops at a person.',
  'Blameless language describes system conditions. It still names owners for follow-up actions.',
];

export const ONCALL_NOTES = [
  'On-call is a rotation with paging, escalation, and handover. It is not a contest to absorb every alert.',
  'A healthy handover names open incidents, recent deploys, and known risks.',
  'Follow-the-sun support passes work across time zones. Service ownership still needs a named team.',
  'Incident fatigue is a reliability risk. Reducing noise is part of operations, not a luxury.',
];

export const CAPACITY_NOTES = [
  'Average utilization can look safe while peak or sustained saturation is not.',
  'Headroom is unused capacity reserved for spikes, retries, and failover.',
  'Queue capacity, connection limits, storage growth, and network throughput are capacity too, not only CPU.',
  'Insufficient capacity fails as latency, timeouts, dropped jobs, or rejected connections.',
];

export const DEPLOY_NOTES = [
  'After a release, watch error rate, latency, throughput, resource use, and dependency health against the previous window.',
  'Canary and progressive delivery expose a small share of traffic first. Blue-green keeps a previous environment ready.',
  'Rollback conditions should be written before the deploy. This environment does not perform a real deployment.',
  'Change failure rate, deployment frequency, lead time, and recovery time describe delivery health. They are team signals, not individual scores.',
];

export const TOIL_NOTES = [
  'Useful engineering work permanently reduces future operational load.',
  'Toil is manual, repetitive, interrupt-driven, and grows with the service.',
  'Measure toil as time spent on recurring work. Automate the safe path first. Do not automate an unsafe procedure.',
];

export const SECURITY_NOTES = [
  'Logs and traces can leak tokens, cookies, and personal data. Redact before export.',
  'Telemetry stores need access control, retention limits, and audit trails.',
  'High-cardinality labels and unbounded ingestion can become a denial-of-service against the observability system.',
  'Exporters should use authenticated, encrypted channels. This teaching app does not export telemetry.',
  'Learner SRE work stays in this browser. The exercises do not collect secrets or personal information.',
];

export const RUNBOOK_TEMPLATES = [
  {
    id: 'rb-latency',
    title: 'High API latency',
    purpose: 'Restore checkout latency without hiding the cause.',
    symptoms: 'p95 above the SLO, slow traces, user complaints.',
    impact: 'Checkout and browse requests wait longer.',
    steps: ['Confirm user impact from SLIs.', 'Find the slow span.', 'Check dependency saturation.', 'Mitigate the bottleneck.', 'Verify p95 and error rate.'],
  },
  {
    id: 'rb-database',
    title: 'Database saturation',
    purpose: 'Recover database availability and protect data.',
    symptoms: 'Connection errors, rising query time, pool exhaustion.',
    impact: 'Writes and reads that need the store fail or wait.',
    steps: ['Check pool usage and slow queries.', 'Stop retry amplification.', 'Protect the primary.', 'Verify connections and error rate.'],
  },
  {
    id: 'rb-queue',
    title: 'Queue backlog',
    purpose: 'Drain lag without losing jobs.',
    symptoms: 'Growing depth, consumer errors, late jobs.',
    impact: 'Asynchronous work is delayed.',
    steps: ['Compare produce and consume rates.', 'Check consumer health.', 'Quarantine poison jobs.', 'Verify depth is falling.'],
  },
  {
    id: 'rb-cache',
    title: 'Cache failure',
    purpose: 'Keep the origin available when the cache fails.',
    symptoms: 'Hit ratio collapse, origin load spike.',
    impact: 'Latency and database load rise.',
    steps: ['Confirm cache errors.', 'Protect the origin.', 'Avoid a stampede.', 'Verify hit ratio and origin health.'],
  },
  {
    id: 'rb-memory',
    title: 'Memory exhaustion',
    purpose: 'Stop process death without deleting evidence.',
    symptoms: 'Rising memory, restarts, latency.',
    impact: 'Instances disappear and requests fail.',
    steps: ['Confirm the process is leaking or saturating.', 'Capture evidence.', 'Restart only with a bound.', 'Verify memory after recovery.'],
  },
  {
    id: 'rb-cert',
    title: 'Certificate expiration',
    purpose: 'Restore TLS before clients fail closed.',
    symptoms: 'Handshake errors, browser trust failures.',
    impact: 'Clients cannot connect securely.',
    steps: ['Confirm expiry and affected hosts.', 'Replace the certificate.', 'Verify the chain.', 'Watch handshake errors.'],
  },
  {
    id: 'rb-disk',
    title: 'Disk capacity',
    purpose: 'Prevent a full disk from stopping writes.',
    symptoms: 'Disk utilization climbing, write errors.',
    impact: 'Logs, databases, or queues can stop accepting data.',
    steps: ['Identify the growing volume.', 'Free safe space or expand capacity.', 'Confirm writes succeed.', 'Add an earlier alert.'],
  },
];

export const SRE_PATHS = [
  { id: 'beginner', title: 'Beginner', items: ['SRE fundamentals', 'Availability', 'Metrics', 'Logs', 'Basic incident response'], lessons: ['LES-110', 'LES-111'] },
  { id: 'intermediate', title: 'Intermediate', items: ['Distributed tracing', 'OpenTelemetry', 'SLOs', 'Error budgets', 'Alerts', 'Runbooks', 'On-call'], lessons: ['LES-110', 'LES-111'] },
  { id: 'advanced', title: 'Advanced', items: ['Incident command', 'Capacity', 'Deployment monitoring', 'Postmortems', 'Toil reduction'], lessons: ['LES-112', 'LES-113'] },
  { id: 'expert', title: 'Expert', items: ['Observability architecture', 'Multi-service reliability', 'Advanced SLO design', 'Reliability trade-offs'], lessons: ['LES-110', 'LES-112'] },
];

export const QUERY_EXERCISES = [
  {
    id: 'q-rate',
    title: 'Request rate',
    query: 'rate(http_requests_total[5m])',
    explanation: 'rate looks at counter increase over five minutes and returns a per-second estimate.',
    mistake: 'Using rate on a gauge such as CPU utilization.',
  },
  {
    id: 'q-ratio',
    title: 'Error ratio',
    query: 'sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))',
    explanation: 'Divide the 5xx rate by the total rate. A rising count alone can just mean more traffic.',
    mistake: 'Alerting on raw 5xx counts without dividing by request rate.',
  },
  {
    id: 'q-hist',
    title: 'Histogram quantile',
    query: 'histogram_quantile(0.95, http_request_duration_seconds_bucket)',
    explanation: 'histogram_quantile estimates a percentile from bucket counts. Coarse buckets hide the true tail.',
    mistake: 'Averaging p95 values from many instances and calling the result a fleet p95.',
  },
  {
    id: 'q-logs',
    title: 'Log service selector',
    query: '{service="orders"}',
    explanation: 'A LogQL-style selector filters synthetic logs by service. This evaluator returns a count, not a Loki stream.',
    mistake: 'Treating a teaching selector as a production Loki query.',
  },
  {
    id: 'q-poison',
    title: 'Log correlation',
    query: '{service="workers"} |= "poison"',
    explanation: 'The filter keeps worker logs that mention poison jobs so retries can be investigated.',
    mistake: 'Searching unstructured text without a service or time bound at high volume.',
  },
  {
    id: 'q-trace',
    title: 'Trace lookup',
    query: 'trace_id=trc-latency-35',
    explanation: 'A TraceQL-style lookup returns the span count for one synthetic trace id.',
    mistake: 'Assuming this evaluator speaks Tempo or Jaeger.',
  },
];

export const ONCALL_ALERTS = [
  { id: 'page-checkout', title: 'Checkout error budget burn', detail: 'User-facing 5xx and SLO burn.' },
  { id: 'page-db', title: 'Database pool exhaustion', detail: 'Orders cannot obtain connections.' },
  { id: 'ticket-disk', title: 'Disk at 78 percent', detail: 'Capacity risk, writes still succeeding.' },
  { id: 'noise-cpu', title: 'CPU at 82 percent for two minutes', detail: 'Latency and error rate remain healthy.' },
];

export const ALERT_SCENARIOS = [
  { id: 'alert-5xx', name: 'Elevated HTTP 5xx rate', metric: 'error_rate' as const, service: 'gateway', operator: 'gt' as const, threshold: 2, symptom: true },
  { id: 'alert-p95', name: 'Increased p95 latency', metric: 'latency_p95' as const, service: 'inventory', operator: 'gt' as const, threshold: 200, symptom: true },
  { id: 'alert-pool', name: 'Database connection pool exhaustion', metric: 'db_connections' as const, service: 'database', operator: 'gt' as const, threshold: 40, symptom: false },
  { id: 'alert-queue', name: 'Queue backlog growth', metric: 'queue_depth' as const, service: 'queue', operator: 'gt' as const, threshold: 40, symptom: true },
  { id: 'alert-memory', name: 'High memory usage', metric: 'memory' as const, service: 'orders', operator: 'gt' as const, threshold: 80, symptom: false },
  { id: 'alert-disk', name: 'Disk capacity approaching its limit', metric: 'disk' as const, service: 'database', operator: 'gt' as const, threshold: 70, symptom: false },
  { id: 'alert-dep', name: 'Dependency failures', metric: 'error_rate' as const, service: 'auth', operator: 'gt' as const, threshold: 5, symptom: true },
  { id: 'alert-cpu', name: 'CPU spike without user impact', metric: 'cpu' as const, service: 'gateway', operator: 'gt' as const, threshold: 80, symptom: false },
];

export const COMMUNICATION_PROMPTS = [
  { id: 'initial', title: 'Initial incident update', hint: 'State impact, what is known, current action, and the next update time.' },
  { id: 'progress', title: 'Progress report', hint: 'Say what changed since the last update and what is still unknown.' },
  { id: 'customer', title: 'Customer-facing notice', hint: 'Use plain language. Do not invent a confirmed cause or recovery.' },
  { id: 'resolution', title: 'Resolution summary', hint: 'Say what recovered and how it was verified.' },
  { id: 'handover', title: 'Internal handover', hint: 'Name the owner, open work, and the next checkpoint.' },
] as const;

export const INTERVIEW_PROMPTS = [
  { id: 'sre-0005', prompt: 'What is the difference between monitoring and observability?' },
  { id: 'sre-0016', prompt: 'How would you design an SLO for an API?' },
  { id: 'sre-0017', prompt: 'How would you investigate high p99 latency?' },
  { id: 'sre-0018', prompt: 'How do you reduce alert fatigue?' },
  { id: 'sre-0019', prompt: 'How would you debug a database connection pool issue?' },
  { id: 'sre-0026', prompt: 'How do distributed traces help diagnose failures?' },
  { id: 'sre-0001', prompt: 'How do you calculate an error budget?' },
  { id: 'sre-0007', prompt: 'How would you manage a production incident?' },
  { id: 'sre-0020', prompt: 'What makes a good runbook?' },
  { id: 'sre-0021', prompt: 'How would you investigate a growing consumer lag?' },
  { id: 'sre-0004', prompt: 'How do you design multi-window burn-rate alerts?' },
  { id: 'sre-0022', prompt: 'How do you monitor a Kubernetes cluster?' },
  { id: 'sre-0023', prompt: 'How would you investigate a memory leak?' },
  { id: 'sre-0024', prompt: 'How would you design observability for a distributed system?' },
  { id: 'sre-0025', prompt: 'How do you improve MTTR without compromising safety?' },
];

export function validateRunbook(input: {
  purpose: string;
  symptoms: string;
  impact: string;
  mitigation: string;
  verification: string;
  preconditions?: string;
  diagnostics?: string;
  escalation?: string;
  rollback?: string;
}) {
  const issues: string[] = [];
  if (input.purpose.trim().length < 8) issues.push('State the purpose.');
  if (input.symptoms.trim().length < 8) issues.push('Describe the symptoms.');
  if (input.impact.trim().length < 8) issues.push('Describe user impact.');
  if (input.mitigation.trim().length < 8) issues.push('Add a mitigation step.');
  if (input.verification.trim().length < 8) issues.push('Add recovery verification.');
  if (input.preconditions !== undefined && input.preconditions.trim().length < 4) issues.push('Add preconditions.');
  if (input.diagnostics !== undefined && input.diagnostics.trim().length < 4) issues.push('Add diagnostic steps.');
  if (input.escalation !== undefined && input.escalation.trim().length < 4) issues.push('Add an escalation path.');
  if (input.rollback !== undefined && input.rollback.trim().length < 4) issues.push('Add a rollback or abort step.');
  return { ok: issues.length === 0, issues };
}

export function compareDeployments(beforeError: number, afterError: number, beforeP95: number, afterP95: number) {
  return {
    errorDelta: Number((afterError - beforeError).toFixed(2)),
    latencyDelta: Number((afterP95 - beforeP95).toFixed(1)),
    regression: afterError > beforeError + 1 || afterP95 > beforeP95 + 40,
    note: 'This comparison uses synthetic before-and-after windows. It does not deploy software.',
  };
}

export function scoreToilProposal(text: string) {
  const value = text.trim();
  const issues: string[] = [];
  if (value.length < 30) issues.push('Describe the repetitive work and the proposed automation.');
  if (!/automat|script|check|runbook/i.test(value)) issues.push('Name the automation or safer procedure.');
  if (/just work harder|stay up all night/i.test(value)) issues.push('Do not treat extra unpaid heroics as toil reduction.');
  return { ok: issues.length === 0, issues };
}

export function masteryFromEvidence(input: {
  completedIncidentIds: string[];
  completedQueryIds: string[];
  communicationPassed: boolean;
  runbookCount: number;
  postmortemCount: number;
}) {
  const evidence = [
    input.completedIncidentIds.length >= 1,
    input.completedQueryIds.length >= 1,
    input.communicationPassed,
    input.runbookCount >= 1,
    input.postmortemCount >= 1,
  ];
  return {
    evidenceCount: evidence.filter(Boolean).length,
    mastered: evidence.every(Boolean),
    note: 'Opening a section is not mastery. Mastery here requires incident, query, communication, runbook, and postmortem evidence in this browser.',
  };
}
