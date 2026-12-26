import type { PracticeTopicId } from '@/domain/practices/types';

export const PRACTICE_BRIEFINGS: Record<PracticeTopicId, string[]> = {
  codebase: [
    'Read an unfamiliar repository before you change it. Start with the README, package.json scripts, lockfile, and environment example. Then find the process entry point, route table, configuration loader, and test command. A bug that looks like a handler defect can live in validation, a missing environment variable, or a query the handler never owned.',
    'Trace one request end to end. Follow HTTP entry, authentication, authorization, business rules, database access, and the response contract. Note external dependencies such as mail, queues, and payment APIs. Identify which tests cover the path and which configuration values differ between laptop, CI, and production.',
    'Changing code without that map creates the usual failures: a patch in the wrong layer, a broken client contract, a silent config assumption, or a missing regression test. Write down the entry point, the data path, and the tests you will keep green before the first edit.',
  ],
  git: [
    'Git stores immutable snapshots. A commit points to a tree and to parent commits. A branch is a movable pointer to one commit. HEAD names the current branch or, in detached state, a specific commit. Because history is a graph, commands that look similar can move different pointers.',
    'git fetch downloads remote commits and updates remote-tracking refs such as origin/main. git pull fetches and then integrates. On current Git, including 2.98, pull defaults to fast-forward only and fails if the local branch has diverged, unless merge or rebase is requested or configured. Older Git versions often created a merge commit by default. git restore file discards uncommitted edits to that file. git switch changes branches. git checkout can still do both, which is why restore and switch are clearer. git stash parks uncommitted work. git cherry-pick copies one commit onto the current branch. Tags mark releases.',
    'git reset moves the current branch pointer and can rewrite local history. git revert adds a new inverse commit and is the shared-branch undo. git restore is not a substitute for revert. Never force-push a shared branch to hide a mistake. If a private branch must be updated after a rebase, use --force-with-lease only after you understand that the remote branch is yours.',
  ],
  branching: [
    'Teams share a repository by isolating work on branches, reviewing the diff, and merging only after checks pass. Feature branches, bug-fix branches, release branches, and hotfixes exist to control risk. Branch names should say the intent, such as feature/task-timeout or hotfix/duplicate-charge. Protected main should reject unreviewed or failing changes.',
    'Trunk-based development uses short-lived branches, frequent integration, CI on main, and feature flags when a change cannot ship incomplete. GitHub Flow keeps main deployable: branch, pull request, review, merge, deploy. Git Flow adds long-lived develop, release, and hotfix branches. That model can help versioned firmware or boxed releases. It adds merge overhead for a web service that deploys several times a day.',
    'A conflict means Git will not guess which lines to keep. Edit the file, keep the intended result, git add the path, then continue the merge or rebase. Abort if the resolution is wrong. Multiple engineers can work safely when branches stay small, main stays protected, and shared history is not rewritten.',
  ],
  quality: [
    'Maintainable code is code another engineer can change without reconstructing the author. Name intent, keep functions close to one reason to change, and separate validation, persistence, and notification. Encapsulation hides representation. Abstraction hides irrelevant detail. Cohesion keeps related rules together. Coupling is the cost of changing one module when another module changes.',
    'SOLID, DRY, KISS, and YAGNI are judgment tools. DRY removes duplicated knowledge, not every similar line. Two date checks that look alike can be a billing cutoff and a password-reset expiry. Merging them because they look similar creates a false abstraction. YAGNI refuses a plugin system before a second real caller exists. KISS prefers the smallest design that still handles the known failure cases.',
    'Error handling and input validation belong at trust boundaries. Type safety catches a class of mistakes early. Duplication of a business rule is dangerous. Duplication of a framework wrapper is often cheaper than a premature shared helper. Improve code with before-and-after changes that keep behavior and make the next review easier.',
  ],
  review: [
    'A useful review inspects a proposed change for correctness, readability, security, performance, reliability, tests, maintainability, and architectural fit. Formatting is usually a formatter job. Blocking defects change behavior, leak data, break a contract, or skip a required test. Important suggestions improve the design without stopping a safe merge. Personal preference is not a review standard.',
    'Write comments that are specific, respectful, and actionable. Name the line of risk, the failure, and the required change. Poor comment: this is wrong. Better comment: completeTask concatenates id into SQL. Use a bound parameter, because a crafted id can change the query. Ask when the intent is unclear. Do not demand a rewrite to match a private style.',
    'Review the retry path, the missing-record path, and the log line, not only the happy path. A second complete call, a 200 response with an error field, and a session token in logs are production defects even when the diff is short.',
  ],
  testing: [
    'Testing is part of ordinary development. Unit tests check pure rules. Integration tests check real database or HTTP seams. Contract tests protect another team. End-to-end tests cover a few critical journeys. Smoke tests prove a release can start. Regression tests lock a bug that already happened. Load, performance, and security tests answer different questions from a unit assertion.',
    'Keep tests isolated and deterministic. Fixtures should be explicit. Mocks replace collaborators. Stubs return canned answers. A real clock, a shared database row, or a two-second sleep makes a flake. Inject time and random seeds. Prefer behavior assertions over private call counts.',
    'Choose tests by risk. High line coverage can still miss a duplicate charge if the suite only exercises getters. Coverage is a map of untested lines, not a quality score. Add the rounding boundary, the uniqueness constraint, and the duplicate webhook before chasing 100 percent.',
  ],
  api: [
    'An API contract is a promise to clients, caches, and other teams. Use nouns for resources and HTTP methods for actions. GET reads. POST creates. PUT replaces. PATCH updates. DELETE removes. Create usually returns 201. A missing resource returns 404. Invalid input returns 400. Auth failures distinguish 401 and 403. A conflict can return 409. Do not return HTTP 200 with an error field.',
    'List endpoints need bounded pagination, filtering, and sorting. Prefer cursor pagination for growing collections. Errors need a stable machine-readable shape, such as a problem-details object with a code and message. Authenticate the caller, then authorize the action. Rate-limit expensive routes. Make retries safe with idempotency keys or natural uniqueness. Set timeouts. Retry only idempotent operations, with backoff. Document the contract in OpenAPI and keep the document aligned with the running API.',
    'Prefer additive evolution. An optional field is usually compatible. Rename-and-delete is breaking. Version the URL when old clients would break, not every time a field is added. Inconsistent response formats force every client to special-case your service.',
  ],
  docs: [
    'Write documentation for a specific reader. A README tells a new engineer how to install, configure, test, and run the service. An API document describes the contract. An architecture note explains the current shape and the rejected alternative. An Architecture Decision Record stores context, decision, and consequences. A runbook tells on-call how to detect, contain, and recover. Release notes say what changed, how to verify, and how to roll back.',
    'Useful documents are accurate, short enough to maintain, and tied to current commands. They do not paste the entire server file. Duplicated source drifts. Incident reports record timeline, impact, cause, and follow-up. Changelogs help consumers. Deployment instructions name the artifact, the environment, and the abort condition.',
    'Review a document by asking whether a stranger can set up, test, operate, and recover. Missing runtime version, missing environment variables, and a release note that only says the deploy went fine are blocking defects. Heading style is not.',
  ],
  debugging: [
    'Debug by forming and testing hypotheses. Reproduce the symptom, read the error and stack trace, and compare environments. Then inspect logs, a breakpoint, a network request, or a query plan. Change one likely cause. Random edits hide the fault and create new ones.',
    'Common production shapes include an API that works locally and fails in production, a query that became slow, a background job that ran twice, a frontend request that returned an unexpected status, a service that failed under load, and a deploy that introduced a regression. Each shape has a first evidence source: config and replica health, EXPLAIN and indexes, job idempotency keys, status codes and payloads, saturation metrics, or the diff since the last good release.',
    'Isolate the cause before a rewrite. Confirm the time window, the failing input, and the environment. A missing DATABASE_URL on one replica is not a query bug. A duplicate job is not fixed by adding a sleep. After the fix, verify recovery and add the check that would have caught the same failure earlier.',
  ],
  refactoring: [
    'Refactoring changes structure while behavior stays the same. Rewriting replaces the system and needs a new design review. Code smells such as long functions, mixed responsibilities, and duplicated rules are reasons to improve structure. They are not reasons to stop delivery and rebuild the product.',
    'Lock current behavior with characterization tests before moving code. Cover success, missing records, invalid input, and retries. Then make one small structural change, re-run the tests, and commit a diff a reviewer can read. Keep cleanup separate from a new feature.',
    'Legacy code is code without a trustworthy test lock. Add seams, then change it. Technical debt is acceptable when it is deliberate, bounded, and cheaper than the alternative today. It becomes dangerous when it slows every change or hides failure. Repair hotspots that change often and have already caused incidents. Leave stable ugly code until a change is required.',
  ],
  dependencies: [
    'A package manager installs a graph. package.json or equivalent declares direct dependencies, often as ranges. The lockfile pins the resolved versions, including transitive packages. CI and laptops must install from the lockfile or builds drift. Semantic versioning signals compatible and breaking releases. A caret range is not a pin.',
    'Review upgrades. A minor bump can still break an undocumented behavior. Trace whether the application actually loads a vulnerable transitive package, then upgrade, replace, or isolate it. Check licenses before adding a library. Treat an unknown license as a finding. Supply-chain risk includes compromised releases, install scripts, and packages that only wrap the standard library.',
    'Add a dependency when it reduces real maintenance cost and the project is maintained. Do not add a package to format one date string the platform already formats. Do not delete the lockfile to get latest. Reproducible builds are a release requirement.',
  ],
  release: [
    'Software moves from a commit to a release through a build pipeline, environments, and a verification step. Development, staging, and production should run the same artifact. Rebuild on each host and the production bytes are no longer the tested bytes. Version the artifact. Keep release candidates when a change needs soak time. Write release notes with verify and rollback steps.',
    'Rolling deployment replaces instances gradually. Blue-green keeps two environments and switches traffic. Canary sends a small share first. Feature flags separate deploy from release. Database changes need expand-and-contract so old and new versions can run together. Configuration belongs outside the artifact and must be checked in each environment.',
    'A green build is not a verified release. After rollout, check health and a critical path. If error rate or latency crosses the abort line, stop and restore the previous artifact. Rollback needs that previous artifact to still exist. DROP COLUMN during a rolling deploy can make rollback crash old instances.',
  ],
  cicd: [
    'Continuous integration merges small changes against automated checks. Continuous delivery keeps main deployable. Continuous deployment ships passing commits to production automatically. Useful gates include lockfile install, lint, typecheck, unit and integration tests, build, and secret scanning. Cheap checks fail first. A gate that cannot stop a merge is decoration.',
    'This repository CI installs with npm ci, then runs validators, typecheck, lint, tests, build, and a dist smoke check. That is a real workflow file. Educational examples below are labeled. They do not run GitHub Actions and they do not deploy the app.',
    'Educational pipeline sketch, not a live runner:\nname: educational-pr-gates\non: [pull_request]\njobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 22\n          cache: npm\n      - run: npm ci\n      - run: npm run lint\n      - run: npm run typecheck\n      - run: npm test\n      - run: npm run build\nKeep secrets out of logs. Deploy only after required checks pass. Do not add steps that always succeed just to lengthen the pipeline.',
  ],
  security: [
    'Secure development is a review habit across the lifecycle. Validate input at trust boundaries. Authenticate the caller, then authorize the action. A present JWT is not admin permission. Store secrets in the environment or a secret store. Never commit live keys. Rotate a secret that entered Git or logs.',
    'Return generic client errors. Keep stack traces in restricted logs. Do not log session tokens, passwords, or authorization headers. Use parameterized queries. Protect sessions with secure cookie flags where cookies are used. Scan dependencies. Deploy with least privilege and verified artifacts.',
    'Security review belongs on the same pull request as the feature. An admin export that only checks login, a sample commit with API_KEY=live-demo, and a stack trace returned to the browser are blocking defects. A final scan after release is too late for those mistakes.',
  ],
  collaboration: [
    'Engineering communication lets another person act. A useful bug report includes the request, expected result, actual result, environment, and time. A pull request description says what changed, why, how to test, and what risk remains. An incident update says impact, current action, and next checkpoint. A handover names unfinished work, owners, and known traps.',
    'Ask questions with the evidence you already gathered. Write technical updates in plain language. Define a term if the reader may not share it. Disagree with a reason, a constraint, and a proposed alternative. Do not attack the reviewer or hide behind jargon.',
    'Professional disagreement is part of design. Record the decision, the rejected option, and the condition that would reopen it. A reply of "fixed" with no test or evidence is not a review response.',
  ],
  decisions: [
    'Start a technical decision with the problem, the requirements, and the constraints. List alternatives. Compare trade-offs, risks, cost, complexity, operational impact, reversibility, and long-term maintenance. A popular tool is not a requirement.',
    'Example: one report query is slow, the data already lives in PostgreSQL, the team knows SQL, and an index or projection can be measured. Adding a second database this sprint adds backup, migration, on-call, and consistency cost. Keep the current store, measure, and write an ADR if the second store is still needed later. That choice stays reversible.',
    'There is no universal winner. A new database can be right when the current limits are real, the migration is planned, and the team can operate it. Record the decision, the rejected alternative, and the trigger that would reopen the choice.',
  ],
  maintenance: [
    'Most engineering time after the first release is maintenance: incidents, dependency updates, small fixes, and debt. Rank work by change frequency and risk. A file that changes every week and has caused incidents is a hotspot. An ugly file that nobody touches can wait.',
    'Pay down hotspots with tests and small refactors. Do not rewrite the service for cleanliness alone. A rewrite needs a behavior lock, a migration plan, and a reason the incremental path cannot work. Restarts that hide a recurring incident are not a maintenance plan.',
    'Keep software operable: current runbooks, known alerts, supported dependencies, and a rollback path. Maintenance is successful when the next change is safer and cheaper than the last one.',
  ],
};
