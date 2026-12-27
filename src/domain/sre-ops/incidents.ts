import type { OpsScenarioId } from './dataset';

export interface IncidentFinding {
  id: string;
  label: string;
}

export interface IncidentStage {
  id: string;
  title: string;
  prompt: string;
  evidenceHint: string;
  evidenceKind: 'metrics' | 'logs' | 'traces' | 'policy';
  findings: IncidentFinding[];
  correctFindingId: string;
}

export interface IncidentAction {
  id: string;
  label: string;
  consequence: string;
  correct: boolean;
}

export interface IncidentScenario {
  id: OpsScenarioId;
  title: string;
  symptoms: string[];
  stages: IncidentStage[];
  actions: IncidentAction[];
  explanation: string;
  lessons: string[];
  relatedCaseId?: string;
  runbookId: string;
}

export const INCIDENT_SCENARIOS: IncidentScenario[] = [
  {
    id: 'latency',
    title: 'Sudden API latency',
    symptoms: ['Gateway p95 rose after 10:30 UTC.', 'Error rate stayed modest.', 'Checkout feels slow.'],
    stages: [
      {
        id: 'metrics',
        title: 'Inspect metrics',
        prompt: 'Which service shows the largest p95 increase after minute 30?',
        evidenceHint: 'Compare gateway, orders, and inventory latency in the selected window.',
        evidenceKind: 'metrics',
        findings: [
          { id: 'inventory', label: 'Inventory p95 rose the most' },
          { id: 'cache', label: 'Cache hit ratio is the only change' },
          { id: 'workers', label: 'Worker CPU is the user-facing cause' },
        ],
        correctFindingId: 'inventory',
      },
      {
        id: 'traces',
        title: 'Examine traces',
        prompt: 'Which span dominates the checkout trace?',
        evidenceHint: 'Open the latency trace and inspect duration, not just error flags.',
        evidenceKind: 'traces',
        findings: [
          { id: 'inventory-span', label: 'Inventory reserve stock is the slow span' },
          { id: 'auth-span', label: 'Authentication is the slow span' },
          { id: 'browser-span', label: 'The browser span is the bottleneck' },
        ],
        correctFindingId: 'inventory-span',
      },
      {
        id: 'logs',
        title: 'Read related logs',
        prompt: 'Do inventory logs show timeouts or only slow success?',
        evidenceHint: 'Filter logs for inventory after minute 30 and read the messages.',
        evidenceKind: 'logs',
        findings: [
          { id: 'slow-success', label: 'Inventory requests succeed slowly' },
          { id: 'timeouts', label: 'Inventory is timing out on every call' },
          { id: 'auth-fail', label: 'Authentication is rejecting checkout' },
        ],
        correctFindingId: 'slow-success',
      },
    ],
    actions: [
      { id: 'scale-inventory', label: 'Shed noncritical work and scale the slow inventory dependency', consequence: 'Checkout latency falls if inventory was the bottleneck.', correct: true },
      { id: 'restart-gateway', label: 'Restart every gateway without checking traces', consequence: 'The slow dependency remains. Restarts add more errors.', correct: false },
      { id: 'raise-timeout', label: 'Raise every timeout and hope the page recovers', consequence: 'Users wait longer and threads stay occupied.', correct: false },
    ],
    explanation: 'The synthetic latency scenario slows inventory reservation. Gateway latency rises because it waits on orders, which wait on inventory. Metrics show when, traces show where, and logs show whether the hop failed or only slowed.',
    lessons: ['Start with user-facing latency.', 'Use traces to find the slow child span.', 'Do not restart unrelated tiers first.'],
    runbookId: 'rb-latency',
  },
  {
    id: 'db-pool',
    title: 'Database connection exhaustion',
    symptoms: ['Orders errors rose.', 'Database connections climbed toward the pool limit.', 'Checkout waits on the store.'],
    stages: [
      {
        id: 'metrics',
        title: 'Inspect pool metrics',
        prompt: 'Did database connections rise with the error rate?',
        evidenceHint: 'Compare database connection usage and orders errors after minute 30.',
        evidenceKind: 'metrics',
        findings: [
          { id: 'pool-up', label: 'Connections and errors rose together' },
          { id: 'cache-only', label: 'Only cache hit ratio changed' },
          { id: 'disk-first', label: 'Disk filled before connections moved' },
        ],
        correctFindingId: 'pool-up',
      },
      {
        id: 'logs',
        title: 'Inspect application logs',
        prompt: 'Do orders logs mention pool exhaustion?',
        evidenceHint: 'Search logs for pool and read the orders service records.',
        evidenceKind: 'logs',
        findings: [
          { id: 'pool-log', label: 'Orders logs report pool exhaustion' },
          { id: 'cert-log', label: 'The only errors are certificate failures' },
          { id: 'no-errors', label: 'There are no orders error logs' },
        ],
        correctFindingId: 'pool-log',
      },
      {
        id: 'retries',
        title: 'Check retry amplification',
        prompt: 'Would immediate retries make pool wait worse?',
        evidenceHint: 'A waiting pool plus retries holds more connections.',
        evidenceKind: 'policy',
        findings: [
          { id: 'retries-worse', label: 'Immediate retries increase occupancy' },
          { id: 'retries-help', label: 'Retries free connections faster' },
          { id: 'retries-unrelated', label: 'Retries cannot affect a connection pool' },
        ],
        correctFindingId: 'retries-worse',
      },
    ],
    actions: [
      { id: 'shed-and-fix-leak', label: 'Stop retry storms, cap pool wait, and inspect leaked connections', consequence: 'The pool can drain if callers stop holding connections.', correct: true },
      { id: 'raise-pool-blindly', label: 'Raise the pool limit without checking database capacity', consequence: 'The database can saturate even if the application pool grows.', correct: false },
      { id: 'ignore', label: 'Wait for the pool to recover on its own', consequence: 'Checkout continues to fail while connections stay exhausted.', correct: false },
    ],
    explanation: 'The teaching data shows orders failing after the database pool fills. Connection leaks, long queries, and retries can all hold connections. Raising the pool is unsafe until database capacity is known.',
    lessons: ['Pool exhaustion is an application and database problem.', 'Retries can amplify connection wait.', 'Logs often name the pool before the database host itself fails.'],
    relatedCaseId: 'ecs-gitlab-2017-database',
    runbookId: 'rb-database',
  },
  {
    id: 'queue',
    title: 'Queue backlog',
    symptoms: ['Queue depth grows after 10:30 UTC.', 'Worker errors appear.', 'Background jobs finish late.'],
    stages: [
      {
        id: 'rates',
        title: 'Compare produce and consume rates',
        prompt: 'Is depth growing because producers outrun consumers?',
        evidenceHint: 'Inspect queue depth and worker health after minute 30.',
        evidenceKind: 'metrics',
        findings: [
          { id: 'depth-growing', label: 'Queue depth is rising while workers error' },
          { id: 'depth-flat', label: 'Queue depth is unchanged' },
          { id: 'gateway-only', label: 'Only gateway CPU changed' },
        ],
        correctFindingId: 'depth-growing',
      },
      {
        id: 'retries',
        title: 'Inspect retries and dead letters',
        prompt: 'Are poison jobs retrying without backoff?',
        evidenceHint: 'Search worker logs for retry language.',
        evidenceKind: 'logs',
        findings: [
          { id: 'poison-retry', label: 'Workers retry a poison job without backoff' },
          { id: 'no-retries', label: 'Workers never retry' },
          { id: 'auth-retries', label: 'Authentication retries are the queue cause' },
        ],
        correctFindingId: 'poison-retry',
      },
      {
        id: 'capacity',
        title: 'Check consumer health',
        prompt: 'Are workers saturated or crashed?',
        evidenceHint: 'Worker CPU and error rate rise in this scenario.',
        evidenceKind: 'metrics',
        findings: [
          { id: 'workers-sat', label: 'Workers are busy and erroring' },
          { id: 'workers-idle', label: 'Workers are idle with empty queues' },
          { id: 'cache-crash', label: 'The cache process crashed' },
        ],
        correctFindingId: 'workers-sat',
      },
    ],
    actions: [
      { id: 'pause-poison', label: 'Quarantine poison jobs, restore healthy consumers, and add backoff', consequence: 'Depth falls only after useful consumption exceeds production.', correct: true },
      { id: 'add-consumers-blind', label: 'Add unlimited consumers without checking partitions or downstream capacity', consequence: 'Extra consumers can idle or overload the database.', correct: false },
      { id: 'drop-queue', label: 'Delete the queue to clear the graph', consequence: 'Jobs disappear and user work is lost.', correct: false },
    ],
    explanation: 'The synthetic backlog grows because consumption cannot keep up and retries add load. Adding consumers helps only when partitions and downstream stores can absorb the work.',
    lessons: ['Queue depth is a lag signal.', 'Poison messages need a dead-letter path.', 'Consumer count is not free throughput.'],
    runbookId: 'rb-queue',
  },
  {
    id: 'deploy',
    title: 'Deployment regression',
    symptoms: ['Orders version changed at 10:30 UTC.', 'Gateway and orders error rates rose together.', 'Latency increased after the release.'],
    stages: [
      {
        id: 'timeline',
        title: 'Compare the deployment timeline',
        prompt: 'Did errors rise after version 2.4.1 appeared?',
        evidenceHint: 'Inspect the version field on orders samples before and after minute 30.',
        evidenceKind: 'metrics',
        findings: [
          { id: 'after-241', label: 'Errors rose after orders 2.4.1 appeared' },
          { id: 'before-release', label: 'Errors were already high on 2.4.0' },
          { id: 'unrelated-disk', label: 'Disk growth started the incident' },
        ],
        correctFindingId: 'after-241',
      },
      {
        id: 'errors',
        title: 'Compare error changes',
        prompt: 'Which service log names the new version?',
        evidenceHint: 'Search logs for 2.4.1.',
        evidenceKind: 'logs',
        findings: [
          { id: 'orders-log', label: 'Orders 2.4.1 returned 500 on checkout' },
          { id: 'cache-log', label: 'Only cache logs mention the release' },
          { id: 'no-version', label: 'No log mentions a version' },
        ],
        correctFindingId: 'orders-log',
      },
      {
        id: 'rollback',
        title: 'Check rollback safety',
        prompt: 'Can the previous version still serve checkout?',
        evidenceHint: 'A rollback is safer when the previous version is known good and data changes are compatible.',
        evidenceKind: 'policy',
        findings: [
          { id: 'rollback-safe', label: '2.4.0 is the known-good previous version' },
          { id: 'hotfix-first', label: 'A second untested release is safer than rollback' },
          { id: 'silence-first', label: 'Silence the alert and wait until morning' },
        ],
        correctFindingId: 'rollback-safe',
      },
    ],
    actions: [
      { id: 'rollback', label: 'Roll back orders to 2.4.0 and verify error rate recovery', consequence: 'The teaching scenario returns toward the previous error rate after rollback.', correct: true },
      { id: 'hotfix-blind', label: 'Ship another untested change on top of 2.4.1', consequence: 'A second change makes the cause harder to isolate.', correct: false },
      { id: 'silence', label: 'Silence the alert until the next business day', consequence: 'Users keep seeing checkout failures.', correct: false },
    ],
    explanation: 'The synthetic deploy scenario changes the orders version and then raises errors. The investigation compares telemetry before and after the release. This environment does not perform a real deployment.',
    lessons: ['Correlate the release timeline with SLIs.', 'Prefer a known-good rollback when the change is the likely cause.', 'Verify recovery after the rollback.'],
    runbookId: 'rb-latency',
  },
  {
    id: 'dependency',
    title: 'Dependency outage',
    symptoms: ['Authentication errors spiked.', 'Gateway errors followed.', 'Orders cannot complete checkout.'],
    stages: [
      {
        id: 'dependency',
        title: 'Identify the failing dependency',
        prompt: 'Which service errors first in the trace?',
        evidenceHint: 'Inspect span status, not only total latency.',
        evidenceKind: 'traces',
        findings: [
          { id: 'auth-first', label: 'The auth span is marked error' },
          { id: 'inventory-first', label: 'Inventory is the first failing span' },
          { id: 'cache-first', label: 'Cache is the first failing span' },
        ],
        correctFindingId: 'auth-first',
      },
      {
        id: 'policy',
        title: 'Review timeout and retry policy',
        prompt: 'Would aggressive retries help an unavailable auth service?',
        evidenceHint: 'Retries add load to a dependency that is already failing.',
        evidenceKind: 'policy',
        findings: [
          { id: 'retries-spread', label: 'Retries spread the outage' },
          { id: 'retries-heal', label: 'Unbounded retries restore authentication' },
          { id: 'disable-auth', label: 'Turning off authentication is a safe fallback' },
        ],
        correctFindingId: 'retries-spread',
      },
      {
        id: 'degrade',
        title: 'Choose a degradation path',
        prompt: 'Can checkout fail closed without taking down unrelated reads?',
        evidenceHint: 'Authentication failure should reject protected writes, not crash the whole edge.',
        evidenceKind: 'policy',
        findings: [
          { id: 'fail-closed', label: 'Fail closed on protected routes and degrade optional features' },
          { id: 'fail-open', label: 'Allow checkout without authentication' },
          { id: 'crash-edge', label: 'Crash the gateway so users retry later' },
        ],
        correctFindingId: 'fail-closed',
      },
    ],
    actions: [
      { id: 'fail-closed', label: 'Fail closed on protected routes, bound retries, and degrade optional features', consequence: 'Users see a clear auth failure while the rest of the site can stay up.', correct: true },
      { id: 'retry-forever', label: 'Retry authentication until it succeeds', consequence: 'Callers pile up and the outage spreads.', correct: false },
      { id: 'disable-auth', label: 'Disable authentication to keep checkout working', consequence: 'The outage becomes a security failure.', correct: false },
    ],
    explanation: 'The synthetic dependency scenario fails authentication. Gateway and orders errors are consequences. Timeouts, bounded retries, circuit breaking, and graceful degradation limit blast radius. Disabling authentication is not an acceptable fallback.',
    lessons: ['Find the first failing dependency.', 'Retries can spread a dependency outage.', 'Protected routes fail closed.'],
    relatedCaseId: 'ecs-cloudflare-2019-waf',
    runbookId: 'rb-latency',
  },
];

export function incidentById(id: OpsScenarioId) {
  return INCIDENT_SCENARIOS.find((item) => item.id === id);
}

export function scoreIncidentAction(scenarioId: OpsScenarioId, actionId: string) {
  const scenario = incidentById(scenarioId);
  const action = scenario?.actions.find((item) => item.id === actionId);
  if (!scenario || !action) return { correct: false, explanation: 'Choose an action from the scenario.' };
  return { correct: action.correct, explanation: `${action.consequence} ${scenario.explanation}` };
}

export function investigationComplete(findings: Record<string, string>, scenario: IncidentScenario) {
  return scenario.stages.every((stage) => findings[stage.id] === stage.correctFindingId);
}

export function scoreIncidentFinding(scenario: IncidentScenario, stageId: string, findingId: string) {
  const stage = scenario.stages.find((item) => item.id === stageId);
  if (!stage) return { correct: false, explanation: 'Unknown investigation stage.' };
  const correct = stage.correctFindingId === findingId;
  return {
    correct,
    explanation: correct
      ? 'That finding matches the synthetic evidence.'
      : 'That finding does not match the evidence. Inspect the related metrics, logs, or traces again.',
  };
}
