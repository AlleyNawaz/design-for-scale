import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const SOFTWARE_ENG_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-051', domainId: 'DOM-08', courseId: 'CRS-12', moduleId: 'MOD-12-01',
    lessonType: 'conceptual', difficulty: 'Beginner', estimatedMinutes: 45, status: 'published',
    contentVersion: '1.1.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-018'], relatedLessonIds: ['LES-052', 'LES-096'],
    prevLessonId: 'LES-043', nextLessonId: 'LES-052',
    tags: ['sdlc', 'requirements', 'fr', 'nfr', 'agile', 'scrum', 'kanban'],
    title: 'SDLC, Requirements Engineering, Agile, Scrum and Kanban',
    summary: 'Translate vague product requests into testable functional and measurable non-functional requirements, and pick Scrum vs Kanban based on work predictability.',
    outcomePreview: 'You will rewrite ambiguous feature asks into concrete acceptance criteria and measurable latency/reliability SLOs.',
    whyItMatters: 'Most wasted engineering sprints come from building the wrong thing or discovering scale, privacy, and latency limits after launch.',
    learningObjectives: [
      'Separate functional requirements (what it does) from measurable non-functional requirements (how well it runs).',
      'Write concrete Given/When/Then acceptance criteria leaving zero ambiguity.',
      'Compare Scrum time-boxed sprints against Kanban continuous flow with WIP limits.',
    ],
    prerequisiteReview: [{ concept: 'Testing Edge Cases', recap: 'Clear requirements turn directly into repeatable assertions.', lessonId: 'LES-018' }],
    coreExplanation: {
      intuition: 'Building software without requirements is like renovating a house without agreeing on the floor plan or budget: every wall moves twice and costs triple.',
      definition: 'Functional Requirements (FRs) describe observable user behaviors. Non-Functional Requirements (NFRs) set measurable constraints on latency, availability, security, scale, and maintainability. Agile delivers iteratively with fast feedback via Scrum (fixed sprints) or Kanban (continuous pull flow capped by WIP limits).',
      keyTerms: [
        { term: 'FR vs NFR', meaning: 'FR = "user can reset password"; NFR = "reset email queues in < 2s p99, link expires in 15 min, single-use".' },
        { term: 'WIP Limit', meaning: 'Cap on parallel in-progress tasks preventing context-switch thrashing inside Kanban.' },
        { term: 'Acceptance Criteria', meaning: 'Concrete pass/fail rules verified before closing a ticket.' },
      ],
      mechanics: [
        'Bad NFR: "Must be fast and secure." Good NFR: "p95 < 200 ms at 1,000 RPS; passwords hashed with Argon2id."',
        'Scrum suits planned multi-week product goals; Kanban suits unpredictable bug triage, platform support, and incident queues.',
        'Before implementing a request in an existing repository, find the entry point, configuration, tests, and data path. A clear requirement still fails if the change lands in the wrong layer or skips a constraint the current system already enforces.',
        'Map repository structure, dependencies, environment variables, build scripts, API boundaries, database access, and deployment config. Trace one request from the process entry to the response. Identify external services and the tests that cover the path. Editing without that map often patches the wrong layer or breaks a client contract.',
      ],
      internalSteps: [
        'Clarify problem and explicit non-goals.',
        'Draft FR behaviors + edge cases (empty, error, duplicate).',
        'Attach measurable NFR thresholds (latency, uptime, durability, compliance).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les051-cmp', kind: 'comparison', title: 'Scrum vs Kanban workflow comparison',
        caption: 'Choose workflow discipline matching how predictable incoming work is.',
        explanation: 'Both avoid long silent waterfall cycles with zero user feedback.',
        table: {
          headers: ['Trait', 'Scrum', 'Kanban'],
          rows: [
            ['Cadence', 'Fixed 1 to 2 week sprints', 'Continuous delivery flow'],
            ['Scope Changes', 'Protected inside active sprint', 'Pull next priority whenever slot frees'],
            ['Constraint Tool', 'Sprint commitment', 'Explicit WIP column limits'],
            ['Best For', 'Feature teams shipping milestones', 'SRE / support / maintenance teams'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Turning a vague request into testable criteria',
        scenario: 'Stakeholder asks: "Add password reset so users do not get locked out."',
        steps: [
          'FR: Submit email -> generate single-use CSPRNG token valid 15 min -> store SHA-256 hash of token -> send link.',
          'Edge case: Unknown email still returns generic 200 message (prevents account enumeration!).',
          'NFR: Rate limit 5 reset requests per hour per email+IP; revoke existing active sessions after password change.',
        ],
        conclusion: 'Explicit edge cases prevent security flaws before a single line of code is written.',
      },
    ],
    codeExamples: [
      {
        title: 'Acceptance criteria spec structure checked in JS',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const criteria = [
  { id: 'AC-1', kind: 'FR', rule: 'Given valid token, when user sets new password, then login succeeds.' },
  { id: 'AC-2', kind: 'NFR', rule: 'Given unknown email, response stays generic HTTP 200 (< 300ms).' },
  { id: 'AC-3', kind: 'NFR', rule: 'Used or expired (>15m) tokens return HTTP 400.' },
];
console.log('criteria:', criteria.length, '| NFR count:', criteria.filter((c) => c.kind === 'NFR').length);`,
        explanation: ['Making every requirement testable eliminates subjective "looks done" debates in review.'],
        expectedOutput: `criteria: 3 | NFR count: 2`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Crisp requirements guide daily product engineering and system design interviews alike.',
      realSystems: [
        { system: 'RFC / PRD Templates', howUsed: 'Pair problem, non-goals, FRs, and measurable NFRs before architectural estimation begins.' },
        { system: 'Kanban SRE Queues', howUsed: 'Cap WIP so on-call engineers finish active tickets before starting new investigations.' },
      ],
    },
    tradeoffs: {
      benefits: ['Drastically cuts rework, missed security edge cases, and scope creep.'],
      costsAndLimits: ['Over-specifying tiny UI tweaks wastes time; keep specs proportional to change risk.'],
      whenToUse: ['Any multi-day feature, API contract change, or system design review.'],
      whenNotToUse: ['Avoid 10-page formal specs for a 2-line copy fix.'],
      alternatives: [
        { option: 'Lightweight RFC', strengths: 'Fast alignment & clear history', weaknesses: 'Requires disciplined review', bestFor: 'Product & architecture changes' },
        { option: 'Ad-hoc coding', strengths: 'Fastest start', weaknesses: 'High rework & missed constraints', bestFor: 'Disposable prototypes only' },
      ],
    },
    commonMistakes: [
      { mistake: 'Writing unmeasurable NFRs ("fast", "scalable", "secure").', whyItHappens: 'Skipping target traffic and latency numbers.', howToAvoid: 'Always attach numbers: QPS, p95/p99 ms, uptime %, retention period.' },
      { mistake: 'Using Scrum rigidly for unpredictable interrupt-driven ops teams.', whyItHappens: 'Copying another team process without checking workflow shape.', howToAvoid: 'Use Kanban with explicit WIP limits for support/incident queues.' },
    ],
    quiz: [
      { id: 'q1', question: 'Which statement is a properly measurable Non-Functional Requirement?', options: ['The search must feel super fast', 'Search p95 latency must stay under 250 ms at 500 QPS', 'The UI should look clean', 'Make it scalable'], correctIndex: 1, explanation: 'Specific numbers turn subjective goals into verifiable tests and SLOs.' },
      { id: 'q2', question: 'Why do Kanban boards enforce WIP limits?', options: ['To hide unfinished work', 'To reduce context switching and finish active tasks faster before starting new ones', 'To ban pair programming', 'To replace Git'], correctIndex: 1, explanation: 'High WIP causes partial work to stall and inflates cycle time.' },
    ],
    exercises: [
      {
        id: 'ex-les051-2', title: 'Investigate a repository before changing a handler',
        prompt: 'A bug says POST /v1/tasks returns 500 for an empty title. List the investigation steps before you edit the handler, and name one risk of changing code first.',
        requirements: ['Include entry point, request path, and existing tests.', 'Name a failure caused by skipping investigation.'],
        hints: ['Read package.json and the route table.', 'Empty-title failures can live in validation or domain rules.'],
        evaluationCriteria: ['Investigation order is explicit.', 'A concrete skip-investigation risk is named.'],
        solution: 'Read README and package.json, open the process entry, trace POST /v1/tasks through validation and domain logic, then read the existing empty-title tests. Changing the handler first can patch the wrong layer or miss a rule the current tests already describe.',
      },
      {
        id: 'ex-les051-1', title: 'Rewrite 2 vague requirements',
        prompt: 'Convert (1) "export reports reliably" and (2) "keep logins safe" into 1 FR + 1 measurable NFR each.',
        requirements: ['Include numeric thresholds or exact controls.'],
        hints: ['Async job/timeout for export; hashing + rate limit for login.'],
        evaluationCriteria: ['Concrete, testable FR and measurable NFR for both.'],
        solution: '1) FR: Async CSV export emails presigned link. NFR: Handles 1M rows without API OOM; completes within 5 min p95.\n2) FR: Users sign in via email/password. NFR: Argon2id password hash; max 10 failed tries / 15 min per IP+account.',
      },
    ],
    interviewConnection: {
      summary: 'Directly forms the first 5 minutes of every system design interview and behavioral planning round.',
      qbankSubjects: ['high-level-design', 'behavioral-leadership'],
      commonPrompts: ['How do you gather requirements for a new feature?', 'Scrum vs Kanban?'],
      followUps: ['How do you handle mid-sprint urgent scope changes?'],
    },
    furtherLearning: [{ title: 'Git Internals, Branching Strategies, Rebasing, PRs and Code Reviews', reason: 'Manage team code evolution cleanly.', lessonId: 'LES-052' }],
    references: [
      { title: 'Atlassian Agile Guide: Scrum vs Kanban', url: 'https://www.atlassian.com/agile/kanban/kanban-vs-scrum', kind: 'guide', note: 'Clear operational contrast between sprint and flow models.' },
      { title: 'Agile Manifesto Principles', url: 'https://agilemanifesto.org/principles.html', kind: 'guide', note: 'Primary reference for iterative delivery principles.' },
    ],
  },
  {
    id: 'LES-052', domainId: 'DOM-08', courseId: 'CRS-12', moduleId: 'MOD-12-01',
    lessonType: 'lab', difficulty: 'Intermediate', estimatedMinutes: 60, status: 'published',
    contentVersion: '1.1.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-005'], relatedLessonIds: ['LES-053', 'LES-054'],
    prevLessonId: 'LES-051', nextLessonId: 'LES-053',
    tags: ['git', 'dag', 'merge', 'rebase', 'revert', 'fetch', 'stash', 'code-review', 'trunk-based'],
    title: 'Git Internals, Branching Strategies, Rebasing, PRs and Code Reviews',
    summary: 'Understand Git as a content-addressed commit DAG (blobs, trees, commits), choose merge vs rebase vs revert safely, and write small reviewable pull requests.',
    outcomePreview: 'You will recover safely from mistakes on shared branches and never force-push over teammates history.',
    whyItMatters: 'Blindly copy-pasting Git commands causes lost commits, messy giant PRs, and broken main branches. Knowing Git commits form an immutable DAG makes every operation predictable.',
    learningObjectives: [
      'Explain blobs, trees, commits, branches (moving pointers), and HEAD.',
      'Choose `git revert` on shared branches vs `git rebase` on private unpushed feature branches.',
      'Practice trunk-based development with small focused PRs and constructive reviews.',
    ],
    prerequisiteReview: [{ concept: 'DAGs & Hashing', recap: 'Git commits point to parent hashes forming a Directed Acyclic Graph.', lessonId: 'LES-022' }],
    coreExplanation: {
      intuition: 'A Git branch is NOT a copied folder: it is just a tiny 41-byte sticky note containing one commit SHA-1 hash. Moving the note forward when you commit is instant.',
      definition: 'Git stores immutable snapshots keyed by SHA hash: blobs (file contents), trees (directories), and commits (tree pointer + parent commit hash(es) + metadata). Rebasing replays unpushed commits onto a new parent commit with brand-new hashes.',
      keyTerms: [
        { term: 'Merge vs Rebase', meaning: 'Merge joins histories keeping original hashes; rebase replays commits linearly changing hashes.' },
        { term: 'git revert', meaning: 'Adds a NEW inverse commit undoing changes safely without rewriting shared history.' },
        { term: 'Trunk-Based Development', meaning: 'Short-lived branches merged daily into main behind feature flags/CI checks.' },
        { term: 'fetch vs pull', meaning: 'fetch updates remote-tracking refs. pull fetches and then integrates. Current Git defaults pull to fast-forward only.' },
        { term: 'restore vs checkout', meaning: 'git restore recovers file contents. git checkout can also switch branches, which is easy to misuse. git switch is the clearer branch command.' },
      ],
      mechanics: [
        'Golden Rule of Rebasing: never rebase or force-push commits already shared on `main`. Rewritten IDs break every teammate clone. If a personal branch must be updated after a rebase, prefer `--force-with-lease` and only after you understand that the remote branch is yours.',
        'Use `git bisect` (binary search across commits) to pinpoint the exact regression commit in about log2(N) runs. Use `git stash` to park uncommitted work, and `git cherry-pick` to copy one commit onto the current branch. Tags mark releases; annotated tags store a message and tagger.',
        'Small PRs get defects caught faster than thousand-line rubber-stamped PRs. `git fetch` lets you inspect `origin/main` before integrating. `git pull` is fetch plus integration. On current Git, including 2.98, pull defaults to fast-forward only and fails if the local branch has diverged, unless merge or rebase is requested or configured. Older Git versions often created a merge commit by default. `git revert` adds a new inverse commit. `git reset` moves the branch pointer and can rewrite history. `git restore file` discards uncommitted edits to that file and is not a shared-history undo.',
        'A conflict is Git refusing to guess. Edit the file, keep the intended lines, `git add` the path, then `git merge --continue` or `git rebase --continue`. `git merge --abort` or `git rebase --abort` returns to the pre-operation state. Uncommitted work lost to `reset --hard` is not in reflog.',
      ],
      internalSteps: [
        'Create short-lived branch off latest main.',
        'Make atomic commits explaining what changed and why.',
        'Rebase private branch if behind main; resolve conflicts; run checks.',
        'Open focused PR -> address review -> merge; if prod breaks later, use git revert.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les052-dag', kind: 'comparison', title: 'Undo & integration command chooser',
        caption: 'Pick the command matching whether history is private or already pushed/shared.',
        explanation: 'Preserving shared commit hashes keeps team history trustworthy and auditable.',
        table: {
          headers: ['Situation', 'Safe Command', 'Rewrites History?'],
          rows: [
            ['Undo bad commit already on main', 'git revert <sha>', 'No (safe!)'],
            ['Sync private local branch w/ main', 'git rebase main', 'Yes (private only)'],
            ['Find exact commit breaking test', 'git bisect', 'No (read-only search)'],
            ['Recover dropped local commit', 'git reflog', 'No (safety log)'],
            ['Inspect remote commits before combining', 'git fetch', 'No'],
            ['Discard uncommitted edits in one file', 'git restore <file>', 'No (working tree only)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Rolling back a broken payment commit pushed to main 20 minutes ago',
        scenario: 'Commit C4 broke checkout in production; C5 was already merged after it.',
        steps: [
          'Do NOT run `git reset --hard` + force-push (destroys C5 and teammates branches!).',
          'Run `git revert C4` -> creates brand-new commit C6 inverting only C4 cleanly.',
          'CI passes, push C6 normally, prod recovers with full audit history intact.',
        ],
        conclusion: 'On shared branches, always move forward with `git revert`.',
      },
    ],
    codeExamples: [
      {
        title: 'Inspecting real Git commit count and branch safely in POSIX sh',
        language: 'bash', runtimeVersion: 'POSIX sh + git', dependencies: 'git',
        runCommand: 'git log -n 3 --oneline',
        code: `# Safe read-only inspection commands (zero history rewrite):
git status -s
git log -n 5 --oneline
# On shared main, undo bad commit <SHA> safely via:
#   git revert <SHA>`,
        explanation: ['status and log inspect state safely.', 'Commented revert command avoids accidentally mutating history during learning.'],
        expectedOutput: `<short-sha> <commit message> (up to 5 recent commits)`,
        executionVerified: false,
      },
    ],
    practicalApplication: {
      summary: 'Git hygiene multiplies engineering velocity and lowers release risk.',
      realSystems: [
        { system: 'CI Branch Protection', howUsed: 'Blocks direct pushes/force-pushes to main and requires green tests + code review before merge.' },
        { system: 'Trunk-Based CI/CD', howUsed: 'High-performing teams integrate small PRs daily instead of painful month-long merge conflicts.' },
      ],
    },
    tradeoffs: {
      benefits: ['Full auditability, instant branching, safe rollbacks, reliable bisect debugging.'],
      costsAndLimits: ['Rebasing rewrites hashes requiring conflict resolution per replayed commit if diverged far.'],
      whenToUse: ['Trunk-based small PRs + revert on shared branches + rebase only locally.'],
      whenNotToUse: ['Never force-push main (`git push --force`).'],
      alternatives: [
        { option: 'Trunk-based dev', strengths: 'Tiny merges, fast CI feedback', weaknesses: 'Needs feature flags & strong tests', bestFor: 'Web/SaaS continuous delivery' },
        { option: 'GitHub Flow', strengths: 'Simple branch, review, merge, deploy loop', weaknesses: 'Needs a deployable main and working CI', bestFor: 'Small teams shipping from main' },
        { option: 'GitFlow', strengths: 'Supports parallel release lines', weaknesses: 'Heavy merge overhead', bestFor: 'Boxed desktop/firmware releases' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using `git reset --hard` + force-push to undo a commit on shared main.', whyItHappens: 'Mixing up local cleanup with shared rollback.', howToAvoid: 'Use `git revert` on shared branches.' },
      { mistake: 'Opening giant 2,000-line PRs mixing refactoring with new features.', whyItHappens: 'Working too long off main without splitting.', howToAvoid: 'Submit tiny single-purpose PRs (refactor PR first, feature PR second).' },
    ],
    quiz: [
      { id: 'q1', question: 'Which command safely undoes a bad commit that is ALREADY pushed and shared on main?', options: ['git reset --hard + push --force', 'git revert <sha>', 'Delete .git folder', 'git rebase -i main'], correctIndex: 1, explanation: 'git revert appends a new inverse commit preserving team history cleanly.' },
      { id: 'q2', question: 'What is a Git branch internally?', options: ['Full copy of the folder', 'A lightweight mutable pointer to one commit SHA in the DAG', 'A zip archive', 'A database table'], correctIndex: 1, explanation: 'Creating or switching branches updates tiny hash pointers instantaneously.' },
      { id: 'q3', question: 'What does `git fetch` do that `git pull` also does as its first step?', options: ['Rewrites main with new commit IDs', 'Downloads remote commits and updates remote-tracking refs without requiring an immediate merge', 'Deletes the working tree', 'Creates a release tag'], correctIndex: 1, explanation: 'fetch updates remote-tracking refs. pull then integrates those commits into the current branch.' },
      { id: 'q4', question: 'Which command is the clearer modern way to discard uncommitted edits in one file?', options: ['git restore README.md', 'git push --force', 'git revert HEAD', 'git tag v1.0.0'], correctIndex: 0, explanation: 'git restore targets file contents. checkout can also switch branches, which is why restore and switch exist.' },
    ],
    exercises: [
      {
        id: 'ex-les052-1', title: 'Choose revert vs rebase vs bisect',
        prompt: 'Pick the exact Git command for: (1) pinpointing which of 256 commits introduced a bug, (2) undoing yesterday merged commit on main, (3) cleaning 3 unpushed local typo commits.',
        requirements: ['Name command and whether history changes.'],
        hints: ['Binary search = bisect; shared undo = revert; private cleanup = rebase.'],
        evaluationCriteria: ['All 3 exact commands and safety rationale.'],
        solution: '1) git bisect (~8 steps via binary search, read-only).\n2) git revert <sha> (safe, new commit).\n3) git rebase -i HEAD~3 (private unpushed branch only).',
      },
      {
        id: 'ex-les052-2', title: 'Resolve a shared-branch conflict safely',
        prompt: 'Your feature branch and main both edited timeoutMs. Describe the conflict steps, and say why you must not force-push main after a local reset.',
        requirements: ['Include edit, add, and continue or abort.', 'Name the shared-branch undo command if main is already broken.'],
        hints: ['A conflict is an unresolved merge, not a finished commit.', 'Shared undo is revert.'],
        evaluationCriteria: ['Conflict continuation is explicit.', 'Force-push to shared main is rejected.'],
        solution: 'Inspect both sides, edit the file to the intended timeout, git add the path, then git merge --continue. Abort if the resolution is wrong. If a bad commit is already on main, use git revert rather than reset plus force-push.',
      },
    ],
    interviewConnection: {
      summary: 'Checks practical team collaboration maturity alongside Git fundamentals.',
      qbankSubjects: ['cloud-devops', 'software-design-patterns'],
      commonPrompts: ['Explain merge vs rebase.', 'How do you roll back a bad commit safely on main?'],
      followUps: ['How does git bisect find regressions in O(log n) builds?'],
    },
    furtherLearning: [{ title: 'Unit, Integration, Contract and E2E Testing with TDD', reason: 'Protect every PR automatically before merge.', lessonId: 'LES-053' }],
    references: [
      { title: 'Pro Git Book (Free Official)', url: 'https://git-scm.com/book/en/v2', kind: 'book', note: 'Best deep dive into Git objects, DAGs, and workflows.' },
      { title: 'Trunk Based Development', url: 'https://trunkbaseddevelopment.com/', kind: 'guide', note: 'Practical team branching and feature-flag guide.' },
    ],
  },
  {
    id: 'LES-053', domainId: 'DOM-08', courseId: 'CRS-12', moduleId: 'MOD-12-02',
    lessonType: 'programming', difficulty: 'Intermediate', estimatedMinutes: 60, status: 'published',
    contentVersion: '1.1.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-018'], relatedLessonIds: ['LES-054'],
    prevLessonId: 'LES-052', nextLessonId: 'LES-054',
    tags: ['testing', 'unit-test', 'integration-test', 'e2e', 'tdd', 'mocking'],
    title: 'Unit, Integration, Contract and E2E Testing with TDD',
    summary: 'Balance fast unit tests, DB-backed integration tests, and lean E2E flows without brittle over-mocking or flaky test suites.',
    outcomePreview: 'You will assign each behavior to the lowest reliable test tier and diagnose why mocked tests miss real SQL bugs.',
    whyItMatters: 'A test suite full of brittle mocks breaks on every harmless refactor while letting real broken SQL queries ship straight to production.',
    learningObjectives: [
      'Allocate test coverage intelligently across unit, integration, contract, and E2E layers.',
      'Distinguish fakes, stubs, and mocks, and spot over-mocking tests coupled to implementation details.',
      'Identify top root causes of flaky tests (shared mutable state, real clocks, uncontrolled network).',
    ],
    prerequisiteReview: [{ concept: 'Arrange-Act-Assert', recap: 'Tests stay crisp by isolating setup, single action, and outcome check.', lessonId: 'LES-018' }],
    coreExplanation: {
      intuition: 'Testing a car solely by mocking the engine confirms the dashboard needle moves, not that the car actually drives. Combine fast component checks (unit) with real engine-on-stand checks (integration) and a couple of short road drives (E2E).',
      definition: 'The Testing Pyramid balances speed/isolation against confidence: many fast unit tests at the base, focused integration tests verifying DB/HTTP seams in the middle, and minimal critical-journey E2E tests at the top. TDD loops Red (failing test) -> Green (minimal code) -> Refactor.',
      keyTerms: [
        { term: 'Unit Test', meaning: 'Tests pure logic/small module in ms with zero network/disk I/O.' },
        { term: 'Integration Test', meaning: 'Tests real boundaries together (e.g., repository code against real test Postgres/SQLite).' },
        { term: 'Flaky Test', meaning: 'Non-deterministic test passing sometimes and failing sometimes with zero code change.' },
      ],
      mechanics: [
        'Test observable behavior ("returns 409 on duplicate email"), not private helper call counts ("called repo.save twice").',
        'Inject fake clocks/random seeds so expiry/backoff tests finish instantaneously and deterministically.',
        'Keep E2E tests strictly on critical revenue/auth journeys (signup, checkout) so CI finishes fast.',
        'Choose tests by risk. Smoke checks prove a release can start. Contract tests protect another team API. Load and security tests answer different questions from unit tests. High line coverage with weak assertions is not quality.',
      ],
      internalSteps: [
        'Red: write failing test capturing exact expected behavior.',
        'Green: implement minimal code turning test green.',
        'Refactor: clean structure safely while keeping tests green.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les053-pyr', kind: 'comparison', title: 'Testing tiers: speed vs integration confidence',
        caption: 'Avoid the inverted ice-cream cone (mostly slow flaky E2E tests).',
        explanation: 'Every bug should be caught at the fastest layer capable of reproducing it faithfully.',
        table: {
          headers: ['Tier', 'Speed', 'Confidence', 'Primary Target'],
          rows: [
            ['Unit', 'Milliseconds', 'Logic & edge cases', 'Pure domain math, parsers, rules'],
            ['Integration', 'Seconds', 'Real SQL/HTTP wiring', 'Queries, transactions, API contracts'],
            ['E2E (Browser)', 'Tens of sec+', 'Full user flow', 'Top 5 critical journeys'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why mocking SQL hides real schema bugs',
        scenario: 'A unit test mocks `db.query` returning `{ rows: [mockOrder] }` while production SQL has a typo in `WHERE user_id = ?`.',
        steps: [
          'Mocked test passes 100% because it never parsed or executed SQL!',
          'Real integration test against in-memory SQLite or Testcontainers Postgres fails immediately on the syntax/column error.',
        ],
        conclusion: 'Never mock the database to test query logic; reserve mocks strictly for flaky/paid third-party boundaries.',
      },
    ],
    codeExamples: [
      {
        title: 'Testable expiry check using an injected clock (zero flaky sleep!)',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (built-in node:assert)',
        runCommand: 'node example.mjs',
        code: `import assert from 'node:assert/strict';

function isTokenExpired(issuedAtMs, ttlMs, nowMs) {
  return nowMs >= issuedAtMs + ttlMs;
}

assert.equal(isTokenExpired(1000, 5000, 5999), false);
assert.equal(isTokenExpired(1000, 5000, 6000), true); // exact boundary!
console.log('Deterministic boundary checks passed in <1ms');`,
        explanation: ['Passing nowMs explicitly removes real setTimeout() sleeps and clock flakiness.', 'Checks exact off-by-one boundary (5999 vs 6000).'],
        expectedOutput: `Deterministic boundary checks passed in <1ms`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Reliable fast tests enable fearless daily releases and safe refactors.',
      realSystems: [
        { system: 'Design for Scale Vitest Suite', howUsed: 'Combines pure domain tests (engine/lab math), schema validators (QBank/lessons), and React Testing Library integration tests.' },
        { system: 'Testcontainers in CI', howUsed: 'Spins ephemeral real Postgres/Redis containers per integration test run catching real SQL bugs.' },
      ],
    },
    tradeoffs: {
      benefits: ['High confidence to refactor, catch regressions pre-merge, executable living documentation.'],
      costsAndLimits: ['100% line coverage alone does NOT guarantee meaningful assertions; flaky tests erode team trust rapidly.'],
      whenToUse: ['Unit for complex logic; integration for DB/API; lean E2E for critical flows.'],
      whenNotToUse: ['Do not chase 100% coverage testing trivial getters or writing brittle snapshot tests nobody reads.'],
      alternatives: [
        { option: 'Fake clock / dependency', strengths: 'Fast, deterministic', weaknesses: 'Small constructor param', bestFor: 'Timeouts, TTLs, retries' },
        { option: 'Real sleep / live API', strengths: 'Mirrors prod wire', weaknesses: 'Slow & flaky in CI', bestFor: 'Nightly smoke checks only' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using real `setTimeout(2000)` inside unit tests.', whyItHappens: 'Testing TTL/debounce against wall clock.', howToAvoid: 'Inject fake clock or use Vitest fake timers.' },
      { mistake: 'Measuring test quality purely by % line coverage.', whyItHappens: 'Running lines with weak assertions inflates coverage while catching zero bugs.', howToAvoid: 'Check boundary values, error branches, and failure assertions.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why can mocking the database inside repository tests hide critical bugs?', options: ['Mocks run slow', 'Mocks never execute real SQL syntax, constraints, or isolation rules', 'SQL ignores mocks', 'CI bans mocks'], correctIndex: 1, explanation: 'Typos, missing constraints, and wrong JOINs pass silently unless real SQL runs in an integration test.' },
      { id: 'q2', question: 'Which technique removes flakiness from token-expiry unit tests?', options: ['Adding sleep(5000)', 'Injecting an explicit clock/nowMs parameter', 'Running test 10 times', 'Disabling assertions'], correctIndex: 1, explanation: 'Deterministic time inputs run instantly and test exact boundary conditions reliably.' },
    ],
    exercises: [
      {
        id: 'ex-les053-1', title: 'Allocate tests across pyramid tiers',
        prompt: 'Assign Unit, Integration, or E2E for: (1) discount rounding math, (2) SQL UNIQUE constraint blocking duplicate signup, (3) user clicking Login -> Create Note -> Reload page.',
        requirements: ['Justify speed vs confidence for each.'],
        hints: ['Pure math -> Unit; DB constraint -> Integration; full UI flow -> E2E.'],
        evaluationCriteria: ['Accurate tier placement for all 3.'],
        solution: '1) Discount rounding: Unit.\n2) UNIQUE constraint check: Integration (real DB).\n3) Full login/reload browser flow: E2E (Playwright).',
      },
    ],
    interviewConnection: {
      summary: 'Regularly probed in backend and senior engineering loops around quality discipline.',
      qbankSubjects: ['software-design-patterns', 'cloud-devops'],
      commonPrompts: ['Explain the testing pyramid.', 'How do you fix flaky CI tests?'],
      followUps: ['What does 90% code coverage miss?'],
    },
    furtherLearning: [{ title: 'CI/CD Basics, Semantic Versioning, Tech Debt and Maintenance', reason: 'Complete CRS-12 by automating checks into safe releases.', lessonId: 'LES-054' }],
    references: [
      { title: 'Martin Fowler: Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html', kind: 'guide', note: 'Clear breakdown of unit, integration, contract, and E2E tiers.' },
      { title: 'Vitest Official Documentation', url: 'https://vitest.dev/guide/', kind: 'doc', note: 'Test runner used directly inside Design for Scale.' },
    ],
  },
  {
    id: 'LES-054', domainId: 'DOM-08', courseId: 'CRS-12', moduleId: 'MOD-12-02',
    lessonType: 'conceptual', difficulty: 'Intermediate', estimatedMinutes: 50, status: 'published',
    contentVersion: '1.1.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-052', 'LES-053'], relatedLessonIds: ['LES-108', 'LES-109'],
    prevLessonId: 'LES-053', nextLessonId: 'LES-055',
    tags: ['ci-cd', 'semver', 'technical-debt', 'releases', 'maintenance'],
    title: 'CI/CD Basics, Semantic Versioning, Tech Debt and Maintenance',
    summary: 'Automate lint/type/test/build gates on every PR, communicate API changes clearly via SemVer, and prioritize technical debt by actual delivery drag.',
    outcomePreview: 'You will distinguish CI vs CD, classify breaking vs additive changes under SemVer, and explain tech debt in concrete risk terms.',
    whyItMatters: 'Manual zip-file deploys break on Fridays. Automated gates catch typos and broken builds before users ever see them, while disciplined versioning stops silently breaking downstream clients.',
    learningObjectives: [
      'Order fast-to-slow gates cleanly inside a CI pipeline (lint/type -> unit -> build -> deploy).',
      'Assign MAJOR.MINOR.PATCH bumps accurately under Semantic Versioning (SemVer).',
      'Distinguish deliberate reversible tech debt from accidental messy code.',
    ],
    prerequisiteReview: [{ concept: 'Git & Testing', recap: 'Automated PR checks enforce main branch health continuously.', lessonId: 'LES-052' }],
    coreExplanation: {
      intuition: 'Continuous Integration is an automatic safety inspector on a car assembly line: if a bolt is missing, the line stops right away while the defect is cheap and obvious to fix.',
      definition: 'CI merges small changes frequently against automated build/test checks. Continuous Delivery keeps main always deployable; Continuous Deployment ships passing commits automatically to production. SemVer encodes API compatibility as MAJOR.MINOR.PATCH.',
      keyTerms: [
        { term: 'CI / CD', meaning: 'CI verifies builds/tests per PR; CD ships verified artifacts reliably with minimal manual friction.' },
        { term: 'SemVer', meaning: 'MAJOR (breaking change), MINOR (backward-compatible feature), PATCH (compatible bug fix).' },
        { term: 'Technical Debt', meaning: 'Extra future delivery cost created by shortcuts or outdated design decisions.' },
      ],
      mechanics: [
        'Run cheapest checks first (lint + typecheck < 10 s) to fail fast before expensive E2E or Docker builds.',
        'Build artifact once and promote that exact artifact through staging -> prod (never rebuild per env!).',
        'Removing or renaming a public API field or changing return type = MAJOR breaking bump (or add new field + deprecate old first!).',
        'Commit the lockfile and install from it in CI so the tested graph is the released graph. Review dependency upgrades, licenses, and advisories. Keep pipeline secrets out of logs. After deploy, verify health and a critical path, and keep a rollback to the previous artifact. A green build is not a verified release.',
      ],
      internalSteps: [
        'PR opened -> CI runs typecheck, lint, validators, unit/integration tests, build.',
        'Merge to main -> artifact built and tagged with immutable commit SHA + SemVer.',
        'Promote to staging -> smoke tests -> roll out to prod with rollback path.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les054-ci', kind: 'flowchart', title: 'Fail-fast CI/CD pipeline',
        caption: 'Fast checks fail in seconds before slower integration and deployment stages consume compute.',
        explanation: 'Keep the build artifact identical from staging through production to eliminate "worked in staging" drift.',
        items: [
          { label: 'PR / Commit', detail: 'Small focused diff', tone: 'default' },
          { label: 'Lint + Typecheck', detail: 'Seconds (fail fast)', tone: 'accent' },
          { label: 'Tests + Validators', detail: 'Unit / integration', tone: 'ok' },
          { label: 'Build Once', detail: 'Immutable artifact', tone: 'warn' },
          { label: 'Stage -> Prod', detail: 'Rollback ready', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Classifying 3 API changes under SemVer (starting v2.4.1)',
        scenario: 'Evaluating release version bumps honestly.',
        steps: [
          'Fix off-by-one rounding bug without changing API shape -> PATCH -> v2.4.2.',
          'Add optional `currency` query parameter defaulting to USD -> MINOR -> v2.5.0.',
          'Rename response field `userId` to `accountId` removing `userId` -> MAJOR (breaking!) -> v3.0.0.',
        ],
        conclusion: 'Adding optional fields stays safe; removing or changing existing meaning breaks callers.',
      },
    ],
    codeExamples: [
      {
        title: 'Computing next SemVer tag deterministically',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function bumpSemver(version, kind) {
  const [maj, min, pat] = version.split('.').map(Number);
  if (kind === 'major') return \`\${maj + 1}.0.0\`;
  if (kind === 'minor') return \`\${maj}.\${min + 1}.0\`;
  return \`\${maj}.\${min}.\${pat + 1}\`;
}
console.log('patch:', bumpSemver('2.4.1', 'patch'));
console.log('minor:', bumpSemver('2.4.1', 'minor'));
console.log('major:', bumpSemver('2.4.1', 'major'));`,
        explanation: ['Bumping MAJOR resets MINOR and PATCH to 0; bumping MINOR resets PATCH to 0.'],
        expectedOutput: `patch: 2.4.2
minor: 2.5.0
major: 3.0.0`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Automated release hygiene turns fragile hero-deploys into boring daily shipping.',
      realSystems: [
        { system: 'GitHub Actions / GitLab CI', howUsed: 'Gate merges on typecheck, lint, test, security scan, and build exit codes.' },
        { system: 'npm / Cargo / Go Modules', howUsed: 'Rely on SemVer compatibility promises so dependency upgrades remain predictable.' },
      ],
    },
    tradeoffs: {
      benefits: ['Catches regressions early, makes releases repeatable, keeps changelogs honest.'],
      costsAndLimits: ['Slow 30-minute CI queues bottleneck teams (optimize with caching and parallel shards).'],
      whenToUse: ['Every collaborative repository shipping to users.'],
      whenNotToUse: ['Do not ship unreviewed direct edits to production servers over SSH.'],
      alternatives: [
        { option: 'Continuous Deployment', strengths: 'Fastest feedback, tiny diffs', weaknesses: 'Needs strong automated checks & rollback', bestFor: 'Modern web SaaS' },
        { option: 'Scheduled Releases', strengths: 'Predictable QA windows', weaknesses: 'Larger riskier batches', bestFor: 'Mobile app stores / regulated systems' },
      ],
    },
    commonMistakes: [
      { mistake: 'Shipping breaking behavior inside a PATCH release.', whyItHappens: 'Forgetting downstream callers depend on old field names or error formats.', howToAvoid: 'Follow SemVer strictly and prefer additive deprecations.' },
      { mistake: 'Rebuilding separate Docker images for staging and production.', whyItHappens: 'Unpinned dependency updates sneak between builds.', howToAvoid: 'Build one immutable artifact tagged by commit SHA and promote it across envs.' },
    ],
    quiz: [
      { id: 'q1', question: 'Renaming a required JSON response field from `user_id` to `account_id` requires which SemVer bump?', options: ['PATCH', 'MINOR', 'MAJOR (breaking change)', 'No bump'], correctIndex: 2, explanation: 'Existing clients reading `user_id` break immediately, making it a MAJOR change.' },
      { id: 'q2', question: 'Why should CI run lint and typecheck before long E2E browser tests?', options: ['E2E compiles types', 'Fail fast in seconds to save developer wait time and CI compute', 'Lint needs browsers', 'No reason'], correctIndex: 1, explanation: 'Fast checks catch trivial defects immediately without wasting minutes running full suites.' },
    ],
    exercises: [
      {
        id: 'ex-les054-1', title: 'Avoid a breaking API release',
        prompt: 'You want to rename `name` to `fullName` on a public API without breaking older mobile apps. Outline a safe 3-step additive deprecation plan.',
        requirements: ['Keep old clients working throughout transition.', 'Include removal condition.'],
        hints: ['Return both fields temporarily + log deprecated usage.'],
        evaluationCriteria: ['Safe dual-field period before removal.'],
        solution: '1) Add `fullName` alongside `name` (MINOR bump).\n2) Update clients and monitor usage metrics of `name`.\n3) Once traffic hits ~0% (or sunset window closes), remove `name` in a MAJOR bump.',
      },
    ],
    interviewConnection: {
      summary: 'Connects engineering maturity to safe releases and managing technical debt.',
      qbankSubjects: ['cloud-devops', 'behavioral-leadership'],
      commonPrompts: ['Difference between Continuous Delivery and Continuous Deployment?', 'How do you prioritize tech debt vs product features?'],
      followUps: ['Why should you promote one immutable artifact rather than rebuilding per environment?'],
    },
    furtherLearning: [{ title: 'Relational Model, Keys, Foreign Keys and Integrity Constraints', reason: 'Begin CRS-13 Relational Modeling and SQL Mastery!', lessonId: 'LES-055' }],
    references: [
      { title: 'Semantic Versioning 2.0.0', url: 'https://semver.org/', kind: 'standard', note: 'Official specification for MAJOR.MINOR.PATCH rules.' },
      { title: 'Continuous Delivery Principles', url: 'https://martinfowler.com/bliki/ContinuousDelivery.html', kind: 'guide', note: 'Clear distinction between delivery and deployment.' },
    ],
  },
];
