import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const SRE_PERFORMANCE_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-110',
    domainId: 'DOM-17',
    courseId: 'CRS-28',
    moduleId: 'MOD-28-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-096', 'LES-104'],
    relatedLessonIds: ['LES-111', 'LES-112'],
    prevLessonId: 'LES-109',
    nextLessonId: 'LES-111',
    tags: ['sli', 'slo', 'sla', 'error-budget', 'availability', 'sre'],
    title: 'SLIs, SLOs, SLAs, Error Budgets and Availability Calculations',
    summary: 'Turn vague "stay up!" slogans into measurable SLIs, realistic SLO targets, contractual SLAs, availability-nines downtime budgets, and error-budget release policies.',
    outcomePreview: 'You will calculate exact monthly downtime minutes for 99.9% vs 99.99% and tie feature velocity directly to remaining error budget.',
    whyItMatters: 'Aiming blindly for 100% uptime halts every release forever and wastes budget. Error budgets let product and reliability teams negotiate risk objectively.',
    learningObjectives: [
      'Distinguish SLI (measured ratio), SLO (internal target), and SLA (external legal contract with credits/penalties).',
      'Calculate allowed monthly downtime across availability nines (99.9% = ~43.8m, 99.95% = ~21.9m, 99.99% = ~4.38m).',
      'Use burn-rate alerts instead of noisy single-spike pages.',
    ],
    prerequisiteReview: [
      { concept: 'Serial vs Parallel Uptime', recap: 'Your SLO can never credibly exceed the product of your serial critical dependencies.', lessonId: 'LES-102' },
    ],
    coreExplanation: {
      intuition: 'An error budget is like spending money set aside each month: spending 0% means you shipped too slowly and kept users waiting; spending 120% means pause risky launches and invest in stability.',
      definition: 'SLI = good events / total valid events (e.g., HTTP < 500 AND latency <= 300 ms). SLO = internal reliability goal over a window (e.g., 99.9% over 30 days). Error Budget = 100% - SLO. SLA = external promise normally looser than internal SLO so teams react before penalties trigger.',
      keyTerms: [
        { term: 'Multi-Window Burn Rate Alert', meaning: 'Pages on-call when error budget drains abnormally fast across BOTH short (5m) and long (1h) windows, killing false-positive wake-ups.' },
        { term: 'Availability Nines', meaning: 'Each extra nine cuts allowed downtime by 10x while raising redundancy cost steeply.' },
      ],
      mechanics: [
        'Observability is the ability to ask what the system is doing from its outputs: metrics, logs, and traces. An SLI is one of those measurements turned into a ratio of good events over valid events.',
        'Availability is the share of time or requests that succeed. Latency is how long a successful request takes. Throughput is how many requests finish per second. A service can have high throughput and still fail users if tail latency or error rate is poor.',
        'Measure SLIs close to user reality, such as the load balancer or a synthetic client, not only internal CPU.',
        'Exclude invalid client mistakes from availability SLIs unless the product goal is specifically about auth or rate-limit failures.',
      ],
      internalSteps: [
        'Pick 2-3 user-visible SLIs (availability + latency).',
        'Set internal SLO achievable given serial dependency ceilings.',
        'Track 30-day error budget consumption and freeze risky launches if depleted.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les110-nines',
        kind: 'comparison',
        title: 'Allowed Downtime by Availability Target (30-day month)',
        caption: 'Every extra nine demands tighter automation and removes manual intervention time.',
        explanation: 'A 4.38-minute budget leaves zero time for a human to read a runbook manually.',
        table: {
          headers: ['SLO', 'Error Budget (30d)', 'Rough Downtime / 30d', 'Implication'],
          rows: [
            ['99.0%', '1.0%', '432 min (7.2 hrs)', 'Internal dev/batch tools'],
            ['99.9%', '0.1%', '43.2 min', 'Typical SaaS API'],
            ['99.95%', '0.05%', '21.6 min', 'High-trust B2B platforms'],
            ['99.99%', '0.01%', '4.32 min', 'Automated failover mandatory'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why an API with 99.9% Auth + 99.9% DB struggles to promise 99.99%',
        scenario: 'Every request requires both Auth and DB sequentially.',
        steps: [
          'Combined serial ceiling = 0.999 * 0.999 = 99.80%.',
          'Promising 99.99% SLA sets up guaranteed contract breaches unless both dependencies improve or degrade gracefully.',
        ],
        conclusion: 'Compute dependency math honestly before signing customer SLAs.',
      },
    ],
    codeExamples: [
      {
        title: 'Error budget & allowed downtime calculator in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function errorBudget(sloPct, windowDays = 30) {
  const totalMin = windowDays * 24 * 60;
  const badRatio = (100 - sloPct) / 100;
  return { sloPct, budgetMin: Number((totalMin * badRatio).toFixed(2)) };
}
for (const target of [99, 99.9, 99.95, 99.99]) {
  console.log(JSON.stringify(errorBudget(target)));
}`,
        explanation: [
          'Exact 30-day window = 43,200 minutes.',
          'Each additional nine slashes allowed outage time by a factor of 10.',
        ],
        expectedOutput: `{"sloPct":99,"budgetMin":432}
{"sloPct":99.9,"budgetMin":43.2}
{"sloPct":99.95,"budgetMin":21.6}
{"sloPct":99.99,"budgetMin":4.32}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Aligns product launch velocity with operational sustainability.',
      realSystems: [
        { system: 'Google SRE Error Budgets', howUsed: 'Removes political friction between shipping fast and investing in reliability.' },
        { system: 'Prometheus / Sloth SLO Rules', howUsed: 'Generates multi-window burn-rate alerts automatically from SLI ratios.' },
      ],
    },
    tradeoffs: {
      benefits: ['Objective ship-vs-stabilize policy; drastically fewer noisy alerts.'],
      costsAndLimits: ['Requires clean user-facing telemetry before setting meaningful SLO targets.'],
      whenToUse: ['Any customer-facing service with regular deploys and on-call rotation.'],
      whenNotToUse: ['Do not invent strict 99.99% SLAs for disposable prototypes with no automation.'],
      alternatives: [
        { option: 'Simple uptime ping alerts', strengths: 'Fast 5-minute setup', weaknesses: 'Misses slow partial errors & latency', bestFor: 'Tiny early side projects' },
      ],
    },
    commonMistakes: [
      { mistake: 'Setting SLA equal to or tighter than internal SLO.', whyItHappens: 'Sales optimism.', howToAvoid: 'Keep internal SLO stricter than external SLA to preserve safety margin.' },
      { mistake: 'Chasing 100% uptime.', whyItHappens: 'Fear of incidents.', howToAvoid: 'Target realistic nines matching user expectation and budget.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Roughly how much total downtime does a 99.9% SLO allow across a 30-day month?',
        options: ['4.32 minutes', '43.2 minutes', '7.2 hours', '0 seconds'],
        correctIndex: 1,
        explanation: 'A 30-day month has 43,200 minutes. A 99.9% SLO allows 0.1% downtime, which is 43.2 minutes. 4.32 minutes would match 99.99%.',
      },
      {
        id: 'q2',
        question: 'Which statement cleanly separates SLI, SLO, and SLA?',
        options: ['An SLA is the raw measurement, an SLO is the contract, and an SLI is the internal budget', 'SLI measures, SLO sets internal goal, SLA sets external contract with penalties', 'SLOs are only used after an SLA has already been breached', 'An SLI is the customer-facing penalty clause attached to uptime'],
        correctIndex: 1,
        explanation: 'An SLI is the measured indicator, an SLO is the internal target for that indicator, and an SLA is the external contract that can include penalties.',
      },
    ],
    exercises: [
      {
        id: 'ex-les110-1',
        title: 'Define 2 SLIs for a checkout API',
        prompt: 'Write exact good/total definitions for (a) availability SLI and (b) latency SLI on POST /checkout.',
        requirements: ['Avoid counting malformed 400 user input as server failure.'],
        hints: ['Exclude 4xx except maybe 429 overload if tracking capacity.'],
        evaluationCriteria: ['Clear ratio + realistic threshold.'],
        solution: '(a) Availability: non-5xx responses / total valid requests (excluding 400/401/403/404). (b) Latency: requests completing in <= 500 ms / total successful requests. Target e.g. 99.9% / 99% over 30 days.',
      },
    ],
    interviewConnection: {
      summary: 'High-signal SRE and Senior Backend question.',
      qbankSubjects: ['sre', 'high-level-design'],
      commonPrompts: [
        'Explain SLIs, SLOs, SLAs, and error budgets with a real rollout decision.',
        'Why is 99.99% dramatically harder than 99.9%?',
      ],
      followUps: ['How do multi-window burn-rate alerts prevent pager fatigue?', 'Should health checks exclude 4xx client errors from SLIs?'],
    },
    furtherLearning: [
      { title: 'Metrics, Structured Logs, Distributed Tracing and Smart Alerting', reason: 'Collect the signals powering SLOs and performance flame graphs.', lessonId: 'LES-111' },
    ],
    references: [
      { title: 'Google SRE Workbook: Alerting on SLOs', url: 'https://sre.google/workbook/alerting-on-slos/', kind: 'book', note: 'Canonical multi-window burn-rate alerting formulas.' },
      { title: 'OpenTelemetry Documentation', url: 'https://opentelemetry.io/docs/', kind: 'doc', note: 'Vendor-neutral metrics, logs, and distributed traces.' },
    ],
  },
  {
    id: 'LES-111',
    domainId: 'DOM-17',
    courseId: 'CRS-28',
    moduleId: 'MOD-28-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-110', 'LES-097'],
    relatedLessonIds: ['LES-112', 'LES-113'],
    prevLessonId: 'LES-110',
    nextLessonId: 'LES-112',
    tags: ['observability', 'metrics', 'logs', 'tracing', 'flame-graphs', 'profiling', 'load-testing'],
    title: 'Metrics, Structured Logs, Distributed Tracing and Smart Alerting',
    summary: 'Combine metrics (RED/USE), structured JSON logs, distributed tracing (OpenTelemetry), flame graphs, CPU/heap profiling, and safe load/stress/spike/soak testing (k6/wrk/autocannon/Locust).',
    outcomePreview: 'You will pick the right signal for debugging slow endpoints and design safe, reproducible load tests without running uncontrolled traffic.',
    whyItMatters: 'You cannot optimize what you cannot observe. Without correlated trace IDs and profiles, engineers spend hours guessing why p99 jumped while dashboards only show green averages.',
    learningObjectives: [
      'Separate Metrics (aggregated low-cost trends), Logs (discrete rich events), and Traces (per-request cross-service spans).',
      'Apply RED (Rate, Errors, Duration) to services and USE (Utilization, Saturation, Errors) to hardware/pools.',
      'Compare Load, Stress, Spike, and Soak testing plus Flame Graphs for CPU and allocation hotspots.',
    ],
    prerequisiteReview: [
      { concept: 'Percentiles & Coordinated Omission', recap: 'Open-loop arrival testing reveals real queueing delays accurately.', lessonId: 'LES-097' },
    ],
    coreExplanation: {
      intuition: 'Metrics are the car dashboard (speed, heat warning). Logs are the flight recorder transcript. Traces show the exact hallway stopwatch for one request jumping across 5 services. Flame graphs are X-rays showing which function hogged CPU.',
      definition: 'Observability correlates Metrics (RED/USE), structured JSON Logs (correlated via trace_id, scrubbed of PII/secrets), and Distributed Traces (W3C traceparent spans). Profiling records CPU stack samples or heap retainers to target real hot functions before refactoring.',
      keyTerms: [
        { term: 'RED vs USE', meaning: 'RED (Rate, Errors, Duration) monitors request-driven APIs; USE (Utilization, Saturation, Errors) monitors CPU, RAM, disk, and DB connection pools.' },
        { term: 'High-Cardinality Label Trap', meaning: 'Putting unbounded user_id or request_id inside Prometheus metric labels explodes memory! Keep IDs in logs/traces instead.' },
        { term: 'Load vs Stress vs Spike vs Soak', meaning: 'Load = expected peak; Stress = push past breaking point; Spike = sudden cliff jump; Soak = sustained run catching slow memory/FD leaks.' },
      ],
      mechanics: [
        'Always sample traces smartly (e.g., 100% of errors & slow > p99 + 1-5% normal) at high scale to control storage bills.',
        'Safety rule: run k6/wrk/Locust/JMeter/autocannon/Vegeta strictly against staging or authorized targets: never run uncontrolled load against external systems.',
      ],
      internalSteps: [
        'Check RED dashboard to confirm scope (single endpoint vs global).',
        'Pull a slow trace_id to spot the exact hanging span (DB, cache, external API).',
        'Profile CPU flame graph or heap snapshot to confirm hot code before editing.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les111-pillars',
        kind: 'comparison',
        title: 'Matching Observability Signals & Label Rules',
        caption: 'Putting unbounded IDs inside metrics kills time-series databases quickly.',
        explanation: 'Use all three pillars linked by a shared trace_id.',
        table: {
          headers: ['Signal', 'Strength', 'Never Put Here'],
          rows: [
            ['Metrics (Prometheus)', 'Cheap dashboards & SLO alerts', 'user_id, email, request_id labels'],
            ['Structured Logs', 'Exact error context & audits', 'Raw passwords, tokens, full card PANs'],
            ['Traces (OTel)', 'Cross-service latency breakdown', '100% uncompressed sampling at 1M RPS'],
            ['Profiles (Flame graph)', 'Exact CPU/RAM hotspot lines', 'Heavy continuous debug overhead unsampled'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Computing real latency percentiles from a sample distribution',
        scenario: '9 fast calls finish in 10-20ms; 1 call blocks on GC/lock for 800ms.',
        steps: [
          'Mean = ~93 ms (misleadingly claims most users wait ~93 ms!).',
          'Median (p50) = ~15 ms; p99 = 800 ms (exposes the 10% tail cliff clearly!).',
        ],
        conclusion: 'Track histograms/percentiles instead of plain averages.',
      },
    ],
    codeExamples: [
      {
        title: 'Percentile calculator (p50/p90/p95/p99 vs misleading mean)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function summarize(samples) {
  const s = [...samples].sort((a, b) => a - b);
  const pct = (p) => s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  return { mean: Number(mean.toFixed(1)), p50: pct(50), p90: pct(90), p95: pct(95), p99: pct(99) };
}
const data = [10, 11, 12, 14, 15, 16, 17, 18, 20, 800];
console.log(JSON.stringify(summarize(data)));`,
        explanation: [
          'Sorted nearest-rank percentiles show both normal user speed (p50=15) and the severe tail outlier (p99=800) that mean (93.3) blurs away.',
        ],
        expectedOutput: `{"mean":93.3,"p50":15,"p90":20,"p95":800,"p99":800}`,
        executionVerified: true,
        complexity: { time: 'O(n log n)', space: 'O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'Replaces guess-driven debugging with fast evidence-based root cause discovery.',
      realSystems: [
        { system: 'OpenTelemetry + Grafana/Tempo/Loki', howUsed: 'Links metrics spike directly to slow trace spans and correlated JSON logs.' },
        { system: 'k6 / autocannon / Vegeta', howUsed: 'Validates latency regressions safely in isolated staging environments before launch.' },
      ],
    },
    tradeoffs: {
      benefits: ['Cuts incident MTTR sharply and catches regressions pre-deploy.'],
      costsAndLimits: ['High-cardinality metrics and unsampled verbose debug logs can exceed core compute cloud bills.'],
      whenToUse: ['Instrument RED + structured JSON logs + traceparent propagation from day one.'],
      whenNotToUse: ['Never log PII or secrets, and never point stress tests at unauthorized hosts.'],
      alternatives: [
        { option: 'Tail-based sampling', strengths: 'Keeps 100% of slow/error traces', weaknesses: 'Needs stateful collector buffering', bestFor: 'Mid-to-large distributed fleets' },
      ],
    },
    commonMistakes: [
      { mistake: 'Adding user_id or order_id as Prometheus metric labels.', whyItHappens: 'Wanting per-user graphs inside metrics.', howToAvoid: 'Use bounded route/status labels in metrics; put IDs in logs/traces.' },
      { mistake: 'Only running 10-second smoke load tests and missing slow memory leaks.', whyItHappens: 'Skipping soak tests.', howToAvoid: 'Run multi-hour soak tests on critical services.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why must unbounded user_id values NOT be placed inside Prometheus metric labels?',
        options: ['Prometheus stores labels only in logs, so cardinality cannot grow', 'Creates millions of unique time series and crashes metric storage RAM', 'High-cardinality labels are rewritten into one series per metric name', 'Metric storage shards automatically, so extra label values only increase disk slightly'],
        correctIndex: 1,
        explanation: 'High-cardinality labels explode TSDB index memory; store IDs in structured logs or traces.',
      },
      {
        id: 'q2',
        question: 'Which performance test specifically catches slow memory leaks and exhausted file descriptors over hours?',
        options: ['Microbenchmark', 'Soak test', 'Unit test', 'Syntax lint'],
        correctIndex: 1,
        explanation: 'Soak (endurance) testing applies steady load over long duration to uncover gradual drift.',
      },
    ],
    exercises: [
      {
        id: 'ex-les111-1',
        title: 'Choose observability fix for a slow checkout spike',
        prompt: 'Checkout p99 jumps from 120ms to 2.5s only for 5% of calls. Explain step-by-step how you use metrics -> traces -> profiles to find the root cause.',
        requirements: ['Include safe staging verification step.'],
        hints: ['Narrow by status/region -> open slow trace span -> inspect DB or CPU flame graph.'],
        evaluationCriteria: ['Clear funnel from symptom to measured fix.'],
        solution: '1) Check RED metrics grouped by route/AZ to confirm blast radius. 2) Filter slow traces (> 1s) to identify the dominant span (e.g., Stripe call, DB query, or app GC). 3) Inspect EXPLAIN ANALYZE or CPU flame graph accordingly. 4) Fix, verify via k6 load test in staging, deploy canary.',
      },
    ],
    interviewConnection: {
      summary: 'Evaluated in SRE, Backend Performance, and Production Debugging rounds.',
      qbankSubjects: ['sre', 'web-backend'],
      commonPrompts: [
        'Explain RED vs USE methods and the high-cardinality metric pitfall.',
        'Compare Load, Stress, Spike, and Soak tests.',
      ],
      followUps: ['How does trace sampling keep observability costs bounded?', 'Why do flame graphs reveal CPU time better than raw logs?'],
    },
    furtherLearning: [
      { title: 'Incident Management, Root Cause Analysis and Blameless Postmortems', reason: 'Run calm outages and convert every incident into permanent guardrails.', lessonId: 'LES-112' },
    ],
    references: [
      { title: 'Brendan Gregg: USE Method & Flame Graphs', url: 'https://www.brendangregg.com/usemethod.html', kind: 'guide', note: 'Canonical systems performance methodology.' },
      { title: 'k6 Documentation: Test Types', url: 'https://grafana.com/docs/k6/latest/testing-guides/test-types/', kind: 'doc', note: 'Load, stress, spike, and soak test definitions.' },
    ],
  },
  {
    id: 'LES-112',
    domainId: 'DOM-17',
    courseId: 'CRS-28',
    moduleId: 'MOD-28-02',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-110', 'LES-111'],
    relatedLessonIds: ['LES-113', 'LES-158'],
    prevLessonId: 'LES-111',
    nextLessonId: 'LES-113',
    tags: ['incident-management', 'postmortem', 'rca', 'mttr', 'on-call'],
    title: 'Incident Management, Root Cause Analysis and Blameless Postmortems',
    summary: 'Coordinate calm incident response (mitigate first, debug second!), separate contributing causes from single-cause blame, and track concrete preventive actions inside blameless postmortems.',
    outcomePreview: 'You will assign clear IC/Comms roles during outages and write actionable blameless postmortems.',
    whyItMatters: 'During an outage, hunting for root cause before rolling back extends downtime. After an outage, blaming engineers hides the missing guardrail guaranteeing the bug repeats.',
    learningObjectives: [
      'Prioritize mitigation (rollback, shed load, failover) over root-cause curiosity during active Sev-1 incidents.',
      'Structure blameless postmortems with Timeline, Impact, Contributing Factors, What Went Well, and Owned Action Items.',
    ],
    prerequisiteReview: [
      { concept: 'SLIs & Alerts', recap: 'Good burn-rate alerts detect user impact before customers tweet about it.', lessonId: 'LES-110' },
    ],
    coreExplanation: {
      intuition: 'When the kitchen catches fire, grab the extinguisher (mitigate) first; inspect the faulty stove wiring (RCA) only once everyone is safe.',
      definition: 'Incident management assigns explicit roles (Incident Commander, Ops Lead, Comms Lead) to restore service fast. Blameless postmortems treat human errors as symptoms of missing systemic guardrails (tests, canary checks, safe defaults).',
      keyTerms: [
        { term: 'Mitigate First', meaning: 'Rollback recent deploy, toggle feature flag off, or drain unhealthy AZ immediately before spending 40 minutes reading stack traces.' },
        { term: 'Contributing Factors', meaning: 'Complex outages rarely have one root cause; multiple small gaps align simultaneously.' },
      ],
      mechanics: [
        'Every high-severity action item needs an owner, a due date, and a concrete verification check (e.g., add CI migration check).',
        'Communicate clear, factual, non-speculative status updates on a steady cadence (every 15-30 min for Sev-1).',
      ],
      internalSteps: [
        'Acknowledge alert, assign Incident Commander, classify severity.',
        'Mitigate user impact immediately (rollback / flag off / failover).',
        'Publish steady factual comms updates.',
        'Run blameless review within 48 hours capturing concrete preventive guardrails.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les112-flow',
        kind: 'flowchart',
        title: 'Calm Incident Lifecycle',
        caption: 'Separate restoring service from investigating deep root cause.',
        explanation: 'Clear single Incident Commander eliminates chaotic parallel commands.',
        items: [
          { label: 'Detect & Page', detail: 'Burn-rate alert', tone: 'warn' },
          { label: 'Mitigate Fast', detail: 'Rollback / drain / flag', tone: 'danger' },
          { label: 'Verify Recovery', detail: 'SLIs back green', tone: 'ok' },
          { label: 'Postmortem', detail: 'Owned guardrail actions', tone: 'accent' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Converting a blaming note into a systemic guardrail',
        scenario: 'Outage caused by running a destructive migration against prod instead of staging.',
        steps: [
          'Bad item: "Remind engineers to read the terminal prompt carefully."',
          'Good item: "Block direct prod DB credentials on laptops; run migrations strictly through reviewed CI pipeline with automated dry-run."',
        ],
        conclusion: 'Systemic guardrails stop the next exhausted engineer from repeating the mistake.',
      },
    ],
    codeExamples: [
      {
        title: 'Postmortem completeness linter in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const SECTIONS = ['## Impact', '## Timeline', '## Contributing Factors', '## Action Items'];
const checkDoc = (md) => ({ ok: SECTIONS.every((s) => md.includes(s)), missing: SECTIONS.filter((s) => !md.includes(s)) });
console.log(JSON.stringify(checkDoc('## Impact\\n## Timeline\\n## Contributing Factors\\n## Action Items')));
console.log(JSON.stringify(checkDoc('## Impact\\nBob forgot a flag.')));`,
        explanation: [
          'Lightweight templates keep postmortems consistent, factual, and action-oriented.',
        ],
        expectedOutput: `{"ok":true,"missing":[]}
{"ok":false,"missing":["## Timeline","## Contributing Factors","## Action Items"]}`,
        executionVerified: true,
        complexity: { time: 'O(n)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Builds trustworthy engineering culture that gets safer after every failure.',
      realSystems: [
        { system: 'Google / PagerDuty IC Framework', howUsed: 'Prevents dogpiling by splitting incident command from hands-on keyboard debugging.' },
        { system: 'Tracked Action Item Reviews', howUsed: 'Prevents repeating identical Sev-1 incidents twice in a quarter.' },
      ],
    },
    tradeoffs: {
      benefits: ['Shorter outages and stronger psychological safety encouraging early honest escalation.'],
      costsAndLimits: ['Writing detailed postmortems for tiny harmless blips wastes energy (scale depth by severity).'],
      whenToUse: ['Every customer-visible Sev-1/Sev-2 outage and scary near-miss.'],
      whenNotToUse: ['Never turn a postmortem into a performance-review punishment meeting.'],
      alternatives: [
        { option: 'Short 1-paragraph learning note', strengths: 'Fast overhead', weaknesses: 'Less formal tracking', bestFor: 'Minor internal Sev-3 hiccups' },
      ],
    },
    commonMistakes: [
      { mistake: 'Debugging for 45 minutes instead of rolling back the deploy that started 2 minutes ago.', whyItHappens: 'Curiosity beating urgency.', howToAvoid: 'Rollback first, investigate calmly afterward.' },
      { mistake: 'Listing "be more careful" as an action item.', whyItHappens: 'Stopping at human error.', howToAvoid: 'Automate a test, linter, canary check, or permission gate.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'An outage begins 3 minutes after deploying v2.4. What should the Incident Commander prioritize FIRST?',
        options: ['Find the exact line in git diff first', 'Roll back to v2.3 immediately to restore users, then investigate root cause calmly', 'Write the postmortem during the outage', 'Rename the branch'],
        correctIndex: 1,
        explanation: 'Fast mitigation minimizes user impact and preserves error budget.',
      },
      {
        id: 'q2',
        question: 'Why are postmortems strictly blameless?',
        options: ['Blame assignment is faster than reconstructing the timeline', 'Encourages honest reporting of facts so teams fix missing systemic guardrails rather than hiding mistakes', 'A blameless review stops once the triggering deploy is identified', 'Individual performance scores are the main output of the review'],
        correctIndex: 1,
        explanation: 'Fear hides systemic flaws; honesty fixes them permanently.',
      },
    ],
    exercises: [
      {
        id: 'ex-les112-1',
        title: 'Rewrite 2 weak action items into systemic fixes',
        prompt: 'Improve: (1) "Do not forget Redis TTL next time." (2) "Check status page earlier."',
        requirements: ['Make both automated or enforced by process/tooling.'],
        hints: ['Linter/wrapper default TTL, automated burn-rate pager + runbook link.'],
        evaluationCriteria: ['Concrete automatable guardrails.'],
        solution: '(1) Enforce mandatory ttlSeconds parameter in cache helper type signature + alert on Redis evicted_keys spike. (2) Trigger PagerDuty + comms template automatically from multi-window burn-rate SLO alert.',
      },
    ],
    interviewConnection: {
      summary: 'High-signal behavioral and SRE leadership interview topic.',
      qbankSubjects: ['sre', 'behavioral-leadership'],
      commonPrompts: [
        'Walk through a real outage you helped mitigate and what systemic guardrail you shipped afterward.',
        'Explain how you separate IC, Ops, and Comms roles during a Sev-1.',
      ],
      followUps: ['How do you prevent postmortem action items from rotting untouched in a backlog?', 'When should you pause feature launches?'],
    },
    furtherLearning: [
      { title: 'Disaster Recovery Drills and Chaos Engineering Experiments', reason: 'Verify failover and resilience proactively during business hours.', lessonId: 'LES-113' },
    ],
    references: [
      { title: 'Google SRE Book: Postmortem Culture', url: 'https://sre.google/sre-book/postmortem-culture/', kind: 'book', note: 'Canonical blameless postmortem guide.' },
      { title: 'PagerDuty Incident Response Docs', url: 'https://response.pagerduty.com/', kind: 'guide', note: 'Practical IC/Comms role definitions.' },
    ],
  },
  {
    id: 'LES-113',
    domainId: 'DOM-17',
    courseId: 'CRS-28',
    moduleId: 'MOD-28-02',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-112', 'LES-095', 'LES-063'],
    relatedLessonIds: ['LES-104', 'LES-110'],
    prevLessonId: 'LES-112',
    nextLessonId: 'LES-114',
    tags: ['chaos-engineering', 'dr-drills', 'game-day', 'resilience', 'restore-testing'],
    title: 'Disaster Recovery Drills and Chaos Engineering Experiments',
    summary: 'Verify backups, failover, timeouts, and circuit breakers BEFORE real outages strike using controlled DR drills, steady-state hypotheses, small blast-radius chaos experiments, and instant abort switches.',
    outcomePreview: 'You will design safe, reversible chaos experiments that expose hidden SPOFs during calm weekday hours.',
    whyItMatters: 'Untested failover scripts, expired DR credentials, and missing retry timeouts lie silently until 3:00 AM on the biggest traffic day of the year.',
    learningObjectives: [
      'Formulate a disciplined chaos experiment (define steady state -> inject minimal controlled fault -> verify hypothesis -> instant rollback/abort).',
      'Separate reckless random server killing from bounded, scheduled Game Day drills.',
    ],
    prerequisiteReview: [
      { concept: 'PITR & Circuit Breakers', recap: 'A backup or fallback is unproven until exercised under realistic fault conditions.', lessonId: 'LES-063' },
    ],
    coreExplanation: {
      intuition: 'Firefighters do not wait for a skyscraper inferno to discover the hoses are rusted shut. Controlled drills uncover broken valves calmly on Tuesday morning.',
      definition: 'Chaos engineering tests system resilience empirically by injecting small, bounded, reversible faults (added latency, killed replica, blocked cache port) while monitoring steady-state SLIs with an automatic kill switch.',
      keyTerms: [
        { term: 'Steady-State Hypothesis', meaning: 'Measurable business/SLI invariant expected to stay healthy during the fault (e.g., checkout success stays >= 99.8% when Redis drops).' },
        { term: 'Blast Radius', meaning: 'Strict cap limiting fault injection to e.g. 1 canary pod, 1 staging AZ, or 1% synthetic traffic.' },
      ],
      mechanics: [
        'Start small: automated backup restore verification -> staging latency injection -> AZ drain drill -> only then tiny bounded prod experiments.',
        'Pair every injected fault with an automated abort predicate that halts the drill and reverts traffic or rules the instant a steady-state SLI crosses its safety threshold.',
      ],
      internalSteps: [
        'Verify dashboards, alerts, and abort button work first.',
        'State clear steady-state hypothesis and abort threshold.',
        'Inject smallest reversible fault, observe real behavior, restore immediately.',
        'Log discovered gaps as tracked resilience fixes.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les113-chaos',
        kind: 'flowchart',
        title: 'Safe Chaos Experiment Loop',
        caption: 'Never inject chaos into an already degraded system without an instant kill switch.',
        explanation: 'Fix obvious known bugs (missing timeouts, untested backups) before running prod chaos.',
        items: [
          { label: 'Steady State', detail: 'Baseline SLIs green', tone: 'ok' },
          { label: 'Small Fault', detail: 'Bounded blast radius', tone: 'warn' },
          { label: 'Observe & Abort', detail: 'Auto-stop on breach', tone: 'danger' },
          { label: 'Harden Gap', detail: 'Fix & re-verify', tone: 'accent' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Testing Redis outage fallback safely in staging',
        scenario: 'Team believes the catalog API gracefully falls back to PostgreSQL if Redis disappears.',
        steps: [
          'Hypothesis: blocking Redis port keeps GET /catalog returning 200 OK with p99 < 800 ms.',
          'Run fault for 2 minutes in staging under moderate k6 load.',
          'Actual finding: missing 200ms Redis connect timeout caused 30-second hangs! Fixed timeout + circuit breaker before prod launch.',
        ],
        conclusion: 'A 2-minute drill caught a silent outage bug before any real customer saw it.',
      },
    ],
    codeExamples: [
      {
        title: 'Chaos abort-switch evaluator checking steady-state SLO threshold',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function shouldAbortExperiment({ errorRatePct, maxErrorRatePct = 0.5, p99Ms, maxP99Ms = 800 }) {
  if (errorRatePct > maxErrorRatePct) return { abort: true, reason: 'error_rate_breach' };
  if (p99Ms > maxP99Ms) return { abort: true, reason: 'latency_breach' };
  return { abort: false, reason: 'within_steady_state' };
}
console.log('healthy:', JSON.stringify(shouldAbortExperiment({ errorRatePct: 0.1, p99Ms: 320 })));
console.log('breach:', JSON.stringify(shouldAbortExperiment({ errorRatePct: 1.4, p99Ms: 410 })));`,
        explanation: [
          'Pre-wired abort predicates end experiments immediately the moment user-visible steady state degrades.',
        ],
        expectedOutput: `healthy: {"abort":false,"reason":"within_steady_state"}
breach: {"abort":true,"reason":"error_rate_breach"}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Turns hopeful architecture diagrams into empirically verified resilience.',
      realSystems: [
        { system: 'Automated PITR Restore Jobs', howUsed: 'Restores nightly snapshots into ephemeral sandboxes verifying row counts & checksums.' },
        { system: 'AZ Evacuation Game Days', howUsed: 'Confirms healthy capacity, autoscaling limits, and alarms behave cleanly.' },
      ],
    },
    tradeoffs: {
      benefits: ['Surfaces silent timeout/credential/fallback bugs during calm business hours.'],
      costsAndLimits: ['Running chaos before mastering basic observability and rollback creates self-inflicted outages.'],
      whenToUse: ['After basic monitoring, backups, and rollback automation already work reliably.'],
      whenNotToUse: ['Never inject chaos without stakeholder notice, working abort switch, or while an active incident is open.'],
      alternatives: [
        { option: 'Staging fault injection only', strengths: 'Zero prod blast radius', weaknesses: 'May miss prod-only scale quirks', bestFor: 'Early resilience testing' },
      ],
    },
    commonMistakes: [
      { mistake: 'Treating chaos engineering as randomly turning off production servers with no hypothesis.', whyItHappens: 'Misreading pop-culture summaries.', howToAvoid: 'Start with automated backup restore drills and tightly scoped staging fault tests.' },
      { mistake: 'Skipping backup restore testing because backup cron reports success.', whyItHappens: 'Trusting exit code 0 alone.', howToAvoid: 'Automate periodic restore + integrity query verification.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What MUST exist before running a controlled fault-injection experiment?',
        options: ['A production incident already in progress, so extra faults reveal hidden bugs', 'A clear steady-state hypothesis, bounded blast radius, and instant abort/rollback switch', 'A plan to inject faults first and write the abort condition after the experiment', 'Unlimited blast radius, because realistic failures cannot be contained'],
        correctIndex: 1,
        explanation: 'Safety controls turn chaos experiments into disciplined engineering verification.',
      },
      {
        id: 'q2',
        question: 'Why start resilience testing with automated backup restore drills before production chaos?',
        options: ['Cheaper and catches catastrophic unrecoverable data loss risks with zero customer impact', 'Disables WAL', 'Replaces load balancers', 'Skips TLS'],
        correctIndex: 0,
        explanation: 'Fix foundational recoverability gaps first.',
      },
    ],
    exercises: [
      {
        id: 'ex-les113-1',
        title: 'Write a 4-line chaos experiment card',
        prompt: 'Draft Steady State, Fault, Blast Radius, and Abort Trigger to test a payment webhook retry fallback.',
        requirements: ['Keep blast radius strictly bounded and reversible.'],
        hints: ['Staging sandbox or 1 synthetic test tenant.'],
        evaluationCriteria: ['All 4 fields concrete and measurable.'],
        solution: 'Steady State: test orders complete or queue cleanly with 0 lost events. Fault: return HTTP 503 from mock PSP for 90s. Blast Radius: staging environment / synthetic tenant only. Abort Trigger: any unhandled 500 or queue lag > 2 min.',
      },
    ],
    interviewConnection: {
      summary: 'Strong differentiator in Staff/SRE/Principal reliability discussions.',
      qbankSubjects: ['sre', 'distributed-systems'],
      commonPrompts: [
        'How do you design a safe chaos engineering Game Day without hurting customers?',
        'Why do untested Disaster Recovery runbooks routinely fail during real outages?',
      ],
      followUps: ['What basic prerequisites must exist before chaos testing?', 'How do you verify PITR backups automatically?'],
    },
    furtherLearning: [
      { title: 'High-Level System Design Methodology', reason: 'Apply reliability lessons to published high-level design work. Canonical case-study lessons LES-133 through LES-157 remain unpublished.', lessonId: 'LES-096' },
    ],
    references: [
      { title: 'Principles of Chaos Engineering', url: 'https://principlesofchaos.org/', kind: 'standard', note: 'Core steady-state hypothesis and blast-radius rules.' },
      { title: 'Google SRE Book: Testing for Reliability', url: 'https://sre.google/sre-book/testing-reliability/', kind: 'book', note: 'Structured DR drills and recovery verification.' },
    ],
  },
];
