import type { BehavioralQuestion, CommExercise, PrepPlan, RolePrepPath, TechInterviewTrack } from './types';

export const TECH_INTERVIEW_TRACKS_9: TechInterviewTrack[] = [
  { id: 'ti-cs', title: 'Computer Science Fundamentals', focus: ['OS processes/threads', 'Virtual memory', 'TCP/UDP/HTTP/DNS', 'Indexes & SQL'], sampleQuestion: 'Why do processes stay heavier than threads?', answer: 'Processes own isolated virtual address spaces requiring full page-table/TLB switches, whereas threads share heap memory and switch lighter registers/stacks.', followUp: 'When is process isolation worth the extra memory?', pairedLesson: 'LES-053' },
  { id: 'ti-be', title: 'Backend Engineering', focus: ['REST & authN/authZ', 'Caching & queues', 'Idempotency', 'Concurrency & reliability'], sampleQuestion: 'Why keep slow third-party HTTP calls outside SQL transactions?', answer: 'Holding DB row locks across slow networks exhausts connection pools and triggers cascading outages; persist state first, commit, then invoke via outbox/queue.', followUp: 'How do you handle timeout ambiguity afterward?', pairedLesson: 'LES-060' },
  { id: 'ti-fe', title: 'Frontend Engineering', focus: ['Event loop & promises', 'React rendering', 'State & a11y', 'Web Vitals & XSS'], sampleQuestion: 'Why do microtasks starve rendering if chained infinitely?', answer: 'The event loop drains the entire microtask queue (Promise callbacks) before painting the next frame or handling macrotasks.', followUp: 'How do you fix a lagging 10k-row React list?', pairedLesson: 'LES-060' },
  { id: 'ti-fs', title: 'Full-Stack Engineering', focus: ['End-to-end APIs', 'Auth cookies/CSRF', 'Migrations & testing', 'Debugging'], sampleQuestion: 'Compare HttpOnly cookies vs localStorage for session tokens.', answer: 'HttpOnly Secure SameSite cookies cannot be read by XSS scripts (pair with CSRF protection); localStorage exposes tokens directly to any injected script.', followUp: 'How does CORS interact with cookie credentials?', pairedLesson: 'LES-116' },
  { id: 'ti-db', title: 'Database Engineering', focus: ['Normalization', 'Composite indexes', 'MVCC & isolation', 'Sharding & replication'], sampleQuestion: 'Why does MVCC still cause bloat in Postgres?', answer: 'Updates append new row versions while old tuples remain until autovacuum reclaims dead space safely after active snapshots close.', followUp: 'How does a long-running analytics transaction block vacuum?', pairedLesson: 'sql-indexing-mvcc' },
  { id: 'ti-cloud', title: 'Cloud & DevOps', focus: ['Linux & containers', 'K8s probes/RBAC', 'CI/CD & IaC', 'Monitoring & DR'], sampleQuestion: 'Why separate liveness from readiness probes?', answer: 'Readiness removes busy pods temporarily from traffic; liveness restarts hung processes. Pointing liveness at flaky DBs causes endless restart storms.', followUp: 'How do rolling updates handle SIGTERM cleanly?', pairedLesson: 'LES-106' },
  { id: 'ti-ds', title: 'Distributed Systems', focus: ['Partial failure', 'Quorums & consensus', 'Ordering & fencing', 'Sagas & recovery'], sampleQuestion: 'Why can retries alone never guarantee exactly-once payments?', answer: 'Timeouts cannot prove whether the remote host committed before crashing; pair client idempotency keys with atomic state transitions.', followUp: 'How does a fencing token stop a paused stale leader?', pairedLesson: 'LES-109' },
  { id: 'ti-ai', title: 'AI & ML Engineering', focus: ['Eval metrics', 'Embeddings & RAG', 'Serving latency', 'Prompt safety'], sampleQuestion: 'Why enforce RAG permissions at retrieval instead of the prompt?', answer: 'Once secret text enters context, prompt injections can exfiltrate it; pre-retrieval ACL filters keep forbidden chunks out of the prompt completely.', followUp: 'How do you handle document revocation lag?', pairedLesson: 'LES-128' },
  { id: 'ti-qa', title: 'Software Testing & QE', focus: ['Pyramid & doubles', 'Contract/API tests', 'Flaky RCA', 'A11y & perf'], sampleQuestion: 'Why can 95% line coverage still hide serious bugs?', answer: 'Coverage measures executed lines, not meaningful assertions, negative auth checks, concurrency races, or missing requirements.', followUp: 'How do mutation tests catch weak assertions?', pairedLesson: 'LES-053' },
];

export const ROLE_PREP_PATHS_20: RolePrepPath[] = [
  [1, 'Software Engineer', ['DSA', 'CS Core', 'Testing', 'Projects'], 'Arrays/Trees/Graphs/DP', 'Clean modular design', 'STAR teamwork'],
  [2, 'Backend Engineer', ['SQL', 'APIs', 'Caching', 'Queues'], 'Medium DSA + concurrency', 'REST, DB, async', 'Ownership'],
  [3, 'Frontend Engineer', ['JS/TS', 'React', 'DOM', 'A11y'], 'DOM/Array/Recursion', 'Component state & perf', 'UX empathy'],
  [4, 'Full-Stack Engineer', ['FE+BE', 'Auth', 'SQL', 'Deploy'], 'Balanced Medium', 'End-to-end flows', 'Adaptability'],
  [5, 'Mobile Engineer', ['Offline sync', 'Lifecycle', 'Perf'], 'DSA + state', 'Offline-first sync', 'Edge polish'],
  [6, 'Data Engineer', ['SQL', 'ETL/ELT', 'Spark', 'Lakehouse'], 'SQL + Python data', 'Pipelines & DQ', 'Data trust'],
  [7, 'Machine Learning Engineer', ['Stats', 'Training', 'Eval', 'Pipelines'], 'Python + math', 'Feature/serving design', 'Bias rigor'],
  [8, 'AI Engineer', ['LLMs', 'RAG', 'Agents', 'Evals'], 'Python + retrieval', 'ACL-safe RAG + cost', 'Safety judgment'],
  [9, 'DevOps Engineer', ['Linux', 'Docker', 'K8s', 'CI/CD'], 'Scripting + debug', 'Release & rollback', 'Calm incident response'],
  [10, 'Site Reliability Engineer', ['SLOs', 'Observability', 'Resilience'], 'Systems debugging', 'Fault containment', 'Blameless postmortems'],
  [11, 'Platform Engineer', ['IDP', 'IaC', 'Golden paths'], 'Tooling & APIs', 'Self-serve platforms', 'DX empathy'],
  [12, 'Cloud Engineer', ['Networking', 'IAM', 'FinOps'], 'Automation', 'Multi-AZ & cost', 'Trade-offs'],
  [13, 'Database Engineer', ['Internals', 'MVCC', 'Sharding'], 'SQL tuning', 'Replication & HA', 'Risk rigor'],
  [14, 'Security Engineer', ['Threat modeling', 'AuthZ', 'AppSec'], 'Code audit', 'Zero Trust boundaries', 'Clear risk framing'],
  [15, 'Search Engineer', ['IR', 'BM25', 'Vectors', 'Geo'], 'Strings/Tries/Heaps', 'Hybrid retrieval', 'Eval rigor'],
  [16, 'QA Automation Engineer', ['Playwright', 'APIs', 'Perf', 'CI'], 'Test design', 'Flake-free suites', 'Quality advocacy'],
  [17, 'Software Architect', ['DDD', 'ADRs', 'Governance'], 'Design critique', 'Enterprise trade-offs', 'Influence'],
  [18, 'Senior Software Engineer', ['HLD/LLD', 'Reliability', 'Delivery'], 'Clean Medium/Hard', 'Scalable end-to-end', 'Mentoring'],
  [19, 'Staff Engineer', ['Strategy', 'Multi-team RFCs', 'Debt'], 'Architecture review', 'Org + tech alignment', 'No-authority influence'],
  [20, 'Principal Engineer', ['Portfolio', 'M&A', 'Economics'], 'System critique', 'Global platform bets', 'Executive clarity'],
].map(([number, title, coreSkills, codingFocus, designFocus, behavioralFocus]) => ({
  number: number as number,
  title: title as string,
  coreSkills: coreSkills as string[],
  codingFocus: codingFocus as string,
  designFocus: designFocus as string,
  behavioralFocus: behavioralFocus as string,
}));

export const PREP_PLANS_4: PrepPlan[] = [
  { id: 'plan-30', days: 30, title: '30-Day Focused Sprint', audience: 'Tight timeline before upcoming interviews', scheduleSummary: 'Week 1: Core patterns (Arrays/Hash/Stack). Week 2: Trees/Graphs/BS. Week 3: System Design HLD + SQL. Week 4: Mock loops + Resume + Behavioral.', milestones: ['Solve 25 core problems', 'Complete 3 HLD walkthroughs', 'Write 5 real STAR stories', 'Run 2 timed mocks'] },
  { id: 'plan-60', days: 60, title: '60-Day Balanced Plan', audience: 'Students or engineers balancing work/classes', scheduleSummary: '1.5-2 hrs/day + 1 rest day/week. Rotate DSA, CS/Backend review, 1 project polish, and weekly mock checks.', milestones: ['Solve 45 problems across patterns', 'Polish 1 capstone README', 'Complete 4 HLD + 3 LLD drills', 'Run 4 timed mocks'] },
  { id: 'plan-90', days: 90, title: '90-Day Comprehensive Loop', audience: 'Complete end-to-end career readiness', scheduleSummary: 'Month 1: DSA + CS core. Month 2: LLD + HLD + Capstone build. Month 3: Company prep, mock loops, resume & applications.', milestones: ['Master all 18 patterns', 'Ship 1 verified Level 2 project', 'Build 8 STAR stories', 'Track targeted apps privately'] },
  { id: 'plan-180', days: 180, title: '180-Day Career Growth Track', audience: 'Long-term skill building or level-up transition', scheduleSummary: 'Quarter 1: Foundations, testing, DBs, and DSA. Quarter 2: Distributed systems, flagship capstone, portfolio, and mock loops.', milestones: ['Complete core CS & backend tracks', 'Ship Flagship Capstone', 'Earn peer/self rubric review', 'Maintain balanced review habit'] },
];

export const BEHAVIORAL_QUESTIONS_16: BehavioralQuestion[] = [
  { id: 'bq-01', category: 'Intro', question: 'Tell me about yourself.', structureHint: 'Present -> Recent built work -> Why this role (60-90 sec).', avoid: 'Reading your entire childhood or chronological resume verbatim.' },
  { id: 'bq-02', category: 'Technical', question: 'Tell me about a difficult technical problem you solved.', structureHint: 'STAR: constraints, options weighed, your exact action, verified outcome.', avoid: 'Saying "we" for everything without clarifying your personal contribution.' },
  { id: 'bq-03', category: 'Mistakes', question: 'Tell me about a mistake or failed project.', structureHint: 'Own it calmly, explain impact, fix shipped, and permanent guardrail added.', avoid: 'Blaming teammates or picking fake humblebrags.' },
  { id: 'bq-04', category: 'Conflict', question: 'Tell me about a disagreement with a teammate or lead.', structureHint: 'Explain both views fairly, how you tested/aligned on facts, and outcome.', avoid: 'Sounding defensive or insulting the other person.' },
  { id: 'bq-05', category: 'Feedback', question: 'Tell me about constructive feedback you received.', structureHint: 'Exact feedback, honest reaction, concrete habit changed.', avoid: 'Claiming nobody ever gave you critical feedback.' },
  { id: 'bq-06', category: 'Ownership', question: 'Tell me about a project you owned end to end.', structureHint: 'Scope, risk tracked, trade-offs made, verification & handoff.', avoid: 'Exaggerating solo ownership of a 5-person effort.' },
  { id: 'bq-07', category: 'Deadlines', question: 'Tell me about a tight deadline.', structureHint: 'How you negotiated safe scope cuts vs rushing correctness/security.', avoid: 'Celebrating skipping tests silently.' },
  { id: 'bq-08', category: 'Learning', question: 'Tell me about something unfamiliar you had to learn fast.', structureHint: 'How you broke it down, built a tiny proof, and applied it cleanly.', avoid: 'Listing 10 buzzwords with no proof of use.' },
  { id: 'bq-09', category: 'Ambiguity', question: 'Tell me about handling unclear requirements.', structureHint: 'Questions asked, written assumptions, early prototype check-in.', avoid: 'Coding blindly for 2 weeks before confirming scope.' },
  { id: 'bq-10', category: 'Teamwork', question: 'Tell me about helping a stuck teammate.', structureHint: 'Unblocking without taking over, teaching the mental model.', avoid: 'Bragging that you rewrote their PR overnight.' },
  { id: 'bq-11', category: 'Process', question: 'Tell me about improving a team process or tool.', structureHint: 'Pain evidence, minimal fix introduced, real adoption result.', avoid: 'Mandating heavy process with zero buy-in.' },
  { id: 'bq-12', category: 'No Experience', question: 'How do you handle "no prior internship yet"?', structureHint: 'Highlight real built projects, debugging moments, tests written, and team labs.', avoid: 'Apologizing repeatedly or inventing fake freelance work.' },
  { id: 'bq-13', category: 'Gap', question: 'How do you explain an employment or study gap honestly?', structureHint: 'One calm truthful sentence + what skills you kept current + forward focus.', avoid: 'Over-explaining or fabricating dates.' },
  { id: 'bq-14', category: 'Motivation', question: 'Why software engineering / why this role?', structureHint: 'Link concrete work you enjoy building to the team public domain.', avoid: 'Generic praise copied from a press release.' },
  { id: 'bq-15', category: 'Decision', question: 'Tell me about changing your mind on a technical choice.', structureHint: 'Original view, new evidence received, humility to pivot cleanly.', avoid: 'Framing changing your mind as weakness.' },
  { id: 'bq-16', category: 'Trade-off', question: 'When did you choose simplicity over a fancier architecture?', structureHint: 'Real constraints, lower ops cost, explicit revisit trigger.', avoid: 'Dismissing scale needs entirely without reasoning.' },
];

export const COMM_EXERCISES_8: CommExercise[] = [
  { id: 'ce-01', title: 'Requesting Requirement Clarification', scenario: 'A ticket says: "Add export feature."', prompt: 'Draft a 4-line message clarifying format, size limit, sync/async, and ACL rules.', strongOutline: 'State goal -> ask 3-4 crisp scoped questions -> propose sensible default.', avoid: 'Open-ended vague "please explain more".' },
  { id: 'ce-02', title: 'Reporting a Blocker Early', scenario: 'Third-party sandbox API returns 500 two days before demo.', prompt: 'Write a calm escalation updating impact, fallback option, and help needed.', strongOutline: 'Symptom -> impact -> workaround (local mock) -> decision requested.', avoid: 'Hiding blockers until the morning of the deadline.' },
  { id: 'ce-03', title: 'Writing a Clear PR Description', scenario: 'Fixing an inventory race condition.', prompt: 'Outline What, Why, How Tested, and Rollback Safety.', strongOutline: 'Root cause -> minimal fix -> exact test command output -> risk note.', avoid: 'Empty body saying just "fix bug".' },
  { id: 'ce-04', title: 'Constructive Code Review Comment', scenario: 'A PR lacks tenant_id in a SQL WHERE clause.', prompt: 'Write a respectful, direct blocking review comment.', strongOutline: 'Point out exact security risk -> show concrete fix -> offer test hint.', avoid: 'Sarcastic or vague personal remarks.' },
  { id: 'ce-05', title: 'Explaining a Bug to Non-Technical PM', scenario: 'Missing idempotency caused 2 duplicate charges.', prompt: 'Translate cause, customer impact, fix, and prevention in plain English.', strongOutline: 'Zero jargon -> exact impact -> fix timeline -> prevention guardrail.', avoid: 'Dumping raw stack traces into Slack.' },
  { id: 'ce-06', title: 'Communicating a Project Delay', scenario: 'Migration backfill runs 2x slower than estimated.', prompt: 'Share revised ETA, root reason, and scope options transparently.', strongOutline: 'New ETA -> measured reason -> safe option A/B -> next check-in.', avoid: 'Giving optimistic fake dates twice in a row.' },
  { id: 'ce-07', title: 'Short Incident Status Update', scenario: 'Checkout returns 503 during peak traffic.', prompt: 'Draft an external/stakeholder update with zero unverified guesses.', strongOutline: 'Affected flow -> current mitigation -> next update timestamp.', avoid: 'Blaming a vendor or speculating root cause mid-outage.' },
  { id: 'ce-08', title: '1-Page Design Decision Pitch', scenario: 'Proposing modular monolith over 6 microservices.', prompt: 'Frame context, options, recommendation, and revisit trigger.', strongOutline: 'Problem -> 3 options incl. baseline -> trade-off -> revisit metric.', avoid: 'Personal preference with zero cost/risk data.' },
];

export const DIAGNOSTIC_QUESTIONS_9 = [
  { id: 'Arrays', q: 'Can you explain when Prefix Sums beat nested loops and initialize `{0: 1}` properly?' },
  { id: 'Graphs', q: 'Do you know when Dijkstra fails (negative weights) and how Kahn topological sort spots cycles?' },
  { id: 'DP', q: 'Can you define `dp[state]` meaning and transitions before coding Coin Change or Knapsack?' },
  { id: 'Databases', q: 'Can you order composite B-Tree index columns using Equality -> Sort/Range rules?' },
  { id: 'OS', q: 'Can you contrast processes vs threads and explain why lock ordering prevents deadlocks?' },
  { id: 'Networking', q: 'Can you trace DNS -> TCP -> TLS -> HTTP and explain timeouts + idempotency?' },
  { id: 'Backend', q: 'Can you design keyset cursor pagination and Idempotency-Key replay safety?' },
  { id: 'SystemDesign', q: 'Can you compute avg/peak RPS from DAU and separate sync hot paths from async queues?' },
  { id: 'Communication', q: 'Do you have 5 real STAR stories clarifying your exact personal contribution without fake numbers?' },
] as const;
