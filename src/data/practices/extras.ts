import type { PracticeExercise } from '@/domain/practices/types';

const EDU =
  'Educational exercise. Answers are checked in this browser. Nothing is written to a real repository, issue tracker, or production system.';

export const PRACTICE_EXTRA_EXERCISES: PracticeExercise[] = [
  {
    id: 'prc-ex-git-reset-revert',
    topicId: 'git',
    title: 'Choose reset, restore, or revert',
    kind: 'choice',
    relatedLessonIds: ['LES-052'],
    relatedStudioProjectIds: [],
    scenario:
      'You have three situations: uncommitted edits in README.md, three unpushed local commits you want to squash, and a bad commit already on shared main.',
    prompt: 'Choose the matching command set.',
    honestyLabel: EDU,
    choices: [
      {
        id: 'safe-set',
        label:
          'git restore README.md for the file edits, a private rebase for the unpushed commits, and git revert for the shared main commit.',
      },
      {
        id: 'force-set',
        label: 'git reset --hard and git push --force on main for every situation.',
      },
      {
        id: 'restore-shared',
        label: 'git restore is enough to undo a commit that teammates already pulled from main.',
      },
    ],
    correctChoiceIds: ['safe-set'],
    findings: [],
    sequence: [],
    rubric: [
      'File discard, private history edit, and shared undo stay distinct.',
      'Shared main is not force-pushed.',
    ],
    explanation:
      'git restore discards uncommitted file edits. git reset or rebase can rewrite private history. git revert is the shared-branch undo. restore does not remove a commit teammates already have.',
  },
  {
    id: 'prc-ex-github-flow',
    topicId: 'branching',
    title: 'Compare GitHub Flow, trunk-based development, and Git Flow',
    kind: 'multi',
    relatedLessonIds: ['LES-052'],
    relatedStudioProjectIds: ['stu-ci-quality-gate'],
    scenario:
      'A web team deploys from main several times a day. Another product ships numbered firmware twice a year.',
    prompt: 'Select every accurate statement.',
    honestyLabel: EDU,
    choices: [
      {
        id: 'gh-flow',
        label: 'GitHub Flow keeps main deployable: short branch, pull request, review, merge, then deploy.',
      },
      {
        id: 'trunk',
        label: 'Trunk-based development also integrates frequently and often uses feature flags for incomplete work.',
      },
      {
        id: 'gitflow-web',
        label: 'Full Git Flow is required for every continuously deployed web service.',
      },
      {
        id: 'gitflow-firmware',
        label: 'Git Flow can help a versioned firmware line that must support older release branches.',
      },
    ],
    correctChoiceIds: ['gh-flow', 'trunk', 'gitflow-firmware'],
    findings: [],
    sequence: [],
    rubric: [
      'GitHub Flow and trunk-based development are distinguished from Git Flow.',
      'Git Flow is not treated as a universal default.',
    ],
    explanation:
      'GitHub Flow and trunk-based development both keep integration cheap. Git Flow adds develop, release, and hotfix branches. That structure can help parallel release lines and is often unnecessary for a continuously deployed web service.',
  },
  {
    id: 'prc-ex-api-design',
    topicId: 'api',
    title: 'Design a consistent create and list contract',
    kind: 'sequence',
    relatedLessonIds: ['LES-084', 'LES-086'],
    relatedStudioProjectIds: ['stu-legacy-api-refactor'],
    scenario:
      'You must publish a task API used by a web client and a billing worker. Retries happen. Lists will grow.',
    prompt: 'Order the design steps.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [],
    sequence: [
      'Name the resource and the create, read, and complete operations.',
      'Choose status codes, a stable error body, and an idempotency rule for create retries.',
      'Add bounded pagination for the list endpoint.',
      'Write the OpenAPI contract and a compatibility note for the optional dueAt field.',
    ],
    rubric: [
      'Status codes and retries are decided before the document is published.',
      'Pagination and compatibility are part of the contract.',
    ],
    explanation:
      'Design the contract before clients generate code from it. Resource names, status codes, error shape, retry safety, and pagination are the contract. An optional field can stay compatible if old clients can ignore it.',
  },
  {
    id: 'prc-ex-debug-slow-query',
    topicId: 'debugging',
    title: 'Investigate a database query that became slow',
    kind: 'sequence',
    relatedLessonIds: ['LES-018', 'LES-111'],
    relatedStudioProjectIds: ['stu-legacy-api-refactor'],
    scenario:
      'GET /v1/tasks?status=open now takes 4 seconds. Last week it was 40 ms. CPU is fine. Someone wants to add a cache immediately.',
    prompt: 'Order the investigation.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [],
    sequence: [
      'Confirm the slow endpoint, time window, and whether the table grew.',
      'Read the query and the query plan.',
      'Check for a missing index, a sequential scan, or a lock wait.',
      'Fix the proven cause, then measure again before adding a cache.',
    ],
    rubric: [
      'The query plan is read before a cache is added.',
      'The fix matches the measured cause.',
    ],
    explanation:
      'A cache can hide a missing index and still leave writes and uncached reads slow. Measure the query, read the plan, fix the cause, then decide whether caching is still useful.',
  },
  {
    id: 'prc-ex-debug-double-job',
    topicId: 'debugging',
    title: 'Investigate a background job that ran twice',
    kind: 'sequence',
    relatedLessonIds: ['LES-086', 'LES-111'],
    relatedStudioProjectIds: ['stu-safe-release'],
    scenario:
      'A receipt email was sent twice for one payment. The worker logs show two deliveries with the same payment id. The queue retries on timeout.',
    prompt: 'Order the investigation.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [],
    sequence: [
      'Confirm both sends share one payment id and one timeout retry.',
      'Check whether the worker records an idempotency key before sending.',
      'Reproduce the timeout after the send and before the ack.',
      'Make the handler idempotent and add a duplicate-delivery test.',
    ],
    rubric: [
      'Retry after send is treated as a likely cause.',
      'The fix is idempotency, not a longer timeout alone.',
    ],
    explanation:
      'At-least-once queues retry. If the worker sends mail and then crashes before ack, a second delivery is expected. Record the payment id first, or make the send idempotent. A longer timeout does not remove the duplicate.',
  },
  {
    id: 'prc-ex-debug-regression',
    topicId: 'debugging',
    title: 'Isolate a regression introduced by a deployment',
    kind: 'sequence',
    relatedLessonIds: ['LES-052', 'LES-112'],
    relatedStudioProjectIds: ['stu-safe-release'],
    scenario:
      'Checkout succeeded before the 14:10 deploy and fails after it. Two commits landed in that release. CPU and database health are normal.',
    prompt: 'Order the isolation steps.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [],
    sequence: [
      'Confirm the failure started at the deploy and capture one failing request.',
      'Compare the release diff with the last good artifact.',
      'Bisect or disable the suspect change in a safe environment.',
      'Roll back or revert the proven commit, then add a regression test.',
    ],
    rubric: [
      'The deploy window is treated as evidence.',
      'Rollback or revert happens after the suspect change is identified, or immediately if user harm is ongoing.',
    ],
    explanation:
      'A deploy-linked regression is isolated by time, diff, and a reproduction. If users are harmed, roll back first and keep investigating. Then revert the proven commit and lock the bug with a test.',
  },
  {
    id: 'prc-ex-docs-adr',
    topicId: 'docs',
    title: 'Choose the right document for the reader',
    kind: 'multi',
    relatedLessonIds: ['LES-158'],
    relatedStudioProjectIds: ['stu-safe-release'],
    scenario:
      'A teammate needs to run the service, another team needs the HTTP contract, on-call needs recovery steps, and the architecture group needs the reason a second database was rejected.',
    prompt: 'Select the matching documents.',
    honestyLabel: EDU,
    choices: [
      { id: 'readme', label: 'README for setup, environment variables, and the test command.' },
      { id: 'openapi', label: 'OpenAPI or API notes for the HTTP contract.' },
      { id: 'runbook', label: 'Runbook for detection, containment, and rollback.' },
      { id: 'adr', label: 'ADR for the rejected second database and the condition that would reopen it.' },
      { id: 'paste', label: 'Paste the server source into every document so nothing is missed.' },
    ],
    correctChoiceIds: ['readme', 'openapi', 'runbook', 'adr'],
    findings: [],
    sequence: [],
    rubric: [
      'Each document matches a reader and a job.',
      'Source dumps are rejected.',
    ],
    explanation:
      'Different readers need different documents. Setup, contract, recovery, and decision history are not the same page. Pasted source drifts and does not tell on-call how to recover.',
  },
];
