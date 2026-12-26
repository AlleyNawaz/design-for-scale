import type {
  PracticeAssessment,
  PracticeExercise,
  PracticeSimulation,
  PracticeTopic,
} from '@/domain/practices/types';

type CatalogTopic = Omit<PracticeTopic, 'briefing'>;

const EDU =
  'Educational exercise. Answers are checked in this browser. Nothing is written to a real repository, issue tracker, or production system.';

export const PRACTICE_EXERCISES: PracticeExercise[] = [
  {
    id: 'prc-ex-codebase-entry',
    topicId: 'codebase',
    title: 'Find the entry point before changing behavior',
    kind: 'sequence',
    relatedLessonIds: ['LES-005', 'LES-051', 'LES-052'],
    relatedStudioProjectIds: ['stu-legacy-api-refactor'],
    scenario:
      'You join a team and receive a bug: POST /v1/tasks returns 500 for an empty title. The repository has package.json, src/server.ts, src/routes/tasks.ts, src/domain/task.ts, and tests/.',
    prompt: 'Order the investigation before you edit the handler.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [],
    sequence: [
      'Read README and package.json scripts.',
      'Open the process entry point and follow the route registration.',
      'Trace POST /v1/tasks into validation and domain logic.',
      'Run or read the existing tests for empty titles.',
      'Only then change the handler and add a regression test.',
    ],
    rubric: [
      'Entry point and route table are identified before the patch.',
      'Existing tests are read before new code is written.',
    ],
    explanation:
      'Changing a handler without finding the entry point, validation, and tests often patches the wrong layer. Empty-title failures can live in the route, the domain rule, or a missing test.',
  },
  {
    id: 'prc-ex-git-fetch-pull',
    topicId: 'git',
    title: 'Choose fetch, pull, restore, or revert',
    kind: 'choice',
    relatedLessonIds: ['LES-052'],
    relatedStudioProjectIds: [],
    scenario:
      'Your private feature branch is clean. A teammate merged work to origin/main. You want to inspect those commits before combining them. Later, a bad commit is already on shared main.',
    prompt: 'Select every safe statement.',
    honestyLabel: EDU,
    choices: [
      { id: 'fetch', label: 'git fetch updates remote-tracking refs and does not merge them into the current branch.' },
      { id: 'pull', label: 'git pull fetches and then integrates. Current Git defaults to fast-forward only and fails if the branch has diverged, unless merge or rebase is requested.' },
      { id: 'restore', label: 'git restore file.ts discards uncommitted working-tree edits to that file. It is not a shared-history undo.' },
      { id: 'revert', label: 'git revert SHA adds a new inverse commit and is the safe undo for a shared main commit.' },
      { id: 'force', label: 'git push --force to main is the normal way to undo a shared commit.' },
    ],
    correctChoiceIds: ['fetch', 'pull', 'restore', 'revert'],
    findings: [],
    sequence: [],
    rubric: [
      'fetch and pull are distinguished.',
      'Shared undo uses revert, not force-push.',
    ],
    explanation:
      'git fetch is the inspect-first command. git pull is fetch plus integration. Current Git defaults pull to fast-forward only. git restore and git checkout -- file can discard local file edits. git reset moves the branch pointer and can rewrite history. Shared main should move forward with git revert.',
  },
  {
    id: 'prc-ex-branch-workflow',
    topicId: 'branching',
    title: 'Pick a branching workflow for a web team',
    kind: 'choice',
    relatedLessonIds: ['LES-052'],
    relatedStudioProjectIds: ['stu-ci-quality-gate'],
    scenario:
      'A six-person web team deploys several times a day. They can use feature flags. They do not ship boxed firmware.',
    prompt: 'Choose the workflow that fits this team.',
    honestyLabel: EDU,
    choices: [
      { id: 'trunk', label: 'Trunk-based development with short-lived branches, required review, and CI on main.' },
      { id: 'gitflow', label: 'Full GitFlow with long-lived develop, release, and hotfix branches for every change.' },
      { id: 'direct', label: 'Commit directly to main with no review because the team is small.' },
    ],
    correctChoiceIds: ['trunk'],
    findings: [],
    sequence: [],
    rubric: [
      'The choice matches deploy frequency and available flags.',
      'The answer names the cost of heavier branch models.',
    ],
    explanation:
      'Trunk-based development keeps integration cheap when the team can ship small changes behind flags and CI. GitFlow can help versioned release lines. It adds merge overhead for a continuously deployed web service. Direct pushes skip review.',
  },
  {
    id: 'prc-ex-quality-names',
    topicId: 'quality',
    title: 'Improve a function without applying DRY as a law',
    kind: 'multi',
    relatedLessonIds: ['LES-046', 'LES-047'],
    relatedStudioProjectIds: ['stu-legacy-api-refactor'],
    scenario:
      'A handler mixes validation, SQL, and email text. Two similar date checks exist, but one is a billing cutoff and one is a password-reset expiry.',
    prompt: 'Select the maintainable changes.',
    honestyLabel: EDU,
    choices: [
      { id: 'split', label: 'Separate validation, persistence, and notification so each change has one reason.' },
      { id: 'names', label: 'Rename helpers after intent, such as isResetTokenExpired.' },
      { id: 'merge-dates', label: 'Force both date checks into one helper because they look similar today.' },
      { id: 'yagni', label: 'Skip a plugin architecture until a second real caller exists.' },
    ],
    correctChoiceIds: ['split', 'names', 'yagni'],
    findings: [],
    sequence: [],
    rubric: [
      'Coincidental duplication is left separate.',
      'The change improves readability without a speculative framework.',
    ],
    explanation:
      'SOLID, DRY, KISS, and YAGNI are judgment tools. Billing cutoff and reset expiry can diverge. Merging them because the code looks alike creates a false abstraction. Split responsibilities and name intent. Extract a shared helper only when the business rule is the same.',
  },
  {
    id: 'prc-ex-review-pr',
    topicId: 'review',
    title: 'Review a pull request that adds task completion',
    kind: 'review',
    relatedLessonIds: ['LES-052', 'LES-159', 'LES-116'],
    relatedStudioProjectIds: ['stu-legacy-api-refactor'],
    scenario:
      'Proposed change: completeTask(id) loads a task by id and sets status to done. The diff concatenates id into SQL, returns HTTP 200 with { error: "missing" } when the task is absent, logs the caller session token, and has no test for a second complete call.',
    prompt: 'Mark every blocking defect. Style nits are not blocking.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [
      {
        id: 'sql',
        label: 'Task id is concatenated into SQL, which is an injection risk.',
        blocking: true,
        explanation: 'Untrusted input must use bound parameters. This is blocking.',
      },
      {
        id: 'status',
        label: 'A missing task returns HTTP 200 with an error field.',
        blocking: true,
        explanation: 'Clients and caches treat 200 as success. Use 404 and a stable error body.',
      },
      {
        id: 'token',
        label: 'The session token is written to logs.',
        blocking: true,
        explanation: 'Secrets and session tokens must not appear in logs.',
      },
      {
        id: 'idempotent',
        label: 'A second complete call has no defined result or test.',
        blocking: true,
        explanation: 'Retries happen. Completion should be idempotent or explicitly rejected, and tested.',
      },
      {
        id: 'nit-quote',
        label: 'The author used single quotes instead of double quotes.',
        blocking: false,
        explanation: 'Quote style is a formatter concern, not a merge blocker.',
      },
    ],
    sequence: [],
    rubric: [
      'Blocking defects are correctness, security, contract, and missing tests.',
      'Comments name the line of risk and the required change.',
    ],
    explanation:
      'A useful review finds the injection, the false 200, the leaked token, and the untested retry. Quote style can be automated. Write comments that are specific, respectful, and actionable.',
  },
  {
    id: 'prc-ex-test-risk',
    topicId: 'testing',
    title: 'Choose tests by risk, not by coverage percent',
    kind: 'multi',
    relatedLessonIds: ['LES-018', 'LES-053'],
    relatedStudioProjectIds: ['stu-legacy-api-refactor'],
    scenario:
      'A checkout service has rounding math, a UNIQUE email constraint, a payment webhook, and a settings page label. Current line coverage is 92 percent, mostly getters.',
    prompt: 'Select the tests that buy real risk reduction.',
    honestyLabel: EDU,
    choices: [
      { id: 'unit-round', label: 'Unit tests for rounding boundaries, including the smallest currency unit.' },
      { id: 'int-unique', label: 'Integration test that the database rejects a duplicate email.' },
      { id: 'contract', label: 'Contract or integration test for duplicate webhook delivery.' },
      { id: 'coverage', label: 'Add tests only until coverage reaches 100 percent, including trivial getters.' },
      { id: 'sleep', label: 'Use a real two-second sleep to test webhook retry timing.' },
    ],
    correctChoiceIds: ['unit-round', 'int-unique', 'contract'],
    findings: [],
    sequence: [],
    rubric: [
      'High-risk money, uniqueness, and retries are tested at a faithful layer.',
      'Coverage percent is not treated as quality.',
    ],
    explanation:
      '92 percent coverage can still miss a duplicate charge. Test rounding at unit level, uniqueness against a real database, and webhook retries with a fake clock. Do not chase getter coverage or wall-clock sleeps.',
  },
  {
    id: 'prc-ex-api-spec',
    topicId: 'api',
    title: 'Review a task API specification',
    kind: 'review',
    relatedLessonIds: ['LES-084', 'LES-086'],
    relatedStudioProjectIds: ['stu-legacy-api-refactor'],
    scenario:
      'Draft OpenAPI: GET /getTasks uses offset pagination with no max limit. POST /v1/tasks returns 200. Errors are { error: true }. PATCH is missing. The same create retry can insert two tasks. A new optional dueAt field is proposed.',
    prompt: 'Mark every blocking contract defect.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [
      {
        id: 'verb',
        label: 'GET /getTasks uses a verb path and offset pagination without a limit cap.',
        blocking: true,
        explanation: 'Use a noun resource, a bounded page size, and cursor pagination for growing lists.',
      },
      {
        id: 'create-status',
        label: 'POST create returns 200 instead of 201 with a Location or id.',
        blocking: true,
        explanation: 'Create should advertise that a resource was created.',
      },
      {
        id: 'errors',
        label: 'Errors are only { error: true } with no stable code or status.',
        blocking: true,
        explanation: 'Clients need machine-readable errors, such as RFC 9457 problem details.',
      },
      {
        id: 'idem',
        label: 'Create retries can insert duplicate tasks and no idempotency key is defined.',
        blocking: true,
        explanation: 'POST is not idempotent unless the contract adds a key or another uniqueness rule.',
      },
      {
        id: 'optional',
        label: 'Adding optional dueAt is listed as a defect.',
        blocking: false,
        explanation: 'An additive optional field is usually a compatible change if old clients can ignore it.',
      },
    ],
    sequence: [],
    rubric: [
      'Contract defects are separated from compatible additive fields.',
      'The review mentions status codes, errors, pagination, and retries.',
    ],
    explanation:
      'API contracts matter because other teams generate clients from them. Fix resource naming, create status, error shape, pagination bounds, and retry safety. Do not version the whole API just to add an optional field.',
  },
  {
    id: 'prc-ex-docs-review',
    topicId: 'docs',
    title: 'Review a README that cannot be followed',
    kind: 'review',
    relatedLessonIds: ['LES-158', 'LES-054'],
    relatedStudioProjectIds: ['stu-safe-release'],
    scenario:
      'README says "just run the app". It omits Node version, env vars, and the test command. It pastes the entire server file. The deploy section says the last release "went fine".',
    prompt: 'Mark every blocking documentation defect.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [
      {
        id: 'setup',
        label: 'Setup steps, runtime version, and required environment variables are missing.',
        blocking: true,
        explanation: 'A new engineer cannot start the service from this README.',
      },
      {
        id: 'test',
        label: 'The test command and expected result are missing.',
        blocking: true,
        explanation: 'Contributors need a command that proves the checkout works.',
      },
      {
        id: 'paste',
        label: 'The README repeats source code instead of explaining how to run and operate it.',
        blocking: true,
        explanation: 'Duplicated source drifts. Document the contract and the operating steps.',
      },
      {
        id: 'release',
        label: 'Release notes do not say what changed, how to verify, or how to roll back.',
        blocking: true,
        explanation: 'A release note is an operating document, not a mood.',
      },
      {
        id: 'tone',
        label: 'The heading is not title case.',
        blocking: false,
        explanation: 'Heading style is minor if the operating facts are present.',
      },
    ],
    sequence: [],
    rubric: [
      'The review checks whether a stranger can set up, test, and recover.',
      'Source-code dumps are rejected as documentation.',
    ],
    explanation:
      'Useful documentation is accurate, audience-specific, and tied to the current commands. README, runbook, ADR, and release notes answer different questions. None of them should merely paste the implementation.',
  },
  {
    id: 'prc-ex-debug-prod',
    topicId: 'debugging',
    title: 'Debug an API that works locally and fails in production',
    kind: 'sequence',
    relatedLessonIds: ['LES-018', 'LES-042', 'LES-111', 'LES-112'],
    relatedStudioProjectIds: ['stu-safe-release'],
    scenario:
      'GET /v1/tasks works on a laptop. In production it returns 500 after a deploy. Logs show a missing DATABASE_URL in one replica. Another engineer wants to rewrite the query immediately.',
    prompt: 'Order the debugging steps.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [],
    sequence: [
      'Reproduce or confirm the production symptom, status code, and time window.',
      'Read the error and compare local versus production configuration.',
      'Form a hypothesis: one replica lacks DATABASE_URL.',
      'Test that hypothesis with config, logs, and a single replica check.',
      'Fix the configuration, verify recovery, and add a startup check.',
    ],
    rubric: [
      'The first steps gather evidence instead of rewriting SQL.',
      'The hypothesis is tested before a broad code change.',
    ],
    explanation:
      'Environment-specific failures are often config, secrets, or rollout skew. Reproduce, read the error, compare environments, test one hypothesis, then change the smallest cause. Random query rewrites hide the real fault.',
  },
  {
    id: 'prc-ex-refactor-safe',
    topicId: 'refactoring',
    title: 'Refactor without changing behavior',
    kind: 'sequence',
    relatedLessonIds: ['LES-047', 'LES-053'],
    relatedStudioProjectIds: ['stu-legacy-api-refactor'],
    scenario:
      'completeTask is a 80-line function with nested ifs. There is one happy-path test. Product asked for a cleanup, not a rewrite.',
    prompt: 'Order the safe refactor.',
    honestyLabel: EDU,
    choices: [],
    correctChoiceIds: [],
    findings: [],
    sequence: [
      'Write characterization tests for current success, missing task, and repeat complete.',
      'Make one small structural change, such as extracting validation.',
      'Re-run the tests and keep the public behavior unchanged.',
      'Repeat in small commits that a reviewer can read.',
    ],
    rubric: [
      'Behavior is locked before structure changes.',
      'The work is incremental and separate from new features.',
    ],
    explanation:
      'Refactoring preserves behavior. A rewrite replaces it and needs a new design review. Characterization tests catch accidental status-code or error changes. Mix a cleanup with a feature and review becomes guesswork.',
  },
  {
    id: 'prc-ex-deps-audit',
    topicId: 'dependencies',
    title: 'Audit a dependency before upgrading',
    kind: 'multi',
    relatedLessonIds: ['LES-054', 'LES-118'],
    relatedStudioProjectIds: ['stu-dependency-audit'],
    scenario:
      'package.json asks for left-pad-utils ^1.2.0. The lockfile pins 1.2.4. A transitive package 0.9.1 has a high advisory. The license of a new date library is unknown. Someone proposes deleting the lockfile to "get latest".',
    prompt: 'Select every responsible action.',
    honestyLabel: EDU,
    choices: [
      { id: 'lock', label: 'Keep the lockfile so CI and laptops install the same graph.' },
      { id: 'advisory', label: 'Trace whether the app actually loads the vulnerable transitive package, then upgrade or replace it.' },
      { id: 'license', label: 'Check the new library license before adding it.' },
      { id: 'delete-lock', label: 'Delete the lockfile so every install floats to latest.' },
      { id: 'unused', label: 'Skip adding a package that only formats one date string the standard library can format.' },
    ],
    correctChoiceIds: ['lock', 'advisory', 'license', 'unused'],
    findings: [],
    sequence: [],
    rubric: [
      'Lockfiles, advisories, and licenses are checked.',
      'Unneeded packages are refused.',
    ],
    explanation:
      'Direct and transitive dependencies both ship to production. Unreviewed upgrades can break APIs or pull a compromised release. Evaluate maintenance, license, install size, and whether the platform already solves the problem.',
  },
  {
    id: 'prc-ex-release-strategy',
    topicId: 'release',
    title: 'Choose a release strategy and a failure response',
    kind: 'choice',
    relatedLessonIds: ['LES-054', 'LES-109'],
    relatedStudioProjectIds: ['stu-safe-release'],
    scenario:
      'A payment API change is backward compatible. The team can shift a small traffic share and watch error rate. A later canary shows a 4 percent error increase.',
    prompt: 'Choose the best combined plan.',
    honestyLabel: EDU,
    choices: [
      {
        id: 'canary',
        label: 'Promote one built artifact with a canary, abort on the error increase, and roll back to the previous artifact.',
      },
      {
        id: 'rebuild',
        label: 'Rebuild a new image on the production host and keep going if the compile succeeds.',
      },
      {
        id: 'all-at-once',
        label: 'Send 100 percent of traffic immediately because unit tests passed.',
      },
    ],
    correctChoiceIds: ['canary'],
    findings: [],
    sequence: [],
    rubric: [
      'The same artifact is promoted.',
      'Failure behavior includes abort and rollback, not hope.',
    ],
    explanation:
      'A green build is not a verified release. Canary limits blast radius. Rolling and blue-green are alternatives with different cost and speed. If the canary fails, stop the rollout and restore the previous artifact. Database changes still need expand-and-contract.',
  },
  {
    id: 'prc-ex-cicd-gates',
    topicId: 'cicd',
    title: 'Order useful CI gates',
    kind: 'sequence',
    relatedLessonIds: ['LES-054'],
    relatedStudioProjectIds: ['stu-ci-quality-gate'],
    scenario:
      'A pull request pipeline currently runs a 20-minute browser suite first, then lint. Secrets are printed in a debug step. Deploy happens even if tests fail.',
    prompt: 'Order a useful pipeline.',
    honestyLabel:
      'Educational pipeline ordering. This exercise does not run GitHub Actions or deploy the application.',
    choices: [],
    correctChoiceIds: [],
    findings: [],
    sequence: [
      'Install from the lockfile and fail if the lockfile is missing.',
      'Run lint and typecheck.',
      'Run unit and integration tests.',
      'Build the artifact once.',
      'Deploy only after required checks pass, with secrets kept out of logs.',
    ],
    rubric: [
      'Cheap checks fail first.',
      'Deploy is gated and secrets are not logged.',
    ],
    explanation:
      'A quality gate must be able to stop a merge. Meaningless steps that always pass do not add safety. This repository CI runs validators, typecheck, lint, tests, and build. Educational examples should be labeled when they are not that live workflow.',
  },
  {
    id: 'prc-ex-security-lifecycle',
    topicId: 'security',
    title: 'Catch security issues during ordinary development',
    kind: 'multi',
    relatedLessonIds: ['LES-114', 'LES-116', 'LES-118'],
    relatedStudioProjectIds: ['stu-dependency-audit'],
    scenario:
      'A change adds an admin export. The sample commit includes API_KEY=live-demo in source, returns stack traces to the client, and checks only that a JWT exists, not that the caller is an admin.',
    prompt: 'Select every required fix.',
    honestyLabel: EDU,
    choices: [
      { id: 'secret', label: 'Remove the key from source, rotate it, and load secrets from the environment or a secret store.' },
      { id: 'authz', label: 'Enforce admin authorization on the server for the export.' },
      { id: 'errors', label: 'Return a generic client error and keep stack traces in restricted logs.' },
      { id: 'jwt-only', label: 'Keep the JWT presence check because authentication is the same as authorization.' },
    ],
    correctChoiceIds: ['secret', 'authz', 'errors'],
    findings: [],
    sequence: [],
    rubric: [
      'Secrets, authorization, and error leakage are all treated as defects.',
      'Authentication is not accepted as a substitute for authorization.',
    ],
    explanation:
      'Secure development is a review habit, not a final scan. Do not store credentials in Git. Do not log tokens. A valid login does not grant every action. Dependency and deployment checks belong in the same lifecycle.',
  },
  {
    id: 'prc-ex-collab-issue',
    topicId: 'collaboration',
    title: 'Write a useful bug report and review reply',
    kind: 'multi',
    relatedLessonIds: ['LES-051', 'LES-159', 'LES-160'],
    relatedStudioProjectIds: [],
    scenario:
      'A teammate says "the API is broken". You need to file the bug, then reply to a review comment that asks why completion is not idempotent.',
    prompt: 'Select the professional communication choices.',
    honestyLabel: EDU,
    choices: [
      { id: 'repro', label: 'Include the request, expected status, actual status, and environment.' },
      { id: 'reply', label: 'Answer the idempotency question with the retry case and the planned test.' },
      { id: 'vague', label: 'Reply "fixed" with no evidence.' },
      { id: 'blame', label: 'Tell the reviewer they do not understand production.' },
    ],
    correctChoiceIds: ['repro', 'reply'],
    findings: [],
    sequence: [],
    rubric: [
      'The bug report is reproducible.',
      'The review reply is specific and civil.',
    ],
    explanation:
      'Good engineering writing lets another person act. State the observation, the expected behavior, and the evidence. Disagree with a reason and a proposed change. Jargon is useful only when the reader shares it.',
  },
  {
    id: 'prc-ex-decision-db',
    topicId: 'decisions',
    title: 'Decide whether to introduce a new database',
    kind: 'choice',
    relatedLessonIds: ['LES-158', 'LES-160', 'LES-055'],
    relatedStudioProjectIds: [],
    scenario:
      'The product stores tasks in PostgreSQL. A proposal adds a second database because one report query is slow. The team already knows SQL. The report can be indexed. No current requirement needs a new data model.',
    prompt: 'Choose the decision that matches the evidence.',
    honestyLabel: EDU,
    choices: [
      {
        id: 'index',
        label: 'Keep PostgreSQL, measure the query, add the missing index or projection, and write an ADR if the second store is still needed later.',
      },
      {
        id: 'new-db',
        label: 'Add the new database now because new infrastructure is usually more scalable.',
      },
      {
        id: 'rewrite',
        label: 'Rewrite the service around the new database this sprint without a migration plan.',
      },
    ],
    correctChoiceIds: ['index'],
    findings: [],
    sequence: [],
    rubric: [
      'Current capability, migration cost, and team experience are considered.',
      'The decision is reversible until evidence requires a one-way door.',
    ],
    explanation:
      'A new database is a long-lived operational choice. Compare current limits, existing features, migration cost, backups, on-call load, and team skill. There is no universal winner. Record the decision, the rejected alternative, and the trigger that would reopen it.',
  },
  {
    id: 'prc-ex-debt-priority',
    topicId: 'maintenance',
    title: 'Prioritize technical debt',
    kind: 'choice',
    relatedLessonIds: ['LES-054', 'LES-159', 'LES-132'],
    relatedStudioProjectIds: ['stu-legacy-api-refactor'],
    scenario:
      'File A changes every week and caused three incidents. File B is ugly, stable, and untouched for a year. A rewrite of the whole service is proposed.',
    prompt: 'Choose the maintenance plan.',
    honestyLabel: EDU,
    choices: [
      {
        id: 'hotspot',
        label: 'Pay down File A with tests and small refactors. Leave File B unless a change is required. Do not rewrite the service for cleanliness alone.',
      },
      {
        id: 'rewrite-all',
        label: 'Stop feature work and rewrite every module so the codebase looks uniform.',
      },
      {
        id: 'ignore',
        label: 'Ignore File A because incidents were already resolved by restart.',
      },
    ],
    correctChoiceIds: ['hotspot'],
    findings: [],
    sequence: [],
    rubric: [
      'Debt is ranked by change frequency and risk.',
      'Rewrite is not the default maintenance tool.',
    ],
    explanation:
      'Technical debt is acceptable when it is deliberate, bounded, and cheaper than the alternative today. It becomes dangerous when it slows every change or hides failure. Prefer incremental repair of hotspots over a rewrite with no behavior lock.',
  },
];

export const PRACTICE_SIMULATIONS: PracticeSimulation[] = [
  {
    id: 'prc-sim-git-branch',
    topicId: 'git',
    title: 'Git branching model',
    honestyLabel:
      'Educational simulation. Branch and commit buttons update an in-memory model. They do not run Git or modify a real repository.',
    summary: 'Create a feature branch, commit, and inspect pointers without touching the learner machine Git state.',
    relatedLessonIds: ['LES-052'],
  },
  {
    id: 'prc-sim-merge-conflict',
    topicId: 'branching',
    title: 'Merge conflict model',
    honestyLabel:
      'Educational simulation. Conflict markers are sample text. Resolving them does not edit a real file or complete a real merge.',
    summary: 'Create two timeout edits, observe a conflict, and choose a resolution deliberately.',
    relatedLessonIds: ['LES-052'],
  },
  {
    id: 'prc-sim-code-review',
    topicId: 'review',
    title: 'Pull request review drill',
    honestyLabel:
      'Educational simulation. The diff is a fixture. Comments stay in this browser and are not posted to a forge.',
    summary: 'Inspect a fixture diff, mark blocking defects, and compare against the rubric.',
    relatedLessonIds: ['LES-159'],
  },
  {
    id: 'prc-sim-cicd',
    topicId: 'cicd',
    title: 'CI gate model',
    honestyLabel:
      'Educational simulation. Gate toggles do not run this repository CI and do not publish an artifact.',
    summary: 'Fail lint, tests, or secret scan and watch the model refuse promotion.',
    relatedLessonIds: ['LES-054'],
  },
  {
    id: 'prc-sim-release',
    topicId: 'release',
    title: 'Release and rollback model',
    honestyLabel:
      'Educational simulation. Strategy buttons do not deploy, shift production traffic, or roll back a live service.',
    summary: 'Promote a canary, inject a failure, and restore the previous artifact in the model.',
    relatedLessonIds: ['LES-109'],
  },
  {
    id: 'prc-sim-incident',
    topicId: 'debugging',
    title: 'Incident response model',
    honestyLabel:
      'Educational simulation. Timeline steps do not page an on-call engineer or change production.',
    summary: 'Confirm impact, contain, gather evidence, and only then propose a lasting fix.',
    relatedLessonIds: ['LES-112'],
  },
  {
    id: 'prc-sim-decision',
    topicId: 'decisions',
    title: 'Technical decision model',
    honestyLabel:
      'Educational simulation. Scores are teaching aids. They do not approve architecture or spend budget.',
    summary: 'Compare keeping PostgreSQL with adding a second database across cost, risk, and reversibility.',
    relatedLessonIds: ['LES-158'],
  },
];

export const PRACTICE_TOPICS: CatalogTopic[] = [
  {
    id: 'codebase',
    title: 'Understanding existing codebases',
    summary: 'Find entry points, data flow, tests, and configuration before changing behavior.',
    lessonIds: ['LES-005', 'LES-051', 'LES-052'],
    exerciseIds: ['prc-ex-codebase-entry'],
    simulationIds: [],
    studioProjectIds: ['stu-legacy-api-refactor'],
  },
  {
    id: 'git',
    title: 'Git and version control',
    summary: 'Use commits, remotes, and recovery commands without rewriting shared history.',
    lessonIds: ['LES-052'],
    exerciseIds: ['prc-ex-git-fetch-pull'],
    simulationIds: ['prc-sim-git-branch'],
    studioProjectIds: [],
  },
  {
    id: 'branching',
    title: 'Branching and collaboration',
    summary: 'Choose a workflow, open reviewable changes, and resolve conflicts safely.',
    lessonIds: ['LES-052'],
    exerciseIds: ['prc-ex-branch-workflow'],
    simulationIds: ['prc-sim-merge-conflict'],
    studioProjectIds: ['stu-ci-quality-gate'],
  },
  {
    id: 'quality',
    title: 'Code quality and maintainability',
    summary: 'Apply naming, cohesion, and design principles as judgment, not slogans.',
    lessonIds: ['LES-045', 'LES-046', 'LES-047'],
    exerciseIds: ['prc-ex-quality-names'],
    simulationIds: [],
    studioProjectIds: ['stu-legacy-api-refactor'],
  },
  {
    id: 'review',
    title: 'Code review',
    summary: 'Inspect diffs for correctness, security, contracts, and tests.',
    lessonIds: ['LES-052', 'LES-159'],
    exerciseIds: ['prc-ex-review-pr'],
    simulationIds: ['prc-sim-code-review'],
    studioProjectIds: ['stu-legacy-api-refactor'],
  },
  {
    id: 'testing',
    title: 'Testing as an engineering practice',
    summary: 'Select tests by risk and keep them deterministic.',
    lessonIds: ['LES-018', 'LES-053'],
    exerciseIds: ['prc-ex-test-risk'],
    simulationIds: [],
    studioProjectIds: ['stu-legacy-api-refactor'],
  },
  {
    id: 'api',
    title: 'API engineering standards',
    summary: 'Keep HTTP contracts stable for other teams and clients.',
    lessonIds: ['LES-084', 'LES-085', 'LES-086'],
    exerciseIds: ['prc-ex-api-spec'],
    simulationIds: [],
    studioProjectIds: ['stu-legacy-api-refactor'],
  },
  {
    id: 'docs',
    title: 'Technical documentation',
    summary: 'Write setup, decision, and release documents a stranger can use.',
    lessonIds: ['LES-158', 'LES-054'],
    exerciseIds: ['prc-ex-docs-review'],
    simulationIds: [],
    studioProjectIds: ['stu-safe-release'],
  },
  {
    id: 'debugging',
    title: 'Debugging and troubleshooting',
    summary: 'Reproduce, hypothesize, and isolate the cause before changing code.',
    lessonIds: ['LES-018', 'LES-042', 'LES-099', 'LES-111', 'LES-112'],
    exerciseIds: ['prc-ex-debug-prod'],
    simulationIds: ['prc-sim-incident'],
    studioProjectIds: ['stu-safe-release'],
  },
  {
    id: 'refactoring',
    title: 'Refactoring and technical debt',
    summary: 'Change structure in small steps while behavior stays locked by tests.',
    lessonIds: ['LES-047', 'LES-054'],
    exerciseIds: ['prc-ex-refactor-safe'],
    simulationIds: [],
    studioProjectIds: ['stu-legacy-api-refactor'],
  },
  {
    id: 'dependencies',
    title: 'Dependency and package management',
    summary: 'Treat lockfiles, licenses, and advisories as release inputs.',
    lessonIds: ['LES-054', 'LES-118'],
    exerciseIds: ['prc-ex-deps-audit'],
    simulationIds: [],
    studioProjectIds: ['stu-dependency-audit'],
  },
  {
    id: 'release',
    title: 'Build and release engineering',
    summary: 'Promote one artifact, verify the release, and keep a rollback path.',
    lessonIds: ['LES-054', 'LES-109'],
    exerciseIds: ['prc-ex-release-strategy'],
    simulationIds: ['prc-sim-release'],
    studioProjectIds: ['stu-safe-release'],
  },
  {
    id: 'cicd',
    title: 'CI/CD and automation',
    summary: 'Gate merges with checks that can actually fail the change.',
    lessonIds: ['LES-054'],
    exerciseIds: ['prc-ex-cicd-gates'],
    simulationIds: ['prc-sim-cicd'],
    studioProjectIds: ['stu-ci-quality-gate'],
  },
  {
    id: 'security',
    title: 'Engineering security practices',
    summary: 'Keep secrets, authorization, and error handling in ordinary reviews.',
    lessonIds: ['LES-114', 'LES-115', 'LES-116', 'LES-118'],
    exerciseIds: ['prc-ex-security-lifecycle'],
    simulationIds: [],
    studioProjectIds: ['stu-dependency-audit'],
  },
  {
    id: 'collaboration',
    title: 'Team communication',
    summary: 'Write bugs, pull requests, and disagreements that another engineer can act on.',
    lessonIds: ['LES-051', 'LES-159', 'LES-160'],
    exerciseIds: ['prc-ex-collab-issue'],
    simulationIds: [],
    studioProjectIds: [],
  },
  {
    id: 'decisions',
    title: 'Engineering decision-making',
    summary: 'Compare alternatives with constraints, cost, and reversibility.',
    lessonIds: ['LES-158', 'LES-160'],
    exerciseIds: ['prc-ex-decision-db'],
    simulationIds: ['prc-sim-decision'],
    studioProjectIds: [],
  },
  {
    id: 'maintenance',
    title: 'Maintenance and technical debt',
    summary: 'Repair hotspots and keep software operable after the first release.',
    lessonIds: ['LES-054', 'LES-132', 'LES-159'],
    exerciseIds: ['prc-ex-debt-priority'],
    simulationIds: [],
    studioProjectIds: ['stu-legacy-api-refactor'],
  },
];

export const PRACTICE_ASSESSMENTS: PracticeAssessment[] = [
  {
    id: 'prc-as-git',
    topicId: 'git',
    title: 'Git safety assessment',
    items: [
      {
        id: 'g1',
        question: 'Which command inspects remote commits without integrating them into the current branch?',
        options: ['git pull', 'git fetch', 'git reset --hard', 'git push --force'],
        correctIndex: 1,
        explanation: 'git fetch updates remote-tracking refs. Integration is a separate step.',
      },
      {
        id: 'g2',
        question: 'A bad commit is already on shared main. What should you do?',
        options: ['git reset --hard and force-push main', 'git revert the commit', 'Delete the remote branch', 'git stash the production server'],
        correctIndex: 1,
        explanation: 'Revert adds a new inverse commit and leaves teammate history intact.',
      },
      {
        id: 'g3',
        question: 'What is the practical difference between git restore and git checkout for files?',
        options: [
          'They are identical in every Git version and both rewrite main',
          'git restore is the clearer file-recovery command; git checkout can also switch branches, which is easy to misuse',
          'git restore publishes a release',
          'git checkout only works on tags',
        ],
        correctIndex: 1,
        explanation: 'Modern Git added restore and switch to split file recovery from branch switching. checkout still exists.',
      },
    ],
  },
  {
    id: 'prc-as-review',
    topicId: 'review',
    title: 'Code review assessment',
    items: [
      {
        id: 'r1',
        question: 'Which finding should block merge?',
        options: ['A variable name is slightly long', 'SQL built by string concatenation', 'The author used a personal comment style', 'The diff is 40 lines'],
        correctIndex: 1,
        explanation: 'Injection risk is a blocking defect. Style can be automated or left as a nit.',
      },
      {
        id: 'r2',
        question: 'What makes a review comment useful?',
        options: ['It is vague and public', 'It is specific, respectful, and names the required change', 'It only mentions formatting', 'It asks the author to rewrite the module'],
        correctIndex: 1,
        explanation: 'Actionable comments include the problem, the reason, and the expected fix.',
      },
      {
        id: 'r3',
        question: 'Why is a missing retry test a review issue?',
        options: ['Tests are decorative', 'Clients and queues retry, so the second call needs a defined result', 'Retries only happen in frontend apps', 'Coverage tools forbid retries'],
        correctIndex: 1,
        explanation: 'Undefined repeat behavior becomes a production incident under timeout retries.',
      },
    ],
  },
  {
    id: 'prc-as-api',
    topicId: 'api',
    title: 'API engineering assessment',
    items: [
      {
        id: 'a1',
        question: 'Why is HTTP 200 with { error: true } a contract bug?',
        options: ['JSON cannot store booleans', 'Clients, caches, and monitors treat 200 as success', 'REST forbids JSON', '200 is slower than 404'],
        correctIndex: 1,
        explanation: 'Status codes are part of the contract. Success and failure must be distinguishable.',
      },
      {
        id: 'a2',
        question: 'When is a new URL version usually justified?',
        options: ['Any time a field is added', 'When a breaking change cannot stay compatible', 'Every sprint', 'When the README changes'],
        correctIndex: 1,
        explanation: 'Prefer additive evolution. Version when old clients would break.',
      },
      {
        id: 'a3',
        question: 'What does an OpenAPI document give other teams?',
        options: ['A machine-readable contract for validation, docs, and client generation', 'A replacement for authentication', 'A guarantee the implementation is fast', 'A Git hosting service'],
        correctIndex: 0,
        explanation: 'The spec is useful only if it matches the running API.',
      },
    ],
  },
  {
    id: 'prc-as-release',
    topicId: 'release',
    title: 'Release management assessment',
    items: [
      {
        id: 'l1',
        question: 'Why promote one built artifact instead of rebuilding in each environment?',
        options: ['Rebuilds are always faster', 'A rebuild can pick up different dependencies and is no longer the tested artifact', 'Staging cannot run tests', 'SemVer forbids builds'],
        correctIndex: 1,
        explanation: 'The artifact that passed CI is the artifact that should reach production.',
      },
      {
        id: 'l2',
        question: 'A canary shows a sharp error increase. What next?',
        options: ['Continue to 100 percent', 'Abort the rollout and restore the previous artifact', 'Delete the metrics', 'Force-push main'],
        correctIndex: 1,
        explanation: 'Progressive delivery is useful only if failure stops the release.',
      },
      {
        id: 'l3',
        question: 'Why can DROP COLUMN during a rolling deploy break rollback?',
        options: ['Columns cannot be dropped in SQL', 'Old instances may still read the dropped column', 'Rollbacks never touch databases', 'Canaries rewrite schemas automatically'],
        correctIndex: 1,
        explanation: 'Use expand-and-contract so old and new versions can run together.',
      },
    ],
  },
];

export const PRACTICE_PATH = {
  id: 'path-professional-practices',
  title: 'Professional engineering practices',
  objective: 'Move from reading a repository to contributing a reviewed, tested, documented, and releasable change.',
};

export function getPracticeExercise(id: string): PracticeExercise | undefined {
  return PRACTICE_EXERCISES.find((exercise) => exercise.id === id);
}

export function getPracticeTopic(id: string): CatalogTopic | undefined {
  return PRACTICE_TOPICS.find((topic) => topic.id === id);
}

export const PRACTICE_SEARCH_INDEX = [
  ...PRACTICE_TOPICS.map((topic) => ({
    id: `prc-topic-${topic.id}`,
    title: topic.title,
    summary: topic.summary,
    targetId: topic.id,
  })),
  ...PRACTICE_EXERCISES.map((exercise) => ({
    id: exercise.id,
    title: exercise.title,
    summary: exercise.prompt,
    targetId: exercise.topicId,
  })),
];
