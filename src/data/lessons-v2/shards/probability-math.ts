import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const PROBABILITY_MATH_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-023',
    domainId: 'DOM-04',
    courseId: 'CRS-05',
    moduleId: 'MOD-05-01',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-021'],
    relatedLessonIds: ['LES-024', 'LES-034', 'LES-126'],
    prevLessonId: 'LES-022',
    nextLessonId: 'LES-024',
    tags: ['probability', 'bayes', 'birthday-paradox', 'uuid', 'bloom-filter'],
    title: 'Probability, Bayes Rule and the Birthday Paradox in Distributed IDs',
    summary:
      'Reason accurately about conditional probability, base-rate traps via Bayes rule, and why random IDs collide much sooner than intuition expects (birthday bound).',
    outcomePreview:
      'You will compute false-positive alert rates cleanly and estimate random ID collision risk before choosing 32-bit vs 64-bit vs 128-bit IDs.',
    whyItMatters:
      'Engineers often underestimate collision odds on short random tokens or panic over rare-event alerts whose false-positive rate is 90%. Conditional probability and birthday bounds prevent both mistakes.',
    learningObjectives: [
      'Distinguish independent events P(A and B) = P(A)P(B) from conditional probabilities P(A | B).',
      'Apply Bayes rule to compute true positive rates when base rates are low.',
      'Estimate collision likelihood for K random draws from space M using the birthday approximation.',
    ],
    prerequisiteReview: [
      { concept: 'Combinatorics & Keyspaces', recap: 'Counting pairs among K items yields K(K-1)/2 pairs.', lessonId: 'LES-021' },
    ],
    coreExplanation: {
      intuition:
        'Only 23 people in a room already yield >50% chance two share a birthday, because we compare ALL 23*22/2 = 253 pairs, not just matches against YOUR birthday. Random UUID collisions work the exact same way.',
      definition:
        'Conditional probability P(A|B) updates belief about A after observing B. Bayes rule computes P(A|B) = P(B|A)P(A) / P(B). Under the birthday bound, random draws collide with ~50% probability near K ≈ 1.18 * sqrt(M).',
      keyTerms: [
        { term: 'Bayes Rule', meaning: 'Combines prior base rate P(A) with sensor accuracy P(B|A) to avoid false-positive illusions.' },
        { term: 'Birthday Bound', meaning: 'Collisions appear around sqrt(M) random samples, far earlier than full keyspace M.' },
        { term: 'Base Rate Fallacy', meaning: 'Ignoring how rare an event is when interpreting an alert or test.' },
      ],
      mechanics: [
        'For a 32-bit random ID (M = 4.3 billion), 50% collision risk hits at only ~77,000 IDs!',
        'For a 64-bit random ID (M = 1.84e19), 50% collision risk hits near ~5 billion IDs.',
        'For UUIDv4 (122 random bits, M ≈ 5.3e36), generating 1 billion IDs/sec takes ~85+ years before even a 50% collision chance.',
      ],
      internalSteps: [
        'Count total candidate pairs K(K-1)/2.',
        'Approximate collision probability ≈ 1 - exp(-K(K-1) / (2M)).',
        'Pick ID width with many orders of magnitude safety margin.',
      ],
      formulasOrRules: ['P(A | B) = P(B | A) * P(A) / P(B)', 'P(collision) ≈ 1 - e^(-K^2 / (2M))'],
    },
    diagrams: [
      {
        id: 'diag-les023-bits',
        kind: 'comparison',
        title: 'Random ID collision thresholds (~50% chance)',
        caption: 'Random IDs need roughly 2x the bits of sequential IDs because collisions scale with sqrt(M).',
        explanation: 'Never pick 32-bit random tokens for global URLs, invoices, or idempotency keys.',
        table: {
          headers: ['Random Bits', 'Space M', '~50% Collision Count K'],
          rows: [
            ['32 bits', '4.29e9', '~77,163 IDs (unsafe!)'],
            ['64 bits', '1.84e19', '~5.06e9 IDs (risky globally)'],
            ['122 bits (UUIDv4)', '5.32e36', '~2.71e18 IDs (astronomical)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why a 99%-accurate fraud detector still cries wolf',
        scenario: 'Fraud occurs in 1 of 1,000 transactions (0.1%). Detector catches 99% of real fraud and falsely flags 1% of honest transactions.',
        steps: [
          'Out of 1,000 transactions: 1 is real fraud (flagged ~0.99 times).',
          'Out of 999 honest transactions: 1% are falsely flagged (~9.99 false alarms).',
          'Given an alert fires, P(actual fraud) = 0.99 / (0.99 + 9.99) ≈ 9.0%!',
        ],
        conclusion: 'At low base rates, even a 1% false-positive rate produces ~91% false alarms. Always check precision alongside accuracy.',
      },
    ],
    codeExamples: [
      {
        title: 'Computing Bayes alert precision and birthday collision risk',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function bayesPrecision(baseRate, sensitivity, falsePositiveRate) {
  const truePos = baseRate * sensitivity;
  const falsePos = (1 - baseRate) * falsePositiveRate;
  return truePos / (truePos + falsePos);
}

function birthdayCollisionProb(k, m) {
  return 1 - Math.exp(-(k * (k - 1)) / (2 * m));
}

console.log('fraud alert precision:', (bayesPrecision(0.001, 0.99, 0.01) * 100).toFixed(1) + '%');
console.log('32-bit @ 100k IDs collision:', (birthdayCollisionProb(100_000, 2 ** 32) * 100).toFixed(1) + '%');
console.log('122-bit @ 1e9 IDs collision:', birthdayCollisionProb(1e9, 2 ** 122).toExponential(2));`,
        explanation: [
          'bayesPrecision compares true alarms against total alarms.',
          'birthdayCollisionProb quantifies exact order-of-magnitude safety margins.',
        ],
        expectedOutput: `fraud alert precision: 9.0%
32-bit @ 100k IDs collision: 68.8%
122-bit @ 1e9 IDs collision: 0.00e+0`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Probability directly shapes security tokens, monitoring alerts, and probabilistic data structures.',
      realSystems: [
        { system: 'Distributed ID Generators (UUIDv4 / UUIDv7)', howUsed: 'Provide >= 74 to 122 bits of randomness so independent servers generate unique keys without coordination.' },
        { system: 'Fraud / SRE Anomaly Alerting', howUsed: 'Require multi-signal confirmation so rare outages/fraud do not flood teams with false pages.' },
      ],
    },
    tradeoffs: {
      benefits: ['Mathematically prevents under-sized ID spaces and noisy alert fatigue.'],
      costsAndLimits: ['Assumes uniform true randomness; broken/seeded PRNGs dramatically increase collision risk!'],
      whenToUse: ['Sizing tokens, short codes, Bloom filters, and evaluating classifiers/alerts.'],
      whenNotToUse: ['Never use Math.random() for security tokens (use crypto.randomUUID() / CSPRNG).'],
      alternatives: [
        { option: 'Random UUIDv4 (122b)', strengths: 'Zero coordination, safe', weaknesses: 'Random B+Tree inserts', bestFor: 'Distributed tokens' },
        { option: 'UUIDv7 / Snowflake', strengths: 'Time-ordered for B+Tree locality', weaknesses: 'Minor clock care', bestFor: 'DB primary keys' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Confusing P(alert | fraud) with P(fraud | alert).',
        whyItHappens: 'Ignoring rare prior base rates.',
        howToAvoid: 'Plug real numbers into a 1,000-event frequency tree before trusting any accuracy claim.',
      },
      {
        mistake: 'Assuming a 32-bit random ID only collides after 4 billion records.',
        whyItHappens: 'Forgetting pairwise comparisons grow as K^2.',
        howToAvoid: 'Apply the sqrt(M) birthday bound.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Roughly how many 32-bit random IDs cause a ~50% chance of at least one collision?',
        options: ['~77,000', '~2 billion', '~4 billion', '~100 million'],
        correctIndex: 0,
        explanation: '1.18 * sqrt(2^32) ≈ 77,163 due to quadratic pairwise comparisons.',
      },
      {
        id: 'q2',
        question: 'Why did a 99%-accurate fraud detector still yield ~91% false alarms in the worked example?',
        options: ['Math overflow', 'Base rate of real fraud (0.1%) is far smaller than the 1% false-positive rate on honest rows', 'Hashes collided', 'Random seed broke'],
        correctIndex: 1,
        explanation: '1% of 999 honest transactions (~10) swamps 99% of 1 fraud transaction (~1).',
      },
    ],
    exercises: [
      {
        id: 'ex-les023-1',
        title: 'Evaluate a 64-bit random invite token',
        prompt: 'An app issues 1,000,000 random 64-bit invite codes. Compute approximate collision probability and decide if you still need a UNIQUE DB constraint.',
        requirements: ['Compute K(K-1)/(2M).', 'State engineering safety rule regardless of small odds.'],
        hints: ['K^2 = 1e12, 2M ≈ 3.68e19.'],
        evaluationCriteria: ['Accurate ~2.7e-8 probability AND keeps DB UNIQUE constraint.'],
        solution: 'Approx 1e12 / 3.68e19 ≈ 2.7e-8 (very rare), YET always enforce UNIQUE in the DB with retry-on-conflict so broken RNGs or unexpected growth never corrupt records silently.',
      },
    ],
    interviewConnection: {
      summary: 'Connects math straight to distributed IDs, alert tuning, and ML evaluation.',
      qbankSubjects: ['high-level-design', 'ai-ml-systems'],
      commonPrompts: ['Why do UUIDv4 collisions almost never happen?', 'Why does accuracy mislead on imbalanced fraud data?'],
      followUps: ['How does UUIDv7 improve database B+Tree insert performance over UUIDv4?'],
    },
    furtherLearning: [
      { title: 'Mean vs Percentiles, Tail Latency Amplification and Little Law', reason: 'Complete CRS-05 with core latency and queueing math.', lessonId: 'LES-024' },
      { title: 'Supervised/Unsupervised ML, Training, Evaluation and Overfitting', reason: 'Apply precision/recall directly inside ML systems.', lessonId: 'LES-126' },
    ],
    references: [
      { title: 'RFC 9562: Universally Unique IDentifiers (UUIDv4/v7)', url: 'https://datatracker.ietf.org/doc/html/rfc9562', kind: 'rfc', note: 'Current IETF specification for random and time-ordered UUIDs.' },
      { title: 'Wikipedia: Birthday attack', url: 'https://en.wikipedia.org/wiki/Birthday_attack', kind: 'guide', note: 'Exact collision approximation derivations.' },
    ],
  },
  {
    id: 'LES-024',
    domainId: 'DOM-04',
    courseId: 'CRS-05',
    moduleId: 'MOD-05-01',
    lessonType: 'system-design',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-023'],
    relatedLessonIds: ['LES-097', 'LES-110'],
    prevLessonId: 'LES-023',
    nextLessonId: 'LES-030',
    legacyLessonId: 'estimation-littles-law',
    tags: ['percentiles', 'p99', 'tail-latency', 'littles-law', 'queueing', 'capacity'],
    title: 'Mean vs Percentiles, Tail Latency Amplification and Little Law',
    summary:
      'Stop trusting average latency: measure p95/p99 tails, calculate parallel fan-out amplification (1 - 0.99^N), and size concurrency pools cleanly using Little Law (L = lambda * W).',
    outcomePreview:
      'You will size connection pools accurately from QPS and latency and explain why fan-out pages hit slow tail latencies far more often than expected.',
    whyItMatters:
      'Averages hide outages affecting your heaviest users. When one slow dependency takes 5 seconds, average latency looks fine at 50 ms while p99 explodes. Little Law tells you the exact concurrency needed before queues collapse.',
    learningObjectives: [
      'Explain why p95 and p99 reveal tail bottlenecks that mean/average hides.',
      'Calculate probability that a parallel fan-out request hits at least one slow p99 backend.',
      'Apply Little Law (L = lambda * W) to size worker pools and database connections.',
    ],
    prerequisiteReview: [
      { concept: 'Independent Probability', recap: 'Chance all N independent calls stay fast is p^N.', lessonId: 'LES-023' },
    ],
    coreExplanation: {
      intuition:
        'If 99 people have $1 and 1 billionaire walks into a cafe, the "average" customer has $10 million, describing nobody honestly. Percentiles (median p50, p95, p99) measure real experience honestly.',
      definition:
        'p99 latency means 99% of requests finish at or below that duration and the slowest 1% exceed it. Little Law states average in-flight items L equals arrival rate lambda times average stay time W (L = lambda * W), valid for any stable queue.',
      keyTerms: [
        { term: 'p50 / p95 / p99', meaning: 'Duration threshold faster than 50%, 95%, or 99% of observed requests.' },
        { term: 'Tail Amplification', meaning: 'Calling N parallel backends makes 1 - (0.99)^N user requests wait for the slowest p99 tail.' },
        { term: 'Little Law', meaning: 'L = lambda * W (avg concurrency = req/sec * avg seconds per request).' },
      ],
      mechanics: [
        'Fanning out to 50 parallel leaf services with 99% fast probability gives 1 - 0.99^50 ≈ 39.5% of users hitting a slow p99 response!',
        'Never average percentiles across servers (e.g., averaging 10 pod p99s is mathematically invalid; merge raw histograms).',
        'If DB queries slow from 10 ms to 200 ms (20x worse) at constant traffic, required in-flight connections jump 20x instantly, exhausting pools.',
      ],
      internalSteps: [
        'Convert rate and latency to matching units (requests/sec and seconds).',
        'Compute steady-state concurrency L = lambda * W.',
        'Add burst headroom and set hard bounded queue timeouts so overload sheds cleanly.',
      ],
      formulasOrRules: ['L = lambda * W', 'P(at least 1 slow in N parallel calls) = 1 - (1 - tail)^N'],
    },
    diagrams: [
      {
        id: 'diag-les024-little',
        kind: 'flowchart',
        title: 'Little Law in-flight concurrency model',
        caption: 'Latency spikes inflate in-flight concurrency even if incoming traffic stays flat.',
        explanation: 'At 1,000 req/s and 0.05 s latency, 50 workers stay busy. If latency jumps to 0.5 s, 500 workers jam immediately.',
        items: [
          { label: 'Arrival Rate (lambda)', detail: '1,000 req/sec', tone: 'accent' },
          { label: 'Service Stay (W)', detail: '0.05 sec avg', tone: 'warn' },
          { label: 'In-Flight (L = lambda*W)', detail: '50 concurrent slots', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Why a search page calling 20 shards hits p99 18% of the time',
        scenario: 'A query scatters across 20 independent shards. Each shard responds fast 99% of the time (p99 = 400 ms).',
        steps: [
          'Chance all 20 shards stay fast simultaneously = 0.99^20 ≈ 0.818 (81.8%).',
          'Chance at least 1 shard drags into p99 slowness = 1 - 0.818 = 18.2%!',
          'Nearly 1 in 5 users experiences the slow 400 ms tail even though every shard reports "99% healthy."',
        ],
        conclusion: 'Parallel fan-out amplifies tail latency; hedged requests, timeouts, and caching keep user experience snappy.',
      },
    ],
    codeExamples: [
      {
        title: 'Little Law sizing and fan-out tail probability calculator',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const fanoutSlow = (n, p99Prob = 0.01) => (1 - (1 - p99Prob) ** n) * 100;
const concurrency = (rps, latencyMs) => rps * (latencyMs / 1000);

console.log('10 shards slow%:', fanoutSlow(10).toFixed(1) + '%');
console.log('50 shards slow%:', fanoutSlow(50).toFixed(1) + '%');
console.log('500 rps @ 80ms -> L:', concurrency(500, 80));
console.log('500 rps @ 400ms -> L:', concurrency(500, 400));`,
        explanation: [
          'Fan-out probability compounds exponentially as parallel call count N grows.',
          '5x higher latency instantly demands 5x more concurrent worker/connection slots.',
        ],
        expectedOutput: `10 shards slow%: 9.6%
50 shards slow%: 39.5%
500 rps @ 80ms -> L: 40
500 rps @ 400ms -> L: 200`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Percentiles and Little Law form the core math of SRE SLOs and capacity reviews.',
      realSystems: [
        { system: 'Google Search & Feeds', howUsed: 'Emit hedged backup requests if primary shard lags past p95 to cut tail amplification dramatically.' },
        { system: 'PostgreSQL Connection Pools', howUsed: 'Cap active connections carefully because oversized pools thrash CPU locks when W spikes.' },
      ],
    },
    tradeoffs: {
      benefits: ['Reveals real user pain accurately and prevents blind pool/thread oversizing.'],
      costsAndLimits: ['Hedged requests eliminate tails at the cost of extra load during genuine brownouts unless capped with retry budgets.'],
      whenToUse: ['SLOs, autoscaling thresholds, capacity planning, fan-out latency design.'],
      whenNotToUse: ['Never take the arithmetic mean of p99 values across instances; aggregate raw histograms.'],
      alternatives: [
        { option: 'Mean latency', strengths: 'Single tiny number', weaknesses: 'Hides severe outliers', bestFor: 'Rough Little Law W input' },
        { option: 'Histograms (p50/p95/p99)', strengths: 'Mergeable & tail-honest', weaknesses: 'Slightly higher telemetry cost', bestFor: 'Production SLOs & alerts' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Averaging per-server p99 latencies in monitoring dashboards.',
        whyItHappens: 'Simple SQL AVG(p99) looks convenient.',
        howToAvoid: 'Use Prometheus histogram_quantile() or HdrHistogram merging.',
      },
      {
        mistake: 'Forgetting Little Law applies to avg latency W, not p99.',
        whyItHappens: 'Mixing percentiles with steady-state averages.',
        howToAvoid: 'Use mean W for steady-state L, then add safety margin for bursts.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'A service handles 2,000 req/s with 0.05 s average latency. Using Little Law, what is average in-flight concurrency L?',
        options: ['10', '100', '400', '40,000'],
        correctIndex: 1,
        explanation: 'L = lambda * W = 2,000 * 0.05 = 100 concurrent in-flight requests.',
      },
      {
        id: 'q2',
        question: 'Why does calling 50 microservices in parallel degrade user experience even when each has 1% slow requests?',
        options: [
          'HTTP drops packets after 10 calls',
          'Probability that at least 1 call is slow jumps to 1 - 0.99^50 ≈ 39.5%',
          'JSON shrinks in parallel',
          'DNS blocks parallel calls',
        ],
        correctIndex: 1,
        explanation: 'Parallel user requests wait for the slowest dependency, amplifying tail frequency steeply.',
      },
    ],
    exercises: [
      {
        id: 'ex-les024-1',
        title: 'Size a database connection pool during a slowdown',
        prompt: 'An API averages 800 req/s; each request holds 1 DB connection for 25 ms normally, or 250 ms during a lock spike. Compute L in both states.',
        requirements: ['Show units converted to seconds.', 'Recommend bounded timeout behavior.'],
        hints: ['25 ms = 0.025 s; 250 ms = 0.25 s.'],
        evaluationCriteria: ['Accurate 20 vs 200 connections + overload shed note.'],
        solution: 'Normal: 800 * 0.025 = 20 connections.\nSlowdown: 800 * 0.25 = 200 connections (10x jump). Pair pool caps with fast query timeouts and load shedding so the whole API does not pile up.',
      },
    ],
    interviewConnection: {
      summary: 'Core system-design and SRE estimation formula tested repeatedly across senior interviews.',
      qbankSubjects: ['sre', 'high-level-design'],
      commonPrompts: ['Why do engineers track p99 instead of average latency?', 'Explain Little Law with an example.'],
      followUps: ['How do hedged requests reduce tail latency without overloading failing servers?'],
    },
    furtherLearning: [
      { title: 'Back-of-the-Envelope Traffic, Storage, Cache and Bandwidth Estimation', reason: 'Apply Little Law inside complete HLD sizing.', lessonId: 'LES-097' },
      { title: 'SLIs, SLOs, SLAs, Error Budgets and Availability Calculations', reason: 'Turn percentiles into production alerting policies.', lessonId: 'LES-110' },
    ],
    references: [
      { title: 'The Tail at Scale (Dean & Barroso, Google)', url: 'https://research.google/pubs/the-tail-at-scale/', kind: 'paper', note: 'Landmark paper explaining fan-out amplification and hedged requests.' },
      { title: 'Wikipedia: Little law', url: 'https://en.wikipedia.org/wiki/Little%27s_law', kind: 'guide', note: 'Conditions and queueing intuition behind L = lambda * W.' },
    ],
  },
];
