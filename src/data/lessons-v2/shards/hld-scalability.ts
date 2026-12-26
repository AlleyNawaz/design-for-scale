import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const HLD_SCALABILITY_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-096',
    domainId: 'DOM-14',
    courseId: 'CRS-23',
    moduleId: 'MOD-23-01',
    lessonType: 'system-design',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-051', 'LES-074', 'LES-080'],
    relatedLessonIds: ['LES-097', 'LES-098', 'LES-104'],
    prevLessonId: 'LES-095',
    nextLessonId: 'LES-097',
    tags: ['scalability', 'stateless', 'stateful', 'bottlenecks', 'requirements', 'hld'],
    title: 'Scoping Functional, Non-Functional Requirements and Constraints',
    summary: 'Separate scalability from performance, availability, and reliability; classify read-heavy, write-heavy, burst, and sustained workloads; and turn vague product briefs into stateless horizontal designs.',
    outcomePreview: 'You will scope clear FR/NFR constraints, spot single points of failure early, and decide honestly between vertical and horizontal scaling.',
    whyItMatters: 'Adding 20 stateless web servers does nothing if one overloaded primary database or sticky in-memory session blocks every request. Good scoping finds the true limiting resource before drawing boxes.',
    learningObjectives: [
      'Distinguish Scalability (handles growing load cleanly) from Performance (latency for one user), Availability, and Reliability.',
      'Compare vertical scaling (scale-up) vs horizontal scaling (scale-out) across stateless vs stateful shared-nothing services.',
      'Classify workload profiles (read-heavy, write-heavy, mixed, burst, sustained) before selecting caches, queues, or replicas.',
    ],
    prerequisiteReview: [
      { concept: 'FR vs NFR Specs', recap: 'Attach concrete numbers (QPS, p95/p99 ms, uptime %, retention) to every NFR.', lessonId: 'LES-051' },
    ],
    coreExplanation: {
      intuition: 'Performance is how fast one car drives down an empty highway. Scalability is how smoothly the highway carries 10x more cars without gridlock. Availability is whether the bridge stays open during repairs.',
      definition: 'A system scales when adding capacity increases throughput proportionally without unacceptable latency collapse. Stateless services keep session/durable state outside local RAM (in Redis/DB/object storage) so any node serves any request behind a load balancer.',
      keyTerms: [
        { term: 'Scalability vs Performance', meaning: 'A slow single-user query is a performance bug; a fast query that collapses at 500 concurrent users is a scalability bug.' },
        { term: 'Shared-Nothing Architecture', meaning: 'Each worker owns independent CPU/RAM/disk with no shared local state lock, enabling near-linear scale-out until the next shared bottleneck.' },
        { term: 'Single Point of Failure (SPOF)', meaning: 'Any un-replicated component (single LB, single primary DB, single AZ) whose crash stops the entire system.' },
      ],
      mechanics: [
        'Horizontal scaling fails whenever a shared dependency saturates first: 100 Node.js API containers sharing 1 unpooled 50-connection PostgreSQL server simply queue faster and exhaust connections.',
        'Vertical scaling (bigger CPU/RAM/NVMe VM) keeps architecture dramatically simpler and should be exhausted honestly before paying distributed-systems complexity.',
      ],
      internalSteps: [
        'Clarify core users, actions (FRs), and explicit non-goals.',
        'Quantify NFRs: read/write ratio, peak multiplier, latency SLOs, consistency, durability.',
        'Identify stateful dependencies and SPOFs before adding compute replicas.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les096-cmp',
        kind: 'comparison',
        title: 'Vertical (Scale-Up) vs Horizontal (Scale-Out)',
        caption: 'Adding machines introduces network hops, state externalization, and failover coordination.',
        explanation: 'Use vertical scaling until hardware ceilings, availability needs, or cost curves force horizontal scaling.',
        table: {
          headers: ['Trait', 'Vertical (Scale-Up)', 'Horizontal (Scale-Out)'],
          rows: [
            ['Complexity', 'Lowest (1 host, local memory)', 'Higher (LB, health checks, shared state)'],
            ['Availability', 'Single host SPOF', 'Survives individual node crashes'],
            ['Ceiling', 'Max cloud VM spec', 'Near-unbounded for stateless compute'],
            ['Main Trap', 'Maintenance reboot downtime', 'Shared DB / cache becomes bottleneck'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why adding 4 API pods did not lower checkout latency',
        scenario: 'Checkout p99 sits at 2.4s at 400 RPS. Ops scales API pods from 4 to 8, yet p99 rises to 2.9s.',
        steps: [
          'Inspect bottleneck: API CPU is 18%, while PostgreSQL primary CPU is 98% waiting on unindexed order lookups.',
          'Extra API pods only opened more concurrent DB connections, increasing lock/CPU contention.',
          'Fix: add missing index + PgBouncer pooler + read replica for non-critical reads.',
        ],
        conclusion: 'Measure the true saturated resource before scaling stateless compute.',
      },
    ],
    codeExamples: [
      {
        title: 'System throughput ceiling detector across layered bottlenecks',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function findBottleneck(layers) {
  const ranked = layers
    .map((l) => ({ name: l.name, maxRps: l.instances * l.rpsPerInstance }))
    .sort((a, b) => a.maxRps - b.maxRps);
  return { ceilingRps: ranked[0].maxRps, bottleneck: ranked[0].name };
}

console.log('before:', JSON.stringify(findBottleneck([
  { name: 'api', instances: 4, rpsPerInstance: 300 },
  { name: 'db_primary', instances: 1, rpsPerInstance: 500 },
])));
console.log('after_more_api:', JSON.stringify(findBottleneck([
  { name: 'api', instances: 10, rpsPerInstance: 300 },
  { name: 'db_primary', instances: 1, rpsPerInstance: 500 },
])));`,
        explanation: [
          'System throughput is capped by the minimum capacity layer (Amdahl / bottleneck rule).',
          'Adding API nodes from 4 to 10 leaves ceiling stuck at 500 RPS while db_primary stays at 1 x 500.',
        ],
        expectedOutput: `before: {"ceilingRps":500,"bottleneck":"db_primary"}
after_more_api: {"ceilingRps":500,"bottleneck":"db_primary"}`,
        executionVerified: true,
        complexity: { time: 'O(k log k) layers', space: 'O(k)' },
      },
    ],
    practicalApplication: {
      summary: 'Prevents expensive premature microservices and blind autoscaling bills.',
      realSystems: [
        { system: 'Stateless Web Tiers', howUsed: 'Keep sessions in Redis/cookies and uploads in S3 so autoscalers add/remove containers safely.' },
        { system: 'Autoscaling Guardrails', howUsed: 'Cap max API replicas relative to DB connection pool limits to prevent self-inflicted storms.' },
      ],
    },
    tradeoffs: {
      benefits: ['Targets engineering spend at the true limiting resource.'],
      costsAndLimits: ['Stateless refactoring requires moving local file uploads and in-RAM sessions out to shared stores.'],
      whenToUse: ['Start every system design interview and capacity review with concrete FR/NFR scoping.'],
      whenNotToUse: ['Do not scale horizontally if one well-tuned node serves 5x peak headroom and HA standby covers failover.'],
      alternatives: [
        { option: 'Single-node + standby replica', strengths: 'Ultra simple operations', weaknesses: 'Limited write ceiling', bestFor: 'Small and early-stage SaaS' },
      ],
    },
    commonMistakes: [
      { mistake: 'Confusing scalability with raw single-request speed.', whyItHappens: 'Using both words interchangeably.', howToAvoid: 'State both target latency AND target concurrent traffic/data volume.' },
      { mistake: 'Keeping user session state or uploaded files on container local disk.', whyItHappens: 'Local dev convenience.', howToAvoid: 'Externalize session/blob state so nodes stay replaceable.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'API pods sit at 15% CPU while PostgreSQL primary hits 99% CPU. What happens if you double API pod count?',
        options: ['Throughput doubles cleanly', 'DB contention worsens while total throughput stays capped by the DB', 'SQL indexes appear automatically', 'Tail latency halves'],
        correctIndex: 1,
        explanation: 'Scaling a non-bottleneck tier simply feeds more concurrent pressure into the saturated database.',
      },
      {
        id: 'q2',
        question: 'What makes a backend service "stateless"?',
        options: ['It has no database', 'It keeps no durable client state in local process memory/disk so any instance can serve any request', 'It forbids HTTPS', 'It uses zero RAM'],
        correctIndex: 1,
        explanation: 'Externalizing state lets load balancers and autoscalers add, drain, and replace nodes freely.',
      },
    ],
    exercises: [
      {
        id: 'ex-les096-1',
        title: 'Classify workload shape for 3 apps',
        prompt: 'Tag (a) news article site, (b) IoT sensor ingestion, (c) flash-sale concert tickets as read-heavy/write-heavy/bursty and list the #1 likely bottleneck.',
        requirements: ['Justify with traffic pattern reasoning.'],
        hints: ['CDN cache, sequential write ingest, hot-row lock contention.'],
        evaluationCriteria: ['Accurate workload shape + primary bottleneck for all 3.'],
        solution: '(a) Read-heavy (origin bandwidth/DB reads -> CDN + cache). (b) Write-heavy sustained (random write IOPS/WAL -> LSM/batching/partitioning). (c) Extreme burst + hot-key contention (seat row locks -> virtual queue + atomic holds).',
      },
    ],
    interviewConnection: {
      summary: 'Forms the mandatory first 5 minutes of every High-Level System Design interview.',
      qbankSubjects: ['high-level-design', 'distributed-systems'],
      commonPrompts: [
        'Explain scalability vs performance vs availability vs reliability.',
        'Why does scaling stateless web servers fail when the database is the bottleneck?',
      ],
      followUps: ['When is vertical scaling genuinely smarter than horizontal scaling?', 'How do you identify single points of failure quickly?'],
    },
    furtherLearning: [
      { title: 'Back-of-the-Envelope Traffic, Storage, Cache and Bandwidth Estimation', reason: 'Translate scoped NFRs into real RPS, memory, and storage math.', lessonId: 'LES-097' },
    ],
    references: [
      { title: 'AWS Well-Architected: Performance Efficiency Pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/performance-efficiency-pillar/welcome.html', kind: 'guide', note: 'Structured methodology for workload scoping and bottleneck checks.' },
      { title: 'Google SRE Book: Capacity Planning', url: 'https://sre.google/sre-book/managing-load/', kind: 'book', note: 'Managing load, saturation, and graceful headroom.' },
    ],
  },
  {
    id: 'LES-097',
    domainId: 'DOM-14',
    courseId: 'CRS-23',
    moduleId: 'MOD-23-01',
    lessonType: 'system-design',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-024', 'LES-096'],
    relatedLessonIds: ['LES-098', 'LES-104'],
    prevLessonId: 'LES-096',
    nextLessonId: 'LES-098',
    tags: ['capacity-planning', 'littles-law', 'amdahls-law', 'tail-latency', 'percentiles', 'estimation'],
    title: 'Back-of-the-Envelope Traffic, Storage, Cache and Bandwidth Estimation',
    summary: 'Compute explicit traffic, storage, RAM cache, bandwidth, Little Law concurrency (L = lambda * W), Amdahl Law speedup, and parallel fan-out tail latency without inventing fake benchmarks.',
    outcomePreview: 'You will derive defensible order-of-magnitude infrastructure estimates with clear assumptions, units, safety headroom, and limitations.',
    whyItMatters: 'Guessing "we need 50 servers" wastes money; guessing "1 tiny DB handles it" crashes on launch day. Order-of-magnitude math immediately reveals whether data fits on 1 NVMe box or demands sharding and CDNs.',
    learningObjectives: [
      'Derive average RPS, peak RPS, yearly storage (with replication factor), bandwidth (Mbps), and hot-set cache RAM with explicit units.',
      'Apply Little Law (L = lambda * W) with matching time units and Amdahl Law (S(N) = 1 / ((1-P) + P/N)) to find saturation limits.',
      'Explain why mean latency hides p95/p99/p99.9 spikes, coordinated omission, and parallel fan-out amplification (1 - p^k).',
    ],
    prerequisiteReview: [
      { concept: 'Percentiles & Little Law Basics', recap: 'Always keep arrival rate lambda and average time W in matching time units (seconds).', lessonId: 'LES-024' },
    ],
    coreExplanation: {
      intuition: 'Amdahl Law is cooking dinner with 10 friends: chopping vegetables parallelizes 10x, yet baking the cake for 40 minutes stays strictly serial. Little Law counts customers inside a coffee shop: 2 customers/minute arriving x 5 minutes each = 10 customers inside on average.',
      definition: 'Capacity estimates separate explicit ASSUMPTIONS from derived FORMULAS and safety HEADROOM (commonly 2x-3x peak). Little Law states L = lambda * W for stable systems. Amdahl Law caps theoretical speedup at 1/(1-P) as parallel fraction P approaches 100%.',
      keyTerms: [
        { term: 'Little Law (L = lambda * W)', meaning: 'Average in-flight requests L equals arrival rate lambda (req/s) multiplied by average time in system W (seconds).' },
        { term: 'Amdahl Law', meaning: 'Even with infinite CPUs, if 20% of work is strictly serial (global lock), max speedup is 1 / 0.2 = 5x.' },
        { term: 'Coordinated Omission', meaning: 'Load-generator bug where a stalled server slows the client from sending new requests, hiding catastrophic queue delays from reported p99 metrics.' },
        { term: 'Fan-Out Tail Latency', meaning: 'If each backend call has 99% chance of <= 100ms, calling 20 backends in parallel drops all-fast chance to 0.99^20 = ~81.8%!' },
      ],
      mechanics: [
        'Quick conversion constants: 86,400 seconds/day (~10^5 rough mental math; use 86,400 in code!). 1 byte = 8 bits (convert MB/s to Mbps by multiplying x 8!).',
        'Remember p99 is NOT the maximum latency: 1 in 100 requests can still take far longer than p99!',
        'Always label capacity estimates honestly as hypothetical models until verified with load testing and production telemetry.',
      ],
      internalSteps: [
        'List explicit assumptions (DAU, actions/day, payload bytes, peak factor, retention, replication).',
        'Compute avg RPS, peak RPS, storage/yr, bandwidth Mbps, and 80/20 hot cache RAM.',
        'Check concurrency (Little Law) and serial-bottleneck limit (Amdahl Law).',
        'Add explicit safety headroom (2x-3x) and verify the biggest risk with a real spike test.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les097-math',
        kind: 'comparison',
        title: 'Core Capacity & Performance Formulas',
        caption: 'Always verify unit alignment (seconds with req/s, bits vs bytes).',
        explanation: 'Never mix milliseconds directly with requests per second.',
        table: {
          headers: ['Formula', 'Variables & Units', 'What It Tells You'],
          rows: [
            ['RPS = (DAU * req) / 86400', 'req/s (avg); x peakFactor', 'Baseline vs burst traffic'],
            ['L = lambda * W', 'lambda req/s, W seconds', 'Required concurrent workers/conns'],
            ['S(N) = 1 / ((1-P) + P/N)', 'P parallel fraction, N cores', 'Diminishing returns ceiling'],
            ['P(slow) = 1 - (1 - t)^k', 't tail prob, k parallel calls', 'Why fan-out blows up p99'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'SaaS API capacity calculation (explicit hypothetical assumptions)',
        scenario: 'Assume 100,000 DAU, 40 reads/user/day, peak factor 4x, average response 10 KB, average service time 50 ms (0.05 s), 1-year retention.',
        steps: [
          'Avg RPS = (100,000 * 40) / 86,400 = 46.3 RPS. Peak RPS = 46.3 * 4 = 185.2 RPS.',
          'Little Law peak concurrency = 185.2 req/s * 0.05 s = ~9.3 concurrent active requests (tiny!).',
          'Peak egress bandwidth = 185.2 * 10 KB * 8 bits = ~14.8 Mbps.',
          'Limitation: assumes even 4x peak; viral spike or slow 500ms DB query jumps concurrency 10x immediately.',
        ],
        conclusion: 'Explicit math proves this SaaS runs comfortably on 2 small HA pods + 1 managed PostgreSQL primary + standby (zero need for microservices!).',
      },
    ],
    codeExamples: [
      {
        title: 'Exact Little Law, Amdahl Law & Fan-Out tail-latency calculator in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const avgRps = (100_000 * 40) / 86_400;
const peakRps = avgRps * 4;
const concurrency = peakRps * 0.05; // 50ms = 0.05s
const amdahl = (p, n) => 1 / ((1 - p) + p / n);
const fanOutSlowProb = (tailProb, k) => 1 - (1 - tailProb) ** k;

console.log('avgRps:', avgRps.toFixed(1), '| peakRps:', peakRps.toFixed(1), '| L:', concurrency.toFixed(1));
console.log('Amdahl (P=0.8, N=8):', amdahl(0.8, 8).toFixed(2) + 'x', '| max(N=inf):', (1 / 0.2).toFixed(1) + 'x');
console.log('Fan-out p99 breach (k=20):', (fanOutSlowProb(0.01, 20) * 100).toFixed(1) + '%');`,
        explanation: [
          'Unit-aligned Little Law converts 50 ms to 0.05 seconds before multiplying by peak RPS.',
          'With 20% serial work, 8 CPUs yield only 3.33x speedup (hard ceiling 5.0x!).',
          'Calling 20 parallel backends with independent 1% slow tails makes ~18.2% of overall requests slow!',
        ],
        expectedOutput: `avgRps: 46.3 | peakRps: 185.2 | L: 9.3
Amdahl (P=0.8, N=8): 3.33x | max(N=inf): 5.0x
Fan-out p99 breach (k=20): 18.2%`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Grounds infrastructure budgets and system design tradeoffs in simple arithmetic.',
      realSystems: [
        { system: 'Hedged Requests (Tail Latency Mitigation)', howUsed: 'Sends a backup read to a second replica only after exceeding p95 wait, cutting tail latency at small extra load cost.' },
        { system: 'Open-Loop Load Tests (k6 / Vegeta)', howUsed: 'Avoid coordinated omission by sending arrivals on schedule regardless of server stalls.' },
      ],
    },
    tradeoffs: {
      benefits: ['Catches over-engineered designs and glaring storage/network shortfalls early.'],
      costsAndLimits: ['Estimates are ONLY as good as assumptions; skewed bursts or heavy joins shift real numbers significantly.'],
      whenToUse: ['System design scoping, cloud budgeting, and database pool sizing.'],
      whenNotToUse: ['Never present back-of-the-envelope estimates as measured production benchmarks.'],
      alternatives: [
        { option: 'Measured Load Test (k6)', strengths: 'Captures real GC, lock, and network jitter', weaknesses: 'Requires staging clone', bestFor: 'Validating launch readiness' },
      ],
    },
    commonMistakes: [
      { mistake: 'Mixing milliseconds (50) with RPS (185) directly in Little Law.', whyItHappens: 'Skipping unit check.', howToAvoid: 'Always convert W into seconds (0.05 s).' },
      { mistake: 'Treating p99 latency as maximum worst-case latency.', whyItHappens: 'Forgetting the slowest 1% of traffic.', howToAvoid: 'Track p99.9 and max latency alongside error rate.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'A service receives 200 req/s and takes 250 ms (0.25 s) on average. How many requests are in flight on average (Little Law)?',
        options: ['50,000', '50', '800', '0.5'],
        correctIndex: 1,
        explanation: 'L = lambda * W = 200 * 0.25 = 50 concurrent in-flight requests.',
      },
      {
        id: 'q2',
        question: 'According to Amdahl Law, if 25% of a program is strictly serial, what is the maximum theoretical speedup with infinite CPUs?',
        options: ['4x', '25x', 'Infinite', '1.25x'],
        correctIndex: 0,
        explanation: 'S(inf) = 1 / (1 - 0.75) = 1 / 0.25 = 4x maximum.',
      },
    ],
    exercises: [
      {
        id: 'ex-les097-1',
        title: 'Estimate storage + replication for a photo app',
        prompt: 'Assume 500,000 uploads/day, average compressed photo 2 MB, 3x replication, 365 days/yr. Show exact decimal TB/year and state 1 limitation.',
        requirements: ['Show formula, units, and explicit limitation.'],
        hints: ['500,000 * 2 MB = 1 TB/day raw.'],
        evaluationCriteria: ['Accurate calculation + units + realistic limitation.'],
        solution: 'Raw daily = 500,000 * 2 MB = 1,000,000 MB = 1 TB/day (decimal). Yearly raw = 365 TB. With 3x replication = 1,095 TB/yr (~1.1 PB/yr). Limitation: ignores thumbnail variants, CDN cache copies, deleted files, and year-over-year growth.',
      },
    ],
    interviewConnection: {
      summary: 'Directly powers capacity estimation inside every HLD interview.',
      qbankSubjects: ['high-level-design', 'sre'],
      commonPrompts: [
        'Walk through Little Law and Amdahl Law using a real backend service.',
        'Why does calling 20 microservices in parallel destroy p99 latency?',
      ],
      followUps: ['What is coordinated omission in benchmarking?', 'Why multiply MB/s by 8 for network Mbps?'],
    },
    furtherLearning: [
      { title: 'Service Boundaries, Data Flow Paths, Bottlenecks and Trade-Offs', reason: 'Combine Redis, CDNs, L4/L7 LBs, and stampede defenses end-to-end.', lessonId: 'LES-098' },
    ],
    references: [
      { title: 'Jeff Dean & Luiz Andre Barroso: The Tail at Scale', url: 'https://research.google/pubs/the-tail-at-scale/', kind: 'paper', note: 'Canonical paper on fan-out tail latency and hedged requests.' },
      { title: 'k6 Docs: Open vs Closed Load Models (Coordinated Omission)', url: 'https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/', kind: 'doc', note: 'Explains why arrival-rate open-loop testing reveals real queue collapse.' },
    ],
  },
  {
    id: 'LES-098',
    domainId: 'DOM-14',
    courseId: 'CRS-23',
    moduleId: 'MOD-23-01',
    lessonType: 'system-design',
    difficulty: 'Advanced',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-097', 'LES-074', 'LES-080', 'LES-090'],
    relatedLessonIds: ['LES-104', 'LES-111'],
    prevLessonId: 'LES-097',
    nextLessonId: 'LES-099',
    tags: ['redis', 'cdn', 'load-balancing', 'p2c', 'stampede', 'xfetch', 'hot-keys', 'evolution'],
    title: 'Service Boundaries, Data Flow Paths, Bottlenecks and Trade-Offs',
    summary: 'Trace the full 14-hop high-traffic request path, evolve architectures from 1 box to global edge, master Redis data structures/Cluster/Sentinel, Power-of-Two-Choices load balancing, CDN origin shields, hot keys, and XFetch probabilistic early cache refresh.',
    outcomePreview: 'You will prevent hot-key meltdowns, pick load-balancing algorithms accurately, and tune caching across browser, CDN, Redis, and DB buffer pools.',
    whyItMatters: 'Knowing individual components is half the job; combining them cleanly without creating cascading stampedes, stale PII caches, or redundant layers is true systems architecture.',
    learningObjectives: [
      'Trace the full optional 14-hop request path (Browser cache -> DNS -> CDN/Shield -> Global/Regional LB -> Proxy -> App -> Redis -> Pool -> DB).',
      'Compare Redis data structures (Strings, Hashes, Sorted Sets, Streams, HyperLogLog, Bitmaps) + Sentinel vs Cluster (16,384 hash slots).',
      'Compare LB algorithms (RR, WRR, Least Connections, Power of Two Choices, Consistent Hash) and defeat hot keys & cache stampedes (Singleflight + XFetch).',
    ],
    prerequisiteReview: [
      { concept: 'Cache-Aside & Singleflight', recap: 'Always keep database authoritative and coalesce concurrent misses.', lessonId: 'LES-080' },
      { concept: 'Consistent Hashing & L4/L7 LB', recap: 'Understand hash rings vs modulo before routing stateful shards.', lessonId: 'LES-090' },
    ],
    coreExplanation: {
      intuition: 'Scaling is peeling layers off the database like armor: Browser/CDN stops static traffic miles away, L7 LB spreads dynamic calls smartly across healthy pods (Power of Two Choices avoids piling onto slow pods), Redis absorbs repeated hot reads, and origin shielding guarantees 50 global PoPs send only ONE miss back home.',
      definition: 'Redis is an in-memory data-structure server (not just plain KV) offering Strings, Lists, Sets, Sorted Sets (leaderboards), Hashes, Streams (consumer groups), Bitmaps, and HyperLogLogs (~12 KB cardinality estimator). Redis Sentinel manages primary failover; Redis Cluster shards across 16,384 hash slots.',
      keyTerms: [
        { term: 'Power of Two Choices (P2C)', meaning: 'Pick 2 random healthy backends and route to the one with fewer active connections: achieves near-optimal balance with O(1) coordination.' },
        { term: 'Origin Shield (CDN)', meaning: 'A designated regional tier-2 cache sitting between edge PoPs and your origin so 100 simultaneous PoP misses collapse into 1 origin fetch.' },
        { term: 'Hot Key Mitigation', meaning: 'Local L1 in-process short-TTL micro-cache (1-5s) absorbs extreme celebrity key spikes before Redis/DB shard saturates.' },
        { term: 'XFetch (Probabilistic Early Expiry)', meaning: 'Before a hot key expires, requests probabilistically refresh it early in the background so zero synchronized cliff hits.' },
      ],
      mechanics: [
        'Evolution path: (1) Single VM + managed DB -> (2) Separate app + DB + CDN static assets -> (3) LB + stateless cluster + Redis + read replicas -> (4) Regional pods + queues + sharding only where proven by real telemetry.',
        'Round Robin assumes every request takes identical work (false when some endpoints take 2ms and others take 400ms!). Least Connections or P2C adapts naturally to uneven request cost.',
      ],
      internalSteps: [
        'Push static/immutable assets to Browser + CDN + Origin Shield first.',
        'Use P2C or Least Connections behind L7 health-checked load balancers.',
        'Absorb repeated expensive reads in Redis with jittered TTL + Singleflight/XFetch.',
        'Add short-TTL L1 micro-cache for extreme hot keys.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les098-path',
        kind: 'flowchart',
        title: 'High-Traffic 14-Hop Request Path (optional layers clearly noted)',
        caption: 'Skip layers your traffic does not justify; every hop adds latency and failure surface.',
        explanation: 'Static hits stop at Browser or CDN PoP; cache hits stop at Redis.',
        items: [
          { label: 'Browser + DNS', detail: 'Local cache / TTL', tone: 'default' },
          { label: 'CDN + Shield', detail: 'Edge cache / WAF', tone: 'ok' },
          { label: 'L4/L7 LB', detail: 'P2C / health drain', tone: 'accent' },
          { label: 'App + Redis', detail: 'L1 + Singleflight', tone: 'warn' },
          { label: 'Pool + DB', detail: 'PgBouncer + replicas', tone: 'accent' },
        ],
      },
      {
        id: 'diag-les098-lb',
        kind: 'comparison',
        title: 'Load Balancing Algorithms Compared',
        caption: 'Match algorithm to request duration variance and cache affinity needs.',
        explanation: 'Note: a single LB without HA failover is still a SPOF.',
        table: {
          headers: ['Algorithm', 'Adapts to Slow Pods?', 'Best Fit', 'Main Limitation'],
          rows: [
            ['Round Robin', 'No', 'Identical tiny stateless calls', 'Overloads struggling slow nodes'],
            ['Least Connections', 'Yes', 'Mixed fast/slow API requests', 'Slightly higher state tracking'],
            ['Power of Two Choices', 'Yes (O(1))', 'Large distributed proxy fleets', 'Tiny sampling variance'],
            ['Consistent Hash', 'No', 'Local cache affinity / sticky shards', 'Hot keys skew single backend'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Stopping a viral flash-sale product key from melting Redis',
        scenario: 'Product #777 gets 120,000 reads/sec, maxing out the single Redis Cluster shard owning its hash slot.',
        steps: [
          'Redis Cluster CANNOT split one single key across slots automatically.',
          'Add a 2-second in-process L1 cache inside each of the 40 API pods -> Redis traffic drops to ~20 QPS total!',
          'Keep authoritative inventory decrement strictly atomic inside PostgreSQL/atomic checkout path.',
        ],
        conclusion: 'Short-TTL L1 micro-caching crushes hot-key read storms safely without sacrificing checkout correctness.',
      },
    ],
    codeExamples: [
      {
        title: 'Power of Two Choices (P2C) vs Round Robin load skew simulation',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function pickP2C(nodes, rand = Math.random) {
  const i = Math.floor(rand() * nodes.length);
  let j = Math.floor(rand() * nodes.length);
  if (j === i) j = (i + 1) % nodes.length;
  return nodes[i].active <= nodes[j].active ? nodes[i] : nodes[j];
}

const fleet = [
  { id: 's1', active: 40 }, // struggling slow node
  { id: 's2', active: 2 },
  { id: 's3', active: 3 },
  { id: 's4', active: 1 },
];
const picked = pickP2C(fleet, (() => {
  const seq = [0.05, 0.8]; let k = 0;
  return () => seq[k++ % seq.length];
})());
console.log('P2C picked:', picked.id, '(active:', picked.active + ') instead of overloaded s1(40)');`,
        explanation: [
          'Sampling just 2 nodes (s1 active=40 vs s4 active=1) immediately routes away from the degraded node with O(1) cost.',
        ],
        expectedOutput: `P2C picked: s4 (active: 1) instead of overloaded s1(40)`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Combines caching, CDNs, load balancing, and hot-key protection into clean scalable systems.',
      realSystems: [
        { system: 'Cloudflare / Fastly Origin Shield', howUsed: 'Collapses multi-PoP cache misses globally into one upstream fetch per region.' },
        { system: 'Envoy / HAProxy P2C', howUsed: 'Keeps tail latency tight across large fleets without global connection-count locking.' },
      ],
    },
    tradeoffs: {
      benefits: ['Protects origins cleanly during 100x viral bursts and partial slowdowns.'],
      costsAndLimits: ['Multi-layer caches (L1 -> Redis -> CDN) make instant global invalidation harder (budget staleness explicitly!).'],
      whenToUse: ['Layer in CDN/Redis/P2C only where measured traffic or bottlenecks justify operational complexity.'],
      whenNotToUse: ['Do not put 4 caching layers in front of a low-traffic admin dashboard.'],
      alternatives: [
        { option: 'Direct Postgres + CDN static', strengths: 'Zero cache inconsistency bugs', weaknesses: 'Lower max read RPS', bestFor: 'Early & mid-scale products' },
      ],
    },
    commonMistakes: [
      { mistake: 'Confusing a CDN with a Load Balancer or treating Redis as infallible storage.', whyItHappens: 'Blurring distinct layer responsibilities.', howToAvoid: 'Keep DB authoritative; degrade gracefully if Redis drops.' },
      { mistake: 'Ignoring Redis Cluster hot keys assuming sharding splits one key automatically.', whyItHappens: 'Forgetting a single key maps to one hash slot.', howToAvoid: 'Use short-TTL L1 micro-caches or explicit key-splitting for hot aggregates.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'How does a CDN Origin Shield reduce origin database load during a global cache miss?',
        options: ['Deletes user cookies', 'Collapses simultaneous misses from dozens of edge PoPs through one intermediate cache tier before touching origin', 'Replaces PostgreSQL', 'Disables TLS'],
        correctIndex: 1,
        explanation: 'Shielding turns N parallel PoP misses into a single origin fetch.',
      },
      {
        id: 'q2',
        question: 'Why does Power of Two Choices (P2C) generally outperform Round Robin on mixed fast/slow API traffic?',
        options: ['Always picks server 0', 'Samples two nodes and chooses the less loaded one, steering away from slow/struggling backends in O(1)', 'Skips health checks', 'Eliminates DNS'],
        correctIndex: 1,
        explanation: 'P2C avoids piling extra slow work onto already saturated nodes.',
      },
    ],
    exercises: [
      {
        id: 'ex-les098-1',
        title: 'Choose Redis data structures for 3 features',
        prompt: 'Pick the optimal Redis structure for: (a) top-100 game leaderboard, (b) unique daily visitors (approx ok, tiny RAM), (c) durable-ish event stream with consumer groups.',
        requirements: ['Justify time/space advantage.'],
        hints: ['Sorted Set, HyperLogLog, Stream.'],
        evaluationCriteria: ['Accurate structure match for all 3.'],
        solution: '(a) Sorted Set (ZADD / ZREVRANGE in O(log n)). (b) HyperLogLog (~12 KB fixed RAM, ~0.81% std error). (c) Redis Streams (XADD / XREADGROUP with ACKs).',
      },
    ],
    interviewConnection: {
      summary: 'Connects every core building block across Senior/Staff system design interviews.',
      qbankSubjects: ['high-level-design', 'distributed-systems', 'web-backend'],
      commonPrompts: [
        'Compare Round Robin, Least Connections, P2C, and Consistent Hashing.',
        'How do you mitigate a hot key in Redis Cluster and prevent cache stampedes?',
      ],
      followUps: ['How does Redis Sentinel differ from Redis Cluster?', 'When does XFetch probabilistic early expiry beat locking?'],
    },
    furtherLearning: [
      { title: 'Cloud Service Models (IaaS, PaaS, SaaS), Regions, AZs and Compute', reason: 'Deploy these scalable layers across real cloud fault domains.', lessonId: 'LES-102' },
    ],
    references: [
      { title: 'Redis Documentation: Data Types & Cluster Spec', url: 'https://redis.io/docs/latest/develop/data-types/', kind: 'doc', note: 'Strings, Hashes, Sorted Sets, HyperLogLogs, and Streams.' },
      { title: 'The Power of Two Choices in Randomized Load Balancing', url: 'https://www.eecs.harvard.edu/~michaelm/postscripts/tpds2001.pdf', kind: 'paper', note: 'Theoretical foundation of P2C load balancing.' },
    ],
  },
];
