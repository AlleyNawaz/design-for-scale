import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const DISTRIBUTED_CORE_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-087',
    domainId: 'DOM-13',
    courseId: 'CRS-21',
    moduleId: 'MOD-21-01',
    lessonType: 'distributed',
    difficulty: 'Intermediate',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-070', 'LES-063'],
    relatedLessonIds: ['LES-088', 'LES-095'],
    prevLessonId: 'LES-086',
    nextLessonId: 'LES-088',
    tags: ['distributed-systems', 'partial-failure', 'timeouts', 'retries', 'backoff', 'jitter', 'idempotency'],
    title: 'Fallacies of Distributed Computing, Partial Failures and Timeouts',
    summary: 'Handle unreliable networks honestly: partial failures, ambiguous timeouts, bounded retries with exponential backoff + jitter, and mandatory idempotency keys.',
    outcomePreview: 'You will distinguish "failed" from "unknown outcome", compute retry storms, and implement safe backoff + jitter.',
    whyItMatters: 'On one computer, a call succeeds or crashes. Over a network, a request can execute on the remote database while the ACK packet drops: retrying blindly double-charges the customer.',
    learningObjectives: [
      'Identify the classic Fallacies of Distributed Computing (reliable network, zero latency, infinite bandwidth, constant topology).',
      'Explain why an HTTP/RPC timeout means UNKNOWN outcome (possibly already committed!) rather than failure.',
      'Combine bounded timeouts, exponential backoff with full jitter, and idempotency keys to stop retry storms.',
    ],
    prerequisiteReview: [
      { concept: 'TCP Retransmission & Latency', recap: 'Packets drop, reorder, and stall unpredictably across routers.', lessonId: 'LES-070' },
    ],
    coreExplanation: {
      intuition: 'Mailing a check and never hearing back does not prove the bank rejected it: maybe the letter got lost on the way home. Writing a second check without checking the ledger risks paying twice.',
      definition: 'Partial failure occurs when some nodes or links fail while others stay healthy. Distributed systems use explicit timeouts (bound waiting), exponential backoff + random jitter (spread retry spikes), and idempotency keys (make duplicate retries produce the exact same single side effect).',
      keyTerms: [
        { term: 'Partial Failure', meaning: 'Remote request may have never arrived, crashed mid-execution, or succeeded with a dropped response.' },
        { term: 'Retry Storm', meaning: 'Unjittered simultaneous retries multiply traffic 3x-10x against an already overloaded database, turning a hiccup into a full outage.' },
        { term: 'Full Jitter', meaning: 'Choosing sleep = random(0, min(cap, base * 2^attempt)) so colliding clients desynchronize cleanly.' },
      ],
      mechanics: [
        'Never leave HTTP or DB client timeouts at infinity: stalled sockets drain connection pools and hang upstream services silently.',
        'Only retry idempotent operations (GET, PUT, or POST protected by an Idempotency-Key unique constraint) on transient 429/502/503/504 errors: never blindly retry 400 validation bugs.',
        'A timeout means the outcome is unknown. The remote side may have committed the write after the client gave up. Safe retries need a timeout, a retry budget, jitter, and an idempotency key.',
      ],
      internalSteps: [
        'Set connect and read timeouts explicitly on every outbound call.',
        'Attach an Idempotency-Key on mutating requests across unreliable links.',
        'Retry max 2-3 times using exponential backoff + full jitter and retry budgets.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les087-ambig',
        kind: 'sequence',
        title: 'Ambiguous timeout: request succeeded but response vanished',
        caption: 'Client cannot tell dropped ACK apart from server crash without an idempotency key.',
        explanation: 'Retrying with the same key returns the cached receipt instead of double-charging.',
        messages: [
          { from: 'Client', to: 'PaymentAPI', label: 'POST /charge (key=k9)' },
          { from: 'PaymentAPI', to: 'DB', label: 'COMMIT charge=50 (stored k9)' },
          { from: 'PaymentAPI', to: 'Client', label: '200 OK [PACKET LOST]', note: 'Timeout!' },
          { from: 'Client', to: 'PaymentAPI', label: 'RETRY POST /charge (key=k9) -> returns original 200' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Preventing a 3-layer retry explosion',
        scenario: 'Frontend retries 3x -> API Gateway retries 3x -> OrderService retries 3x during a 2-second DB blip.',
        steps: [
          '1 user click turns into 3 x 3 x 3 = 27 DB requests (a 27x amplification storm!).',
          'Fix: retry at ONE layer only with a tight retry budget (e.g., max 10% extra retry traffic) + circuit breaker.',
        ],
        conclusion: 'Layered retries amplify small hiccups into cascading total outages.',
      },
    ],
    codeExamples: [
      {
        title: 'Deterministic exponential backoff + jitter bounds check',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function backoffDelayMs(attempt, baseMs = 100, capMs = 2000, rand = Math.random) {
  const ceiling = Math.min(capMs, baseMs * 2 ** attempt);
  return Math.floor(rand() * ceiling);
}
const sample = [0, 1, 2, 3, 4].map((a) => backoffDelayMs(a, 100, 1000, () => 0.75));
console.log('delays ms (rand=0.75):', sample.join(', '));`,
        explanation: [
          'Doubling ceiling up to capMs spaces retries rapidly away from a struggling dependency.',
          'Multiplying by rand() spreads thousands of concurrent clients evenly across the window.',
        ],
        expectedOutput: `delays ms (rand=0.75): 75, 150, 300, 600, 750`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Foundational defensive habit for every microservice and database driver.',
      realSystems: [
        { system: 'Stripe Idempotency-Key Header', howUsed: 'Stores request key + final response so safe retries never duplicate charges.' },
        { system: 'AWS Architecture Backoff Guidance', howUsed: 'Recommends full jitter over fixed retry intervals to cut downstream contention spikes.' },
      ],
    },
    tradeoffs: {
      benefits: ['Stops cascading retry storms and duplicate financial writes.'],
      costsAndLimits: ['Idempotency storage requires TTL cleanup and request-payload hash verification.'],
      whenToUse: ['Every outbound RPC, DB retry, and webhook consumer.'],
      whenNotToUse: ['Never retry non-idempotent side effects without deduplication keys.'],
      alternatives: [
        { option: 'Async Queue + DLQ', strengths: 'Decouples slow retries from user HTTP threads', weaknesses: 'Eventual completion UX', bestFor: 'Webhooks and email delivery' },
      ],
    },
    commonMistakes: [
      { mistake: 'Treating a network timeout as proof that the remote write did NOT commit.', whyItHappens: 'Thinking in local function calls.', howToAvoid: 'Always guard mutating retries with idempotency keys.' },
      { mistake: 'Adding retries at every layer (browser, proxy, service, SDK).', whyItHappens: 'Good local intentions multiplying globally.', howToAvoid: 'Define one explicit retry owner per request hop.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'If 3 layers each retry a failed call 3 times independently, how many total attempts can 1 user request generate?',
        options: ['3', '9', '27', '1'],
        correctIndex: 2,
        explanation: 'Multiplicative retries (3 * 3 * 3 = 27) crush already-saturated downstream databases.',
      },
      {
        id: 'q2',
        question: 'Why add random jitter to exponential backoff?',
        options: ['To make each retry wait the same fixed interval', 'To break synchronized waves of retrying clients colliding at the exact same millisecond', 'To increase the retry count until the downstream service recovers', 'To skip timeouts when the first attempt fails'],
        correctIndex: 1,
        explanation: 'Full jitter spreads load smoothly across time instead of creating thundering herds.',
      },
    ],
    exercises: [
      {
        id: 'ex-les087-1',
        title: 'Handle an idempotency payload mismatch',
        prompt: 'A client sends POST /charge with key="abc" and amount=100, times out, and retries key="abc" with amount=200. What must the server return?',
        requirements: ['Protect financial accuracy.', 'Explain HTTP status code choice.'],
        hints: ['Store SHA-256 hash of request body alongside key.'],
        evaluationCriteria: ['Rejects conflicting payload with 409/422 instead of returning wrong cached receipt.'],
        solution: 'Compare the incoming request hash against the stored hash for key="abc". On mismatch, return HTTP 409 Conflict (or 422) rather than silently returning the $100 receipt for a $200 request.',
      },
    ],
    interviewConnection: {
      summary: 'Frequently tested across backend API, reliability, and distributed system interviews.',
      qbankSubjects: ['distributed-systems', 'api-design', 'sre'],
      commonPrompts: [
        'Explain why timeouts produce ambiguous outcomes and how idempotency solves them.',
        'How do you prevent retry storms during a partial database outage?',
      ],
      followUps: ['What happens if the server crashes before storing the idempotency row?', 'How does deadline propagation cut wasted work?'],
    },
    furtherLearning: [
      { title: 'Leader-Follower, Multi-Leader and Leaderless Replication with Quorums', reason: 'Keep data available across multiple nodes cleanly.', lessonId: 'LES-088' },
    ],
    references: [
      { title: 'AWS Architecture Blog: Exponential Backoff And Jitter', url: 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/', kind: 'guide', note: 'Empirical comparison of unjittered vs full-jitter retries.' },
      { title: 'Stripe API Docs: Idempotent Requests', url: 'https://docs.stripe.com/api/idempotent_requests', kind: 'doc', note: 'Production semantics for safe mutating HTTP retries.' },
    ],
  },
  {
    id: 'LES-088',
    domainId: 'DOM-13',
    courseId: 'CRS-21',
    moduleId: 'MOD-21-01',
    lessonType: 'distributed',
    difficulty: 'Advanced',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-087', 'LES-063'],
    relatedLessonIds: ['LES-089', 'LES-092'],
    prevLessonId: 'LES-087',
    nextLessonId: 'LES-089',
    tags: ['replication', 'leader-follower', 'multi-leader', 'leaderless', 'quorum', 'sloppy-quorum', 'split-brain'],
    title: 'Leader-Follower, Multi-Leader and Leaderless Replication with Quorums',
    summary: 'Compare single-leader (sync/semi-sync/async), multi-leader, and Dynamo-style leaderless replication (W + R > N), replication lag anomalies, read-your-writes, failover, and split-brain.',
    outcomePreview: 'You will compute quorum overlaps, fix stale read-after-write bugs, and explain why split-brain corrupts dual primaries.',
    whyItMatters: 'Keeping copies of data across machines gives fault tolerance and read scale, yet creates lag, stale reads, lost writes on async failover, and conflicting updates.',
    learningObjectives: [
      'Compare synchronous, semi-synchronous, and asynchronous leader-follower replication across latency vs zero-data-loss trade-offs.',
      'Fix Read-Your-Writes, Monotonic Reads, and Consistent Prefix anomalies under async replication lag.',
      'Calculate strict Dynamo quorum intersection (W + R > N) and explain multi-leader conflict resolution hazards.',
    ],
    prerequisiteReview: [
      { concept: 'Read Replicas & Pooling', recap: 'Read replicas offload SELECT queries yet lag behind primary WAL commits.', lessonId: 'LES-063' },
    ],
    coreExplanation: {
      intuition: 'Imagine 5 librarians copying updates to a shared catalog (N=5). If every update writes to 3 binders (W=3) and every lookup checks 3 binders (R=3), at least one binder MUST hold the newest page because 3 + 3 > 5.',
      definition: 'Leader-follower funnels writes through one primary node replicating logs to followers. Multi-leader accepts writes in multiple regions (requiring conflict resolution). Leaderless (Dynamo/Cassandra) sends reads/writes directly to multiple replicas, enforcing overlap via W + R > N with read repair and anti-entropy Merkle trees.',
      keyTerms: [
        { term: 'Read-Your-Writes', meaning: 'A user updating their profile immediately sees their own change (solved by routing that user to primary for N seconds or comparing LSN/version).' },
        { term: 'Monotonic Reads', meaning: 'A user never sees time jump backwards when two consecutive GETs hit a fresh replica then a lagging replica (sticky session routing helps).' },
        { term: 'Split-Brain', meaning: 'Two partitioned nodes both believe they are Primary and accept conflicting writes simultaneously: solved via consensus fencing/STONITH.' },
      ],
      mechanics: [
        'Replication means keeping more than one copy of the same data on different machines. The copies exist so a machine can fail, and so reads can be served from more than one place.',
        'Leader-follower replication sends writes to one primary. Followers apply the primary log. Asynchronous replication acknowledges the client after the primary commits, so a crash can lose the newest writes. Synchronous replication waits for a configured set of standbys, not automatically for every replica in the fleet. One dead synchronous standby can stall writes until the operator changes that set.',
        'Semi-synchronous modes wait for at least one standby acknowledgement. That reduces data-loss risk compared with pure async, and it still depends on the exact product setting. PostgreSQL remote_apply and MySQL semi-sync are examples, not universal defaults.',
        'Even with W + R > N, a read can still be stale if a write only reached some replicas, if sloppy quorums or hinted handoff were used, or if last-write-wins used skewed clocks. Quorum overlap is a teaching model for strict replica sets, not a guarantee of linearizability.',
      ],
      internalSteps: [
        'Identify whether write path demands single-leader ACID or multi-region low latency.',
        'Pick replication lag UX mitigations (LSN pin, primary read-after-write window).',
        'Protect failover with quorum fencing so partitioned old leaders cannot accept writes.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les088-modes',
        kind: 'comparison',
        title: 'Three core replication topologies',
        caption: 'Multi-leader and leaderless trade conflict-resolution complexity for write availability.',
        explanation: 'Default to single-leader semi-sync unless multi-region write latency or partition tolerance forces otherwise.',
        table: {
          headers: ['Topology', 'Write Path', 'Conflict Handling', 'Best Fit'],
          rows: [
            ['Single-Leader', '1 primary -> followers', 'Zero write conflicts (single order)', 'Classic OLTP (PostgreSQL, MySQL)'],
            ['Multi-Leader', 'Multiple regional leaders', 'Hard (CRDTs, LWW, merge)', 'Multi-DC local writes, offline sync'],
            ['Leaderless (N/W/R)', 'Coordinator writes W replicas', 'Version vectors / LWW / read repair', 'High-availability KV (Cassandra, Dynamo)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Checking strict quorum overlap for N=5',
        scenario: 'Cluster has N=5 replicas. Compare (W=3, R=3) vs (W=2, R=2).',
        steps: [
          'W=3, R=3: 3 + 3 = 6 > 5 -> guaranteed at least 1 overlapping replica holds latest version.',
          'W=2, R=2: 2 + 2 = 4 <= 5 -> read can hit 2 completely stale replicas missing the write!',
          'Read-heavy option: W=4, R=2 (4 + 2 > 5) keeps reads fast while paying higher write wait.',
        ],
        conclusion: 'W + R > N guarantees overlap under healthy strict quorums without sloppy handoff.',
      },
    ],
    codeExamples: [
      {
        title: 'Quorum intersection verifier & staleness simulator in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function checkQuorum(n, w, r) {
  const overlap = w + r - n;
  return { n, w, r, strictOverlap: overlap >= 1, minOverlapNodes: Math.max(0, overlap) };
}
console.log('N=5 W=3 R=3:', JSON.stringify(checkQuorum(5, 3, 3)));
console.log('N=5 W=4 R=2:', JSON.stringify(checkQuorum(5, 4, 2)));
console.log('N=5 W=2 R=2:', JSON.stringify(checkQuorum(5, 2, 2)));`,
        explanation: [
          'Pigeonhole principle guarantees overlap >= W + R - N whenever read and write sets target the same N replicas.',
        ],
        expectedOutput: `N=5 W=3 R=3: {"n":5,"w":3,"r":3,"strictOverlap":true,"minOverlapNodes":1}
N=5 W=4 R=2: {"n":5,"w":4,"r":2,"strictOverlap":true,"minOverlapNodes":1}
N=5 W=2 R=2: {"n":5,"w":2,"r":2,"strictOverlap":false,"minOverlapNodes":0}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Directly powers PostgreSQL streaming replication, MySQL Group Replication, Cassandra, and DynamoDB.',
      realSystems: [
        { system: 'PostgreSQL Synchronous Standby', howUsed: 'synchronous_commit = remote_apply waits for 1 standby replay before ACK.' },
        { system: 'Cassandra LOCAL_QUORUM', howUsed: 'Gets low-latency DC-local quorum durability without slow cross-ocean RTTs.' },
      ],
    },
    tradeoffs: {
      benefits: ['High availability on single-node crash plus scalable read traffic.'],
      costsAndLimits: ['Async failover can silently lose acknowledged recent writes; LWW can silently drop concurrent updates using skewed wall clocks.'],
      whenToUse: ['Always replicate production primaries across at least 2-3 availability zones.'],
      whenNotToUse: ['Never promote a lagging standby blindly without fencing the old primary.'],
      alternatives: [
        { option: 'Consensus-backed replication (Raft)', strengths: 'Formal split-brain safety', weaknesses: 'Cross-region quorum RTT on every write', bestFor: 'Authoritative state and metadata' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using Last-Write-Wins (LWW) with unsynchronized server timestamps.', whyItHappens: 'Assuming NTP clocks agree perfectly.', howToAvoid: 'Use logical/hybrid clocks or CRDTs/version vectors for concurrent conflict detection.' },
      { mistake: 'Routing a user straight to a lagging replica right after POST /profile.', whyItHappens: 'Forgetting read-your-writes consistency.', howToAvoid: 'Pin reads to primary briefly after mutations or track client minimum LSN.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'With N=3 replicas, which (W, R) setting violates strict quorum overlap?',
        options: ['W=2, R=2', 'W=3, R=1', 'W=1, R=3', 'W=1, R=2'],
        correctIndex: 3,
        explanation: '1 + 2 = 3 is NOT strictly greater than N=3, so read and write sets can be completely disjoint.',
      },
      {
        id: 'q2',
        question: 'What happens in a Split-Brain incident?',
        options: ['A lagging follower is reported as split-brain even while one primary still owns writes', 'Two isolated nodes both act as Primary and accept divergent writes simultaneously', 'The cluster elects a new primary and every write during the election is rejected', 'Replicas become read-only, so reads fail but writes stay consistent'],
        correctIndex: 1,
        explanation: 'Fencing and majority quorums prevent dual primaries during network partitions.',
      },
    ],
    exercises: [
      {
        id: 'ex-les088-1',
        title: 'Choose (N, W, R) for a shopping cart vs session counter',
        prompt: 'Compare ideal (N=3) quorum settings for (a) authoritative wallet balance vs (b) fast best-effort view counter.',
        requirements: ['Justify latency vs staleness trade-off.'],
        hints: ['W+R>N vs W=1 R=1.'],
        evaluationCriteria: ['Correct quorum math and clear consistency rationale.'],
        solution: '(a) Wallet: single-leader/consensus or strict W=2, R=2 (prefer PostgreSQL/Raft ACID). (b) Best-effort view counter: async batched W=1, R=1 for minimal latency where slight staleness is harmless.',
      },
    ],
    interviewConnection: {
      summary: 'Top-tier interview question inside every distributed data system design.',
      qbankSubjects: ['distributed-systems', 'dbms-sql', 'high-level-design'],
      commonPrompts: [
        'Explain replication lag anomalies (read-your-writes, monotonic reads) and how to fix each.',
        'Why is W + R > N sometimes still not enough for linearizability?',
      ],
      followUps: ['How do sloppy quorums and hinted handoff affect reads?', 'How do Merkle trees speed up anti-entropy repair?'],
    },
    furtherLearning: [
      { title: 'Consistency Models, CAP Theorem and PACELC Trade-Offs', reason: 'Replace oversimplified CAP slogans with precise consistency models.', lessonId: 'LES-089' },
    ],
    references: [
      { title: 'Dynamo Paper (DeCandia et al., 2007)', url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf', kind: 'paper', note: 'Original paper defining sloppy quorums, vector clocks, and hinted handoff.' },
      { title: 'PostgreSQL 17 Documentation: Streaming Replication', url: 'https://www.postgresql.org/docs/current/warm-standby.html', kind: 'doc', note: 'Sync/async standby modes and failover notes.' },
    ],
  },
  {
    id: 'LES-089',
    domainId: 'DOM-13',
    courseId: 'CRS-21',
    moduleId: 'MOD-21-01',
    lessonType: 'distributed',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-088'],
    relatedLessonIds: ['LES-091', 'LES-092'],
    prevLessonId: 'LES-088',
    nextLessonId: 'LES-090',
    tags: ['cap-theorem', 'pacelc', 'linearizability', 'eventual-consistency', 'causal-consistency'],
    title: 'Consistency Models, CAP Theorem and PACELC Trade-Offs',
    summary: 'Move beyond simplistic "pick 2 of 3" CAP myths: distinguish linearizability, sequential, causal, and eventual consistency, and reason accurately with PACELC during normal healthy operation.',
    outcomePreview: 'You will explain why partitions are NOT optional, why "CA" distributed databases cannot exist across WANs, and classify real systems using PACELC.',
    whyItMatters: 'Quoting "pick 2 of 3 in CAP" immediately signals surface-level knowledge. Real systems experience partitions rarely and spend 99.9% of time trading Latency vs Consistency (PACELC).',
    learningObjectives: [
      'State CAP precisely (only during a network partition P, choose linearizable Consistency C or 100% Availability A).',
      'Apply PACELC (if Partition -> A vs C; Else -> Latency L vs Consistency C) to real databases.',
      'Compare Linearizability, Sequential, Causal, and Eventual consistency with concrete examples.',
    ],
    prerequisiteReview: [
      { concept: 'Quorums & Replication', recap: 'Cross-node replication forces explicit trade-offs when links drop or lag.', lessonId: 'LES-088' },
    ],
    coreExplanation: {
      intuition: 'CAP is like deciding what two separated bank branches do when the phone line snaps: pause withdrawals until the line returns (CP), or keep serving locally and reconcile overdrafts later (AP). PACELC adds the everyday question: when the phone line works fine, do you call headquarters on every coffee purchase (PC/EC) or answer fast locally (PA/EL)?',
      definition: 'Linearizability makes distributed data behave like one single atomic copy ordered by real time. Causal consistency preserves cause-and-effect order (comment appears after the post it replies to). Eventual consistency promises replicas converge once writes stop. PACELC extends CAP by capturing normal-operation latency vs consistency trade-offs.',
      keyTerms: [
        { term: 'CAP Precision', meaning: 'P (network partitions) inevitably happen across machines. Thus the real CAP choice during a partition is CP (reject/block minority side) vs AP (serve potentially stale data).' },
        { term: 'PACELC', meaning: 'If P then A or C; Else (no partition!) choose Latency (L) or Consistency (C).' },
        { term: 'Linearizability vs Serializability', meaning: 'Linearizability is recency on single objects across real time; Serializability is transaction isolation across multiple objects (strict serializability = both).' },
      ],
      mechanics: [
        'Consistency here means what a reader is allowed to observe after writes. Linearizability makes a single object behave like one atomic copy ordered by real time. Eventual consistency only promises that replicas converge after writes stop. Causal consistency keeps cause and effect, such as a reply appearing after the post it answers.',
        'CAP applies during a network partition: the system must choose between refusing some requests to keep linearizable consistency, or answering from the reachable side with possibly stale data. Partition tolerance is not optional across machines, so "pick two of three" is the wrong classroom slogan.',
        'PACELC adds the everyday case. When the network is healthy, the system still trades latency against consistency. A local stale read is faster than a cross-region quorum.',
        'Default labels are simplifications. Cassandra can be tuned from ONE to QUORUM. MongoDB majority reads and writes are configurable. Spanner and CockroachDB pay coordination latency for stronger defaults. Always name the actual setting, not only the product name.',
        'Single-node PostgreSQL is not a distributed CA system. It avoids multi-node partitions by running on one host, and that host is then a single point of failure.',
      ],
      internalSteps: [
        'Define business cost of stale read vs rejected write for EACH endpoint (not one global label).',
        'Evaluate normal-state latency budget (PACELC "Else" clause).',
        'Document consistency expectations clearly inside API contracts.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les089-pacelc',
        kind: 'comparison',
        title: 'PACELC classification of well-known systems (default configs)',
        caption: 'Most everyday engineering decisions happen in the "Else: Latency vs Consistency" half.',
        explanation: 'Many systems allow tuning consistency per query (e.g., Cassandra QUORUM vs ONE).',
        table: {
          headers: ['System (Default)', 'During Partition (P)', 'Normal Operation (E)', 'Typical Fit'],
          rows: [
            ['Spanner / CockroachDB / etcd', 'C (reject minority)', 'C (sync quorum RTT)', 'Balances, locks, leases, metadata'],
            ['Cassandra (ONE)', 'A (keep serving)', 'L (fast local)', 'Metrics, feeds, high-avail KV'],
            ['DynamoDB (default read)', 'A / configurable', 'L (eventual) or C (strong)', 'Flexible web/mobile backends'],
            ['PostgreSQL Single Primary', 'Single node (no P)', 'Local ACID', 'Core OLTP under single-node ceiling'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why a user sees a reply BEFORE the parent post under eventual consistency',
        scenario: 'Alice posts "Where is lunch?" (replicated slowly); Bob replies "At the cafe!" (replicated fast).',
        steps: [
          'Eventual consistency allows Bob reply to reach Carol before Alice question.',
          'Causal consistency tracks a happens-before dependency token so Carol UI waits to display the reply until the parent post arrives.',
        ],
        conclusion: 'Causal consistency fixes baffling out-of-order threads without paying global linearizable RTTs.',
      },
    ],
    codeExamples: [
      {
        title: 'Checking Linearizability vs Eventual stale-read window in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function evaluateConsistency(staleReadAllowed, partitionRejectAllowed) {
  if (!partitionRejectAllowed && !staleReadAllowed) {
    return 'Impossible during network partition (CAP theorem)';
  }
  if (!staleReadAllowed) return 'PC/EC (Linearizable / strongly consistent)';
  return 'PA/EL (Available / lower latency, must reconcile stale reads)';
}
console.log('ledger:', evaluateConsistency(false, true));
console.log('feed:', evaluateConsistency(true, false));
console.log('magic:', evaluateConsistency(false, false));`,
        explanation: [
          'Asking for zero stale reads AND 100% uptime during a partition violates CAP.',
          'Real architectures split endpoints: strict PC/EC for ledger debits, fast PA/EL for social feed views.',
        ],
        expectedOutput: `ledger: PC/EC (Linearizable / strongly consistent)
feed: PA/EL (Available / lower latency, must reconcile stale reads)
magic: Impossible during network partition (CAP theorem)`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Prevents unrealistic SLA promises inside design docs and system design interviews.',
      realSystems: [
        { system: 'etcd / ZooKeeper', howUsed: 'Chooses PC/EC intentionally because split-brain locks or stale leader metadata corrupt the whole cluster.' },
        { system: 'DNS Caching', howUsed: 'Chooses PA/EL intentionally because fast availability beats instant propagation of IP changes.' },
      ],
    },
    tradeoffs: {
      benefits: ['Honest business alignment per endpoint between freshness and uptime.'],
      costsAndLimits: ['Strict linearizability across continents incurs irreducible speed-of-light RTT delay.'],
      whenToUse: ['Apply PC/EC to inventory deductions, account balances, and unique usernames; PA/EL to likes, caches, and search feeds.'],
      whenNotToUse: ['Do not say "CAP means pick 2 of 3" without explaining network partitions and PACELC.'],
      alternatives: [
        { option: 'Causal consistency', strengths: 'Preserves reply/dependency order without global lock', weaknesses: 'Slightly larger metadata headers', bestFor: 'Chat threads and collaborative feeds' },
      ],
    },
    commonMistakes: [
      { mistake: 'Claiming "we chose CA so we are safe."', whyItHappens: 'Misreading CAP slides.', howToAvoid: 'Networks partition in production; decide explicitly between CP and AP behavior.' },
      { mistake: 'Confusing Transaction Serializability with single-key Linearizability.', whyItHappens: 'Both get called "strong consistency".', howToAvoid: 'Name the exact property you need (recency vs multi-row isolation).' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What does the "ELC" part of PACELC describe?',
        options: ['Encryption length checks', 'When there is NO partition (Else), the trade-off between Latency and Consistency', 'Event loop cleanup', 'Elastic load balancing'],
        correctIndex: 1,
        explanation: 'PACELC captures everyday normal-operation RTT costs that plain CAP ignores.',
      },
      {
        id: 'q2',
        question: 'Why does a distributed bank balance favor PC/EC over PA/EL?',
        options: ['Serving writes on both sides of a split is safe if each side logs locally', 'Preventing double-spends matters more than serving writes during an isolated network split', 'Eventual consistency is enough because balances can be repaired after the partition heals', 'A bank should prefer availability because a rejected transfer can always be retried later'],
        correctIndex: 1,
        explanation: 'Accepting uncoordinated writes on both sides of a partition risks violating non-negative balance invariants.',
      },
    ],
    exercises: [
      {
        id: 'ex-les089-1',
        title: 'Classify 3 product endpoints by consistency requirement',
        prompt: 'Assign Linearizable, Causal, or Eventual consistency to: (1) coupon redemption max-1-use, (2) nested comment reply ordering, (3) total video view count.',
        requirements: ['Justify failure behavior during a partition for each.'],
        hints: ['Check cost of temporary stale value vs rejecting request.'],
        evaluationCriteria: ['Matched model and honest partition trade-off per endpoint.'],
        solution: '(1) Coupon redemption = Linearizable / CP (never allow double use). (2) Comment threads = Causal (replies never render before parent). (3) View count = Eventual / AP (high availability, merge deltas asynchronously).',
      },
    ],
    interviewConnection: {
      summary: 'A classic differentiator separating textbook answers from principal-level reasoning.',
      qbankSubjects: ['distributed-systems', 'high-level-design'],
      commonPrompts: [
        'Why is "CAP means pick 2 of 3" misleading in real production systems?',
        'Explain Linearizability vs Serializability vs Causal Consistency.',
      ],
      followUps: ['How does a quorum read guarantee linearizability?', 'What is the speed-of-light penalty across US-East to EU-West?'],
    },
    furtherLearning: [
      { title: 'Consistent Hashing, Partition Rebalancing and Virtual Nodes', reason: 'Distribute partitioned keys evenly with minimal movement on node changes.', lessonId: 'LES-090' },
    ],
    references: [
      { title: 'Martin Kleppmann: Please stop calling databases CP or AP', url: 'https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html', kind: 'guide', note: 'Clear critique unpacking real-world subtleties behind CAP labels.' },
      { title: 'Daniel Abadi: Consistency Tradeoffs in Modern Distributed Database System Design (PACELC)', url: 'https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf', kind: 'paper', note: 'Original PACELC framework paper.' },
    ],
  },
  {
    id: 'LES-090',
    domainId: 'DOM-13',
    courseId: 'CRS-21',
    moduleId: 'MOD-21-01',
    lessonType: 'distributed',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-027', 'LES-088'],
    relatedLessonIds: ['LES-063', 'LES-093'],
    prevLessonId: 'LES-089',
    nextLessonId: 'LES-091',
    tags: ['consistent-hashing', 'virtual-nodes', 'rebalancing', 'partitioning', 'hot-keys'],
    title: 'Consistent Hashing, Partition Rebalancing and Virtual Nodes',
    summary: 'Replace naive hash(key) % N reshuffling with consistent hashing rings and virtual nodes (vnodes) so adding or losing a shard moves only ~K/N keys smoothly.',
    outcomePreview: 'You will build a working consistent-hash ring with virtual nodes and measure exact key remapping fraction vs modulo hashing.',
    whyItMatters: 'With hash(key) % N, losing 1 node in a 10-node cache invalidates nearly 90% of keys at once, unleashing a devastating stampede straight into your database.',
    learningObjectives: [
      'Calculate key movement fraction when changing N under naive modulo hashing vs consistent hashing (~1/N).',
      'Explain why virtual nodes (vnodes) prevent skewed shard sizes and uneven hot-spot placement.',
      'Explain how real clusters balance hot keys (salting, caching, dedicated shards) even on a uniform ring.',
    ],
    prerequisiteReview: [
      { concept: 'Hash Tables & Modulo Indexing', recap: 'Modulo N ties every key location tightly to the exact value of N.', lessonId: 'LES-027' },
    ],
    coreExplanation: {
      intuition: 'Arrange all hash values around a clock face (0 to 2^32 - 1). Place shards on the clock; each key walks clockwise to the first shard it meets. If one shard breaks, only keys between it and its counter-clockwise neighbor move: everyone else stays put.',
      definition: 'Consistent hashing maps both keys and nodes onto a shared circular hash space. Each node owns multiple virtual node (vnode) positions around the ring so statistical variance smooths out and powerful hardware can hold proportionally more vnodes.',
      keyTerms: [
        { term: 'Virtual Nodes (vnodes)', meaning: 'Assigning e.g. 100-200 ring points per physical node so random gaps average out into even load distribution.' },
        { term: 'Key Remapping Fraction', meaning: 'Fraction of keys forced to relocate when adding 1 node: ~1/(N+1) with consistent hashing vs nearly ~N/(N+1) with modulo.' },
        { term: 'Hot Key Limit', meaning: 'Consistent hashing balances KEY COUNT, not celebrity traffic spikes! One viral key still hits one owner unless split/salted or locally cached.' },
      ],
      mechanics: [
        'Replication on a ring: walk clockwise selecting the first N DISTINCT physical nodes (skipping duplicate vnodes owned by the same server so data survives one host crash!).',
        'Lookup speed: keep sorted ring positions in an array and binary search in O(log(N * vnodes)).',
      ],
      internalSteps: [
        'Hash each physical node ID with suffix #0..#v-1 onto the ring and sort.',
        'For any key, hash it and binary-search the first ring entry >= keyHash (wrap to 0).',
        'When scaling capacity, add weighted vnodes so only adjacent ring arcs stream data.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les090-ring',
        kind: 'architecture',
        title: 'Consistent hash ring with clockwise ownership',
        caption: 'Removing Node B reassigns only B arc directly to Node C, sparing A and D keys.',
        explanation: 'Adding virtual nodes prevents one unlucky node from owning half the clock face.',
        items: [
          { label: '0..90 deg', detail: 'Node A (vnodes)', tone: 'ok' },
          { label: '91..180 deg', detail: 'Node B (fails -> C)', tone: 'danger' },
          { label: '181..270 deg', detail: 'Node C (absorbs B arc)', tone: 'accent' },
          { label: '271..360 deg', detail: 'Node D (untouched)', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Comparing key remapping when growing 4 -> 5 nodes',
        scenario: '1,000 cached user profiles spread across 4 nodes; add a 5th node.',
        steps: [
          'Modulo hashing (% 4 -> % 5) remaps roughly ~800 of 1,000 keys (huge cache miss storm!).',
          'Consistent hashing with 64 vnodes/node remaps only ~200 keys (~1/5) smoothly.',
        ],
        conclusion: 'Consistent hashing turns scary topology changes into routine low-impact events.',
      },
    ],
    codeExamples: [
      {
        title: 'Consistent Hash Ring measuring exact remapped keys (4 -> 5 nodes)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `import crypto from 'node:crypto';
const hash32 = (s) => crypto.createHash('sha256').update(s).digest().readUInt32BE(0);

class HashRing {
  points = [];
  constructor(nodes, vnodes = 50) {
    for (const n of nodes) {
      for (let i = 0; i < vnodes; i++) this.points.push({ h: hash32(\`\${n}#\${i}\`), n });
    }
    this.points.sort((a, b) => a.h - b.h);
  }
  get(key) {
    const h = hash32(key);
    let lo = 0, hi = this.points.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.points[mid].h < h) lo = mid + 1;
      else hi = mid;
    }
    return this.points[h > this.points[hi].h ? 0 : lo].n;
  }
}

const r4 = new HashRing(['n1', 'n2', 'n3', 'n4']);
const r5 = new HashRing(['n1', 'n2', 'n3', 'n4', 'n5']);
let movedRing = 0, movedMod = 0;
for (let i = 0; i < 1000; i++) {
  const k = \`user_\${i}\`;
  if (r4.get(k) !== r5.get(k)) movedRing++;
  if ((hash32(k) % 4) !== (hash32(k) % 5)) movedMod++;
}
console.log('moved (consistent ring):', movedRing, '/ 1000 | moved (modulo):', movedMod, '/ 1000');`,
        explanation: [
          'Binary search locates the clockwise owner in O(log(N * vnodes)).',
          'Adding node n5 moves far fewer keys on the ring than naive modulo hashing.',
        ],
        expectedOutput: `moved (consistent ring): 163 / 1000 | moved (modulo): 789 / 1000`,
        executionVerified: true,
        complexity: { time: 'O(log(N * V)) lookup', space: 'O(N * V)' },
      },
    ],
    practicalApplication: {
      summary: 'Backbone of Cassandra token rings, Redis Cluster slots, CDN edge routing, and Envoy load balancers.',
      realSystems: [
        { system: 'Redis Cluster (16,384 hash slots)', howUsed: 'Uses fixed virtual hash slots mapped to primaries for explicit deterministic rebalancing.' },
        { system: 'Apache Cassandra vnodes', howUsed: 'Distributes token ranges automatically and skips duplicate physical hosts during replication.' },
      ],
    },
    tradeoffs: {
      benefits: ['Minimal data movement on node add/remove.', 'Weighted vnodes match heterogeneous server sizes.'],
      costsAndLimits: ['Does NOT stop hot-key traffic spikes targeting one single key.'],
      whenToUse: ['Distributed caches, sharded KV databases, sticky routing pools.'],
      whenNotToUse: ['Do not build a dynamic ring manually when fixed hash slots (e.g., 16,384) offer simpler debugging and explicit migration.'],
      alternatives: [
        { option: 'Rendezvous (Highest Random Weight) Hashing', strengths: 'Zero ring sorting, ultra simple', weaknesses: 'O(N) lookup per key', bestFor: 'Small pools (< 50 nodes)' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using only 1 ring point per physical server.', whyItHappens: 'Skipping vnodes.', howToAvoid: 'Use 50-200 vnodes (or fixed slot table) for even variance.' },
      { mistake: 'Replicating a key to the next 3 vnodes without checking distinct physical hosts.', whyItHappens: 'Forgetting two adjacent vnodes can belong to the same machine.', howToAvoid: 'Walk clockwise skipping vnodes on already-chosen hosts/racks.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why do consistent hash rings add virtual nodes (vnodes) per physical server?',
        options: ['To give every key a dedicated physical replica without hashing', 'To smooth out uneven hash gaps and allow weighting stronger servers', 'To keep each physical server on exactly one ring position', 'To move key ownership only when a node is added, never when load is uneven'],
        correctIndex: 1,
        explanation: 'Multiple ring positions average out random clustering variance across shards.',
      },
      {
        id: 'q2',
        question: 'Does consistent hashing solve a celebrity hot-key receiving 100,000 RPS on ONE key ID?',
        options: ['Yes, automatically splits one key across all servers', 'No, that single key still hashes to one primary owner unless cached locally or key-salted', 'Only with vnodes=2', 'Yes via MD5'],
        correctIndex: 1,
        explanation: 'Consistent hashing balances distinct key counts, not traffic skew on one key.',
      },
    ],
    exercises: [
      {
        id: 'ex-les090-1',
        title: 'Skip duplicate physical hosts when choosing 3 replicas',
        prompt: 'Write the 6-line loop starting from index lo on HashRing.points that returns 3 DISTINCT physical node names wrapping around the ring.',
        requirements: ['Avoid infinite loop if fewer than 3 physical nodes exist.'],
        hints: ['Use a Set and track visited <= points.length.'],
        evaluationCriteria: ['Always returns distinct hosts and terminates safely.'],
        solution: 'const chosen = new Set(); for (let step = 0; step < points.length && chosen.size < 3; step++) { chosen.add(points[(lo + step) % points.length].n); } return [...chosen];',
      },
    ],
    interviewConnection: {
      summary: 'High-frequency question in distributed caching, sharding, and storage design interviews.',
      qbankSubjects: ['distributed-systems', 'high-level-design'],
      commonPrompts: [
        'Explain consistent hashing and why virtual nodes are critical in practice.',
        'How does Redis Cluster fixed-slot mapping differ from a dynamic ring?',
      ],
      followUps: ['How do you prevent losing all 3 replicas when a single rack dies?', 'How do you handle one viral hot key?'],
    },
    furtherLearning: [
      { title: 'Physical Clock Skew, Lamport Timestamps, Vector Clocks and HLC', reason: 'Learn how distributed nodes agree on event ordering without a shared wall clock.', lessonId: 'LES-091' },
    ],
    references: [
      { title: 'Redis Cluster Specification: Hash Slots', url: 'https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/', kind: 'doc', note: 'Practical alternative to dynamic rings using 16,384 explicit slots.' },
      { title: 'Consistent Hashing and Random Trees (Karger et al., 1997)', url: 'https://www.cs.princeton.edu/courses/archive/fall09/cos518/papers/chash.pdf', kind: 'paper', note: 'Original foundational paper on minimal remapping.' },
    ],
  },
];
