import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const ENG_LEADERSHIP_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-158',
    domainId: 'DOM-24',
    courseId: 'CRS-39',
    moduleId: 'MOD-39-01',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-051', 'LES-098', 'LES-131'],
    relatedLessonIds: ['LES-159', 'LES-160', 'LES-112'],
    prevLessonId: 'LES-132',
    nextLessonId: 'LES-159',
    tags: ['documentation', 'rfc', 'design-doc', 'adr', 'postmortem', 'readme', 'api-docs', 'communication'],
    title: 'Writing Technical Design Documents, RFCs and Architecture Decision Records',
    summary: 'Write concise, decision-focused engineering documents: READMEs, OpenAPI contracts, PR descriptions, Design Docs/RFCs, immutable ADRs, and blameless incident postmortems.',
    outcomePreview: 'You will structure a crisp 2-page Design Doc with explicit non-goals, rejected alternatives, and stakeholder-ready trade-offs.',
    whyItMatters: 'Code explains WHAT the computer runs today; documentation explains WHY the team chose that constraint over three alternatives six months ago so future engineers do not accidentally undo critical invariants.',
    learningObjectives: [
      'Separate living documentation (README, OpenAPI) from immutable point-in-time records (ADRs, RFCs, postmortems).',
      'Write a focused Design Doc covering Context, Goals, Explicit Non-Goals, Proposal, Rejected Alternatives, Risks, and Rollout/Rollback.',
      'Tailor the exact same technical trade-off cleanly for peer engineers versus non-technical product stakeholders.',
    ],
    prerequisiteReview: [
      { concept: 'FRs vs NFRs', recap: 'Design docs anchor every trade-off on concrete requirements and explicit non-goals.', lessonId: 'LES-051' },
    ],
    coreExplanation: {
      intuition: 'Good technical docs act like a trail map left by the previous expedition. Nobody wants a 30-page novel; they want to know which bridge holds weight, which cliff you avoided, and what changes if traffic triples.',
      definition: 'Engineering documentation divides into operational guides (README, runbooks, API specs), collaborative proposals (Design Docs / RFCs reviewed before building), durable decision logs (ADRs recording status, context, decision, alternatives, consequences), and learning artifacts (blameless incident postmortems).',
      keyTerms: [
        { term: 'Explicit Non-Goals', meaning: 'Scope boundaries stated upfront so reviewers do not derail a focused change into a 6-month redesign.' },
        { term: 'ADR (Architecture Decision Record)', meaning: 'Short 1-page immutable Markdown file inside docs/adr/ explaining one significant decision and its consequences.' },
        { term: 'Blameless Postmortem', meaning: 'Incident review focused strictly on missing guardrails and system fixes rather than blaming human mistakes.' },
      ],
      mechanics: [
        'Every great Design Doc dedicates serious space to "Alternatives Considered & Why Rejected": readers trust decisions when trade-offs are transparent rather than salesy.',
        'README checklist: what it does (2 lines), quickstart copy-paste commands, required env vars, how to run tests, troubleshooting.',
        'PR descriptions: state WHY (linked issue), WHAT changed, HOW tested (commands/screenshots), and RISK/rollback note.',
      ],
      internalSteps: [
        'State the concrete problem and measurable success metric in 3 sentences.',
        'List explicit goals and non-goals before proposing any diagram.',
        'Compare at least 2 realistic alternatives (including "do nothing / keep simple").',
        'Include rollout plan, observability signals, and rollback trigger.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les158-docs',
        kind: 'comparison',
        title: 'Matching engineering document type to its job',
        caption: 'Avoid dumping every type of writing into one stale wiki page.',
        explanation: 'Keep docs right next to the code in Git so PRs update them atomically.',
        table: {
          headers: ['Document', 'When Written', 'Mutable?', 'Primary Question Answered'],
          rows: [
            ['README', 'Day 1 + updates', 'Yes (living)', 'How do I run and test this repo in 5 min?'],
            ['Design Doc / RFC', 'Before big build', 'Frozen after decision', 'Should we build A or B given constraints?'],
            ['ADR', 'When choice settles', 'Immutable (supersede)', 'Why did we pick X and accept downside Y?'],
            ['Postmortem', 'After Sev-1/2 incident', 'Frozen after review', 'What guardrail failed and how do we prevent repeat?'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Translating one database decision for two audiences',
        scenario: 'Team keeps PostgreSQL + JSONB instead of adding MongoDB for a new metadata feature.',
        steps: [
          'For engineers: "One ACID txn covers order row + metadata, avoiding dual-write drift; GIN index covers tag filtering up to ~10M rows."',
          'For product/exec stakeholders: "Saves 4 weeks of extra infra setup and eliminates sync bugs between customer billing and profile records while keeping current cloud spend flat."',
        ],
        conclusion: 'Same technical truth, framed around the risks each audience owns.',
      },
    ],
    codeExamples: [
      {
        title: 'Validating required ADR Markdown sections automatically in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const REQUIRED = ['## Status', '## Context', '## Decision', '## Alternatives', '## Consequences'];

function lintAdr(markdown) {
  const missing = REQUIRED.filter((h) => !markdown.includes(h));
  return { valid: missing.length === 0, missing };
}

const goodAdr = \`# ADR-016: Keep Modular Monolith
## Status
Accepted
## Context
Team has 8 engineers shipping daily.
## Decision
Keep single deployable with CI import checks.
## Alternatives
Microservices (rejected: too much ops tax).
## Consequences
Fast refactors; must enforce module boundaries.\`;

const badAdr = \`# ADR-017: Use Redis\nBecause Redis is fast.\`;

console.log('good:', JSON.stringify(lintAdr(goodAdr)));
console.log('bad:', JSON.stringify(lintAdr(badAdr)));`,
        explanation: [
          'Lightweight CI checks guarantee every ADR captures alternatives and consequences, not just a one-line opinion.',
          'Immutable ADRs let new hires read the exact reasoning months later.',
        ],
        expectedOutput: `good: {"valid":true,"missing":[]}
bad: {"valid":false,"missing":["## Status","## Context","## Decision","## Alternatives","## Consequences"]}`,
        executionVerified: true,
        complexity: { time: 'O(n) scan', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Strong written communication multiplies team alignment across time zones and seniority levels.',
      realSystems: [
        { system: 'Git-Versioned docs/adr/ Logs', howUsed: 'Reviewers approve architecture decisions inside normal PR reviews right beside code.' },
        { system: 'OpenAPI / AsyncAPI Specs', howUsed: 'Single contract powers client generation, contract tests, and docs with zero drift.' },
      ],
    },
    tradeoffs: {
      benefits: ['Catches design flaws cheaply before coding starts.', 'Shortens onboarding and eliminates repeated "why did we do this?" debates.'],
      costsAndLimits: ['Long waterfall RFCs for trivial changes stall delivery.'],
      whenToUse: ['Any decision expensive to reverse (DB choice, auth flow, public API contract, module boundary).'],
      whenNotToUse: ['Skip formal RFCs for tiny reversible internal helpers.'],
      alternatives: [
        { option: 'Rich PR description', strengths: 'Fast and local to the diff', weaknesses: 'Harder to discover months later', bestFor: 'Small reversible changes' },
      ],
    },
    commonMistakes: [
      { mistake: 'Omitting "Alternatives Considered" and "Consequences".', whyItHappens: 'Writing to persuade instead of deciding honestly.', howToAvoid: 'State at least one real downside of your chosen option.' },
      { mistake: 'Writing postmortems that conclude "engineer should be more careful".', whyItHappens: 'Focusing on individuals instead of systems.', howToAvoid: 'Ask which automated test, canary check, or guardrail would catch the mistake next time.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why should an older ADR be marked "Superseded by ADR-022" instead of silently overwritten?',
        options: ['Git forbids editing Markdown', 'Preserves decision history so engineers understand why the old system looks the way it does', 'Reduces build time', 'Makes the ADR repository smaller'],
        correctIndex: 1,
        explanation: 'Immutable ADRs record historical context and prevent repeating already-tested dead ends.',
      },
      {
        id: 'q2',
        question: 'What is the purpose of an "Explicit Non-Goals" section in a Design Doc?',
        options: ['To hide hard bugs', 'To keep scope focused and prevent unrelated tangents during review', 'To skip testing', 'To replace requirements'],
        correctIndex: 1,
        explanation: 'Agreeing on what is out of scope avoids late-stage scope creep and long unfocused reviews.',
      },
    ],
    exercises: [
      {
        id: 'ex-les158-1',
        title: 'Write a 1-page ADR for choosing SQLite/Postgres JSON backup or URL routing',
        prompt: 'Draft an ADR containing Status, Context, Decision, 2 Alternatives Considered, and Consequences for adding declarative URL routing to a local SPA.',
        requirements: ['Include honest downsides of your chosen option.'],
        hints: ['Compare react-router/TanStack Router vs hash URLs vs keeping useState.'],
        evaluationCriteria: ['All 5 ADR sections filled concretely with zero hype.'],
        solution: 'Status: Proposed. Context: useState view switch breaks Back/Forward and deep links. Decision: Declarative browser URL routing + vercel.json SPA rewrites. Alternatives: Hash URLs (worse SEO/shareability); keep useState (broken UX). Consequences: Requires server rewrite config and route-level 404 fallback.',
      },
    ],
    interviewConnection: {
      summary: 'Directly assessed in Senior/Staff system design reviews and behavioral leadership rounds.',
      qbankSubjects: ['behavioral-leadership', 'high-level-design'],
      commonPrompts: [
        'Walk through a technical design doc or ADR where you rejected the trendy option.',
        'How do you run a blameless postmortem after a serious production outage?',
      ],
      followUps: ['How do you explain technical debt trade-offs to a non-technical PM?', 'How do you keep README docs from rotting?'],
    },
    furtherLearning: [
      { title: 'Code Review Leadership, Mentorship, Estimation and Managing Technical Debt', reason: 'Apply clear communication directly to daily team execution.', lessonId: 'LES-159' },
    ],
    references: [
      { title: 'Architecture Decision Records (adr.github.io)', url: 'https://adr.github.io/', kind: 'guide', note: 'Lightweight templates and lifecycle conventions for ADRs.' },
      { title: 'Google SRE Book: Postmortem Culture', url: 'https://sre.google/sre-book/postmortem-culture/', kind: 'book', note: 'Canonical guide to blameless incident reviews and action tracking.' },
    ],
  },
  {
    id: 'LES-159',
    domainId: 'DOM-24',
    courseId: 'CRS-39',
    moduleId: 'MOD-39-01',
    lessonType: 'conceptual',
    difficulty: 'Advanced',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-047', 'LES-052', 'LES-158'],
    relatedLessonIds: ['LES-160', 'LES-054'],
    prevLessonId: 'LES-158',
    nextLessonId: 'LES-160',
    tags: ['code-review', 'mentorship', 'estimation', 'tech-debt', 'leadership'],
    title: 'Code Review Leadership, Mentorship, Estimation and Managing Technical Debt',
    summary: 'Lead high-signal code reviews that improve code and engineers alike, communicate honest estimate ranges, mentor effectively, and pay down technical debt strategically without halting product delivery.',
    outcomePreview: 'You will distinguish blocking correctness defects from stylistic nitpicks and prioritize tech debt by real change-frequency x risk cost.',
    whyItMatters: 'Senior engineers multiply team output far more through fast constructive reviews, realistic estimates, and targeted debt paydown than by typing faster alone.',
    learningObjectives: [
      'Run structured code reviews checking correctness, invariants, failure modes, security, and tests before style.',
      'Estimate engineering work using ranges and explicit uncertainty assumptions rather than fake single-date promises.',
      'Prioritize technical debt using impact x change-frequency (hotspot analysis) rather than aesthetic perfectionism.',
    ],
    prerequisiteReview: [
      { concept: 'Safe Refactoring', recap: 'Incremental tested steps beat giant risky rewrites.', lessonId: 'LES-047' },
    ],
    coreExplanation: {
      intuition: 'A great code review feels like a safety net held by a teammate, not an exam graded with a red pen.',
      definition: 'Code review leadership separates blocking issues (bugs, security flaws, broken contracts, missing tests) from non-blocking suggestions ("nit:"). Estimation communicates confidence intervals and hidden unknowns. Tech debt management invests refactoring strictly where brittle code slows active product work.',
      keyTerms: [
        { term: 'Blocking vs Nitpick', meaning: 'Label feedback explicitly (blocking / question / nit) so authors know what truly must change before merge.' },
        { term: 'Tech Debt Hotspot', meaning: 'Files that change frequently AND have high bug/complexity rates. Fix hotspots first; leave cold stable ugly files alone.' },
        { term: 'Range Estimation', meaning: 'Express estimates as honest ranges (3 to 5 days, assuming Stripe sandbox access works) instead of brittle guesses.' },
      ],
      mechanics: [
        'Automate formatting, lint, and import rules in CI so human reviewers focus 100% on logic, edge cases, security, and clarity.',
        'Ask coaching questions ("What happens if this webhook fires twice?") instead of dictating style when mentoring junior engineers.',
        'Track debt trade-offs explicitly: deliberate short-term debt with a cleanup ticket and measurable trigger is engineering; accidental messy code nobody owns is neglect.',
      ],
      internalSteps: [
        'Check PR context (goal + test evidence) first.',
        'Review data integrity, auth/security, error paths, and edge cases.',
        'Label comments clearly: blocking vs suggestion vs nit vs praise.',
        'Approve quickly once blocking issues clear; keep PR feedback under 24 hours.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les159-debt',
        kind: 'comparison',
        title: 'Technical Debt Prioritization Matrix',
        caption: 'Focus refactoring effort strictly where churn and risk overlap.',
        explanation: 'Never spend weeks polishing a stable script nobody modifies.',
        table: {
          headers: ['Churn Frequency', 'Bug / Risk Impact', 'Action'],
          rows: [
            ['High (weekly edits)', 'High (outages/regressions)', 'Refactor now behind characterization tests'],
            ['High (weekly edits)', 'Low (minor inconvenience)', 'Incremental cleanup inside normal PRs'],
            ['Low (yearly edits)', 'High (payment/auth core)', 'Add tests + alerts before touching'],
            ['Low (yearly edits)', 'Low (old internal script)', 'Leave alone (zero ROI)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Rewriting harsh PR feedback into high-signal coaching',
        scenario: 'Author forgot idempotency handling on a payment webhook endpoint.',
        steps: [
          'Weak comment: "This code is broken and messy. Rewrite it."',
          'High-signal comment: "blocking: PSPs retry webhooks on timeout. If this fires twice, balance credits twice. Suggest storing event.id in a UNIQUE table inside the same txn. Happy to pair if helpful."',
        ],
        conclusion: 'Concrete risk + concrete fix + respectful tone fixes the bug AND teaches the invariant permanently.',
      },
    ],
    codeExamples: [
      {
        title: 'Hotspot scoring helper ranking files by churn x defect rate',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const files = [
  { path: 'legacy-csv.js', commitsPerQuarter: 1, bugs: 0 },
  { path: 'checkout.js', commitsPerQuarter: 28, bugs: 6 },
  { path: 'billing-tax.js', commitsPerQuarter: 14, bugs: 4 },
];

const ranked = files
  .map((f) => ({ path: f.path, score: f.commitsPerQuarter * (f.bugs + 1) }))
  .sort((a, b) => b.score - a.score);

for (const r of ranked) {
  console.log(\`\${r.path}: score=\${r.score}\`);
}`,
        explanation: [
          'Multiplying commit churn by observed defects highlights where refactoring actually reduces future bugs.',
          'Old zero-churn files drop cleanly to the bottom.',
        ],
        expectedOutput: `checkout.js: score=196
billing-tax.js: score=70
legacy-csv.js: score=1`,
        executionVerified: true,
        complexity: { time: 'O(n log n)', space: 'O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'Balances speed, reliability, and psychological safety across engineering teams.',
      realSystems: [
        { system: 'Google Engineering Practices (CL Reviews)', howUsed: 'Emphasizes fast turnaround, constructive tone, and automated formatting checks.' },
        { system: 'Git Churn Analysis', howUsed: 'Teams inspect top-churn bug-prone files quarterly to target high-ROI debt refactors.' },
      ],
    },
    tradeoffs: {
      benefits: ['Faster safer merges and stronger junior engineer growth.', 'Tech debt investments earn visible velocity returns.'],
      costsAndLimits: ['Blocking PRs over personal formatting preferences stalls delivery and erodes morale.'],
      whenToUse: ['Every pull request, sprint planning, and quarterly roadmap negotiation.'],
      whenNotToUse: ['Do not turn urgent incident rollback PRs into style debates.'],
      alternatives: [
        { option: 'Pair programming on risky modules', strengths: 'Instant real-time feedback', weaknesses: 'Two engineers scheduled simultaneously', bestFor: 'High-risk auth/billing/migration changes' },
      ],
    },
    commonMistakes: [
      { mistake: 'Giving single-day point estimates with zero risk buffer or assumptions.', whyItHappens: 'Wanting to sound confident.', howToAvoid: 'Share a range + top unknown + milestone checkpoint.' },
      { mistake: 'Rewriting low-churn ugly code simply because it looks outdated.', whyItHappens: 'Perfectionism without ROI check.', howToAvoid: 'Use churn x defect hotspot prioritization.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which file should receive refactoring budget FIRST?',
        options: ['A 200-line helper untouched for 3 years with 0 bugs', 'A checkout module edited 28 times per quarter with 6 regressions', 'Whichever uses older variable names', 'The newest prototype'],
        correctIndex: 1,
        explanation: 'High churn multiplied by defect rate yields the highest return on refactoring investment.',
      },
      {
        id: 'q2',
        question: 'What belongs in automated CI rather than human PR comments?',
        options: ['Business invariant review', 'Security flaw checks', 'Code formatting, indentation, and import ordering', 'Failure rollback review'],
        correctIndex: 2,
        explanation: 'Linters and formatters remove noise so human reviewers focus on correctness and architecture.',
      },
    ],
    exercises: [
      {
        id: 'ex-les159-1',
        title: 'Tag 4 review comments accurately',
        prompt: 'Classify each PR comment as blocking, suggestion, or nit: (a) missing auth check on DELETE route, (b) prefer const over let, (c) missing retry timeout on external HTTP call, (d) typo in private comment.',
        requirements: ['Label each clearly and justify in 1 line.'],
        hints: ['Security and hang risks are always blocking.'],
        evaluationCriteria: ['Accurate risk classification across all 4 items.'],
        solution: '(a) blocking: authorization vulnerability. (b) nit: auto-fixable lint style. (c) blocking: unbounded socket hang can exhaust worker pool. (d) nit: minor cosmetic typo.',
      },
    ],
    interviewConnection: {
      summary: 'Frequently explored in senior behavioral and live PR-review interviews.',
      qbankSubjects: ['behavioral-leadership'],
      commonPrompts: [
        'Describe a time you convinced leadership to pay down technical debt with real evidence.',
        'How do you mentor a junior engineer through a tough code review without demoralizing them?',
      ],
      followUps: ['How do you handle a senior teammate who repeatedly blocks PRs on style?', 'How do you track whether an estimate is slipping early?'],
    },
    furtherLearning: [
      { title: 'Staff/Principal Strategy, Conflict Resolution and Behavioral Interview Prep', reason: 'Extend technical judgment to cross-team architectural leadership.', lessonId: 'LES-160' },
    ],
    references: [
      { title: 'Google Engineering Practices: How to do a code review', url: 'https://google.github.io/eng-practices/review/reviewer/', kind: 'guide', note: 'Practical standards for fast, respectful, high-signal reviews.' },
      { title: 'Conventional Comments Specification', url: 'https://conventionalcomments.org/', kind: 'standard', note: 'Clear prefix labels (blocking, suggestion, nitpick, praise).' },
    ],
  },
  {
    id: 'LES-160',
    domainId: 'DOM-24',
    courseId: 'CRS-39',
    moduleId: 'MOD-39-01',
    lessonType: 'conceptual',
    difficulty: 'Expert',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-158', 'LES-159', 'LES-132'],
    relatedLessonIds: ['LES-131', 'LES-158'],
    prevLessonId: 'LES-159',
    nextLessonId: null,
    tags: ['staff-engineering', 'architecture-strategy', 'conflict-resolution', 'star', 'behavioral'],
    title: 'Staff/Principal Strategy, Conflict Resolution and Behavioral Interview Prep',
    summary: 'Lead cross-team technical strategy, make disciplined build-vs-buy decisions, resolve architectural disagreements constructively using RFCs and data, and structure honest STAR behavioral stories.',
    outcomePreview: 'You will build a decision matrix separating one-way vs two-way doors and structure factual engineering stories without exaggeration.',
    whyItMatters: 'At Staff and Principal scope, hard problems rarely fail on algorithms alone; they fail on misaligned incentives, unpriced operational costs, or unresolved disagreements between teams.',
    learningObjectives: [
      'Distinguish reversible two-way door decisions (decide fast, measure) from costly one-way door decisions (RFC, prototype, align).',
      'Resolve engineering conflicts using shared constraints, time-boxed spikes, and written trade-offs rather than seniority rank.',
      'Structure honest behavioral answers with STAR (Situation, Task, Action, Result) grounded in real personal decisions and lessons learned.',
    ],
    prerequisiteReview: [
      { concept: 'ADRs & Tech Strategy', recap: 'Written options and explicit downsides defuse heated verbal debates.', lessonId: 'LES-158' },
    ],
    coreExplanation: {
      intuition: 'Senior engineers build the right thing well. Staff engineers figure out which bet the whole organization can afford to maintain three years after launch, including the on-call burden.',
      definition: 'Technical leadership aligns architecture with business goals, staffing capacity, and long-term maintenance cost. Disagreement resolution replaces ego debates with shared evaluation criteria, reversible experiments, and clear decision owners (DACI/DRI).',
      keyTerms: [
        { term: 'One-Way vs Two-Way Door', meaning: 'Two-way doors are cheaply reversible (internal helper refactor); one-way doors carry high migration cost (public API shape, primary DB engine).' },
        { term: 'Build vs Buy', meaning: 'Build core differentiators; buy commodity infrastructure (auth, payments, email) unless scale, compliance, or cost truly forces custom engineering.' },
        { term: 'Total Cost of Ownership (TCO)', meaning: 'License/cloud bill + build engineering time + 24/7 on-call + security patching + hiring/training cost.' },
      ],
      mechanics: [
        'When two smart teams disagree: write both proposals side-by-side against 4 agreed criteria -> run a 3-day prototype/load spike to settle facts -> escalate to the single DRI if still deadlocked -> disagree-and-commit once decided.',
        'STAR behavioral preparation: keep 6 to 8 real, non-fabricated stories covering outage recovery, conflict resolution, failed project/mistake, mentoring, cross-team alignment, and scaling bottleneck. Own your exact role ("I did X") cleanly without stealing team credit.',
      ],
      internalSteps: [
        'Classify reversibility (one-way vs two-way door).',
        'Calculate 3-year TCO including on-call and hiring friction.',
        'Align stakeholders with explicit success/exit metrics.',
        'Record the settled decision in an ADR and review outcome 6 months later.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les160-tco',
        kind: 'comparison',
        title: 'Decision Velocity Matrix: Reversibility vs Blast Radius',
        caption: 'Spend heavy process strictly on costly irreversible choices.',
        explanation: 'Slowing down every small choice burns team energy unnecessarily.',
        table: {
          headers: ['Decision Type', 'Example', 'Process'],
          rows: [
            ['Two-Way / Small', 'Internal helper or UI spacing tweak', 'Ship directly in PR'],
            ['Two-Way / Wide', 'Feature flag rollout or cache TTL tuning', 'Canary + metric rollback'],
            ['One-Way / Focused', 'Internal module contract refactor', 'Short RFC + ADR'],
            ['One-Way / Wide', 'Primary DB change, public API v2, auth migration', 'Full RFC, spike benchmark, cross-team DRI signoff'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Resolving a database technology disagreement without rank-pulling',
        scenario: 'Team A advocates introducing Cassandra for event logs; Team B wants to keep partitioned PostgreSQL.',
        steps: [
          'Write down actual constraints: 1,200 writes/sec, 90-day retention, 1 on-call SRE rotation.',
          'Run a 2-day benchmark testing partitioned Postgres ingest + disk cleanup latency.',
          'Postgres handles 5x headroom with zero new ops tooling; record decision and revisit trigger (e.g., > 20k writes/sec) in an ADR.',
        ],
        conclusion: 'Shared numbers and a clear revisit trigger let both teams commit cleanly.',
      },
    ],
    codeExamples: [
      {
        title: 'Weighted Build-vs-Buy TCO Decision Calculator',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function threeYearTco({ buildHours, hourlyRate, monthlyOpsHrs, infraMonthly, vendorMonthly }) {
  const buildCost = buildHours * hourlyRate;
  const opsCost = monthlyOpsHrs * hourlyRate * 36;
  const infraCost = infraMonthly * 36;
  const vendorCost = vendorMonthly * 36;
  return {
    totalUsd: buildCost + opsCost + infraCost + vendorCost,
    breakdown: { buildCost, opsCost, infraCost, vendorCost },
  };
}

const buildOwn = threeYearTco({ buildHours: 800, hourlyRate: 100, monthlyOpsHrs: 20, infraMonthly: 500, vendorMonthly: 0 });
const buySaas = threeYearTco({ buildHours: 80, hourlyRate: 100, monthlyOpsHrs: 2, infraMonthly: 0, vendorMonthly: 2500 });

console.log('build 3yr TCO:', JSON.stringify(buildOwn));
console.log('buy 3yr TCO:', JSON.stringify(buySaas));`,
        explanation: [
          'Teams often compare $0 license cost vs SaaS fees while ignoring engineering hours and 36 months of maintenance.',
          'Including ongoing ops hours makes build-vs-buy trade-offs honest and transparent.',
        ],
        expectedOutput: `build 3yr TCO: {"totalUsd":170000,"breakdown":{"buildCost":80000,"opsCost":72000,"infraCost":18000,"vendorCost":0}}
buy 3yr TCO: {"totalUsd":105200,"breakdown":{"buildCost":8000,"opsCost":7200,"infraCost":0,"vendorCost":90000}}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Connects engineering rigor directly to business durability and healthy team culture.',
      realSystems: [
        { system: 'Staff Engineering Strategy Docs', howUsed: 'Aligns multi-quarter platform migrations around measurable reliability and cost outcomes.' },
        { system: 'Written Conflict RFCs', howUsed: 'Separates factual benchmarks from personal preferences and documents revisit triggers.' },
      ],
    },
    tradeoffs: {
      benefits: ['Prevents costly premature custom infrastructure.', 'Turns disagreements into fact-based experiments.'],
      costsAndLimits: ['Over-rotating on consensus without a single decision owner creates slow analysis paralysis.'],
      whenToUse: ['Multi-team architecture bets, vendor choices, and principal-level planning.'],
      whenNotToUse: ['Do not run a 3-week committee process for reversible two-way door changes.'],
      alternatives: [
        { option: 'Time-boxed Spike', strengths: 'Replaces speculation with live measurements', weaknesses: 'Costs 1 to 3 days upfront', bestFor: 'High-stakes uncertain choices' },
      ],
    },
    commonMistakes: [
      { mistake: 'Calling custom in-house tooling "free" because there is no vendor invoice.', whyItHappens: 'Ignoring engineer salary and ongoing 24/7 on-call cost.', howToAvoid: 'Always compute 3-year TCO including ops hours and opportunity cost.' },
      { mistake: 'Fabricating or inflating personal impact in STAR behavioral answers.', whyItHappens: 'Trying to sound heroic.', howToAvoid: 'Be specific about what you personally owned, what went wrong, and what you changed afterward.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which hidden cost do teams most often miss when choosing "Build" over "Buy" for generic infrastructure?',
        options: ['The first prototype can be finished faster than evaluating vendors', 'Ongoing engineering maintenance, security patching, and 3-year on-call burden', 'Buying always costs more in year one, so build is cheaper overall', 'A custom system removes the need for monitoring and incident response'],
        correctIndex: 1,
        explanation: 'Initial build cost is only part of TCO; ongoing maintenance often dwarfs it over 3 years.',
      },
      {
        id: 'q2',
        question: 'What is the most effective way to break a technical deadlock between two strong engineers?',
        options: ['Pick the louder speaker', 'Write both options against shared constraints and run a short measurable spike with one clear decision owner', 'Avoid shipping', 'Use both frameworks simultaneously'],
        correctIndex: 1,
        explanation: 'Shared criteria + small empirical experiments replace ego debates with clear evidence.',
      },
    ],
    exercises: [
      {
        id: 'ex-les160-1',
        title: 'Outline 2 honest STAR stories',
        prompt: 'Write concise Situation, Task, Action, Result, and Lesson bullets for (1) a bug/mistake you caused and fixed, and (2) an architectural disagreement resolved constructively.',
        requirements: ['Specify exact personal actions.', 'State measurable or concrete observable outcome without inventing fake numbers.'],
        hints: ['Focus on what you would change earlier next time.'],
        evaluationCriteria: ['Clear structure, ownership, concrete engineering lesson.'],
        solution: 'Example structure: Situation (real project context + risk), Task (your explicit ownership), Action (2-3 concrete steps you executed including communication/validation), Result (factual outcome + lesson applied to prevent repeat).',
      },
    ],
    interviewConnection: {
      summary: 'Directly targets Senior, Staff, and Principal behavioral and architecture leadership loops.',
      qbankSubjects: ['behavioral-leadership', 'high-level-design'],
      commonPrompts: [
        'Tell me about a time you disagreed with a technical direction and how you resolved it.',
        'Walk through a build-vs-buy decision where you chose boring technology over custom code.',
      ],
      followUps: ['What revisit trigger would make you flip that decision today?', 'How do you handle disagree-and-commit when your preference loses?'],
    },
    furtherLearning: [
      { title: 'High-Level System Design Methodology', reason: 'Apply architecture and leadership skills to published high-level design lessons. Canonical case-study lessons LES-133 through LES-157 remain unpublished.', lessonId: 'LES-096' },
    ],
    references: [
      { title: 'Dan McKinley: Choose Boring Technology', url: 'https://mcfunley.com/choose-boring-technology', kind: 'guide', note: 'Classic essay on innovation tokens and real operational cost.' },
      { title: 'StaffEng: Guides & Technical Strategy', url: 'https://staffeng.com/guides/', kind: 'guide', note: 'Real-world patterns for Staff/Principal alignment and technical leadership.' },
    ],
  },
];
