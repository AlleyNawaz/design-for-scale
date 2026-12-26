import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const DISTRIBUTED_CONSENSUS_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-091',
    domainId: 'DOM-13',
    courseId: 'CRS-22',
    moduleId: 'MOD-22-01',
    lessonType: 'distributed',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-088', 'LES-089'],
    relatedLessonIds: ['LES-092', 'LES-093'],
    prevLessonId: 'LES-090',
    nextLessonId: 'LES-092',
    tags: ['clocks', 'ntp', 'lamport', 'vector-clocks', 'hlc', 'causal-ordering'],
    title: 'Physical Clock Skew, Lamport Timestamps, Vector Clocks and HLC',
    summary: 'Never trust raw wall clocks for distributed ordering: understand NTP drift/jumps, monotonic clocks, Lamport logical clocks, Vector Clocks for concurrency detection, and Hybrid Logical Clocks (HLC).',
    outcomePreview: 'You will detect concurrent conflicting updates using vector clocks instead of silently losing writes to clock skew.',
    whyItMatters: 'NTP clocks can drift tens of milliseconds or jump backward. Ordering distributed database writes by raw Date.now() silently drops newer updates whenever one server clock runs fast.',
    learningObjectives: [
      'Separate wall-clock time (NTP, can jump backwards) from monotonic clocks (safe for measuring durations).',
      'Compute Lamport timestamps (happens-before) and Vector Clocks (detecting concurrent conflicts).',
      'Explain how Hybrid Logical Clocks (HLC) combine bounded wall-clock correlation with logical causality in CockroachDB/MongoDB.',
    ],
    prerequisiteReview: [
      { concept: 'Causal Consistency', recap: 'Preserving cause-and-effect order avoids impossible reply-before-post anomalies.', lessonId: 'LES-089' },
    ],
    coreExplanation: {
      intuition: 'Two wristwatches in separate rooms never tick identically. Rather than arguing whose watch says 10:00:01, pass a numbered sticky note with every message ("my note is 5, so yours becomes at least 6").',
      definition: 'Lamport clocks assign monotonically increasing integers preserving happens-before (a -> b => L(a) < L(b)), though NOT the reverse. Vector clocks maintain one counter per node so you can tell causal ordering apart from true concurrency. Hybrid Logical Clocks (HLC) pack physical time + small logical counter into one compact timestamp.',
      keyTerms: [
        { term: 'Monotonic vs Wall Clock', meaning: 'Wall clock (UTC) syncs via NTP and can step backwards; monotonic clock (performance.now()) only moves forward for timeouts/durations.' },
        { term: 'Vector Clock Conflict', meaning: 'If neither V1 <= V2 nor V2 <= V1 holds element-wise, the two writes happened concurrently and MUST be merged or flagged.' },
        { term: 'HLC (Hybrid Logical Clock)', meaning: 'Combines physical wall millis with a logical tick counter, staying close to real time while strictly guaranteeing causal ordering.' },
      ],
      mechanics: [
        'Rule for Lamport clock: local event -> L += 1; receive message with timestamp m -> L = max(L, m) + 1.',
        'Watch vector clock size: scales O(N) with writer count (use client/actor IDs cautiously or prune tombstones).',
        'Wall clocks are useful for human time and for expiry windows with slack. They are not a safe total order for concurrent writes. Last-write-wins on skewed clocks can drop a later update from a slower machine.',
      ],
      internalSteps: [
        'Use monotonic clocks exclusively for latency timers, lease expiry checks, and retry waits.',
        'Never rely on raw server UTC timestamps alone for conflict resolution.',
        'Use HLC or consensus log index where compact causal ordering matters.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les091-cmp',
        kind: 'comparison',
        title: 'Comparing distributed clock mechanisms',
        caption: 'Only Vector Clocks distinguish true concurrency from causal order without a coordinator.',
        explanation: 'Google TrueTime uses GPS + atomic clocks to bound uncertainty explicitly.',
        table: {
          headers: ['Clock Type', 'Size', 'Detects Concurrency?', 'Used In'],
          rows: [
            ['Wall Clock (NTP)', '64-bit', 'No (skew drops writes)', 'Display timestamps, rough logs'],
            ['Lamport Clock', '1 integer', 'No (one-way only)', 'Simple causal ordering'],
            ['Vector Clock', 'O(N) vector', 'Yes (exact)', 'Dynamo-style conflict detection'],
            ['HLC', 'Compact struct', 'Ordered close to UTC', 'CockroachDB, MongoDB cluster time'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Detecting a concurrent write conflict with Vector Clocks',
        scenario: 'V1 = {A: 2, B: 1} and V2 = {A: 1, B: 2}.',
        steps: [
          'Compare A: 2 > 1 (V1 ahead). Compare B: 1 < 2 (V2 ahead).',
          'Neither dominates the other -> true concurrent edit!',
          'Return both sibling versions for application merge instead of silently dropping one.',
        ],
        conclusion: 'Vector clocks turn silent data loss into explicit conflict resolution.',
      },
    ],
    codeExamples: [
      {
        title: 'Vector Clock dominance & concurrency detector in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function compareVC(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let aLess = false, bLess = false;
  for (const k of keys) {
    const va = a[k] ?? 0, vb = b[k] ?? 0;
    if (va < vb) aLess = true;
    if (va > vb) bLess = true;
  }
  if (aLess && bLess) return 'CONCURRENT';
  if (aLess) return 'A_BEFORE_B';
  if (bLess) return 'B_BEFORE_A';
  return 'EQUAL';
}

console.log('causal:', compareVC({ A: 1, B: 0 }, { A: 2, B: 1 }));
console.log('conflict:', compareVC({ A: 2, B: 1 }, { A: 1, B: 2 }));`,
        explanation: [
          'Strict dominance means all entries in one clock are <= the other with at least one strictly smaller.',
          'Mixed < and > entries prove neither write knew about the other.',
        ],
        expectedOutput: `causal: A_BEFORE_B
conflict: CONCURRENT`,
        executionVerified: true,
        complexity: { time: 'O(N) actors', space: 'O(N)' },
      },
    ],
    practicalApplication: {
      summary: 'Prevents invisible timeout bugs and silent Last-Write-Wins corruption.',
      realSystems: [
        { system: 'CockroachDB HLC', howUsed: 'Orders distributed transactions safely while keeping timestamp uncertainty bounds small.' },
        { system: 'MongoDB Logical Session Time', howUsed: 'Tracks causal read-your-writes consistency across replica reads.' },
      ],
    },
    tradeoffs: {
      benefits: ['Mathematically sound causality without trusting NTP synchronization.'],
      costsAndLimits: ['Vector clocks grow with active writer IDs if left unpruned.'],
      whenToUse: ['Always use monotonic clocks for elapsed timers; use HLC/vector clocks for multi-leader sync.'],
      whenNotToUse: ['Skip vector clocks on single-leader OLTP databases that already assign a strict WAL/LSN sequence.'],
      alternatives: [
        { option: 'Single-leader sequence / Raft index', strengths: 'Total order in 1 integer', weaknesses: 'Requires leader round trip', bestFor: 'Standard OLTP & consensus stores' },
      ],
    },
    commonMistakes: [
      { mistake: 'Measuring request duration with Date.now() instead of performance.now().', whyItHappens: 'Habitual API choice.', howToAvoid: 'NTP adjustments can make elapsed Date.now() jump negative or spike hours.' },
      { mistake: 'Assuming NTP keeps datacenter nodes synchronized to the exact same millisecond.', whyItHappens: 'Ignoring network jitter and leap-second smearing.', howToAvoid: 'Use logical or hybrid clocks (HLC/Raft index) for ordering and conflict detection.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'If V1 = {A: 2, B: 0} and V2 = {A: 1, B: 1}, how are the two updates related?',
        options: ['V1 happened strictly before V2', 'They are concurrent and conflict', 'V2 deleted V1', 'Equal'],
        correctIndex: 1,
        explanation: 'A is larger in V1 while B is larger in V2, proving concurrent independent updates.',
      },
      {
        id: 'q2',
        question: 'Which clock should you use to measure elapsed timeout durations inside a server?',
        options: ['UTC wall clock', 'Monotonic clock (e.g., performance.now())', 'Client browser clock', 'DNS TTL'],
        correctIndex: 1,
        explanation: 'Monotonic clocks never jump backward during NTP sync or leap seconds.',
      },
    ],
    exercises: [
      {
        id: 'ex-les091-1',
        title: 'Trace Lamport timestamps across 2 nodes',
        prompt: 'Node A starts at 0, does local event e1, sends msg to Node B (starts at 0). Node B does local event e2, receives msg, then does e3. List all 4 Lamport timestamps.',
        requirements: ['Apply L = max(L, msg) + 1 strictly.'],
        hints: ['Send carries e1 timestamp = 1.'],
        evaluationCriteria: ['Exact values for e1, e2, receive, e3.'],
        solution: 'e1 = 1 (sends 1). e2 = 1. Receive at B = max(1, 1) + 1 = 2. e3 = 3.',
      },
    ],
    interviewConnection: {
      summary: 'High-signal question in distributed database internals and Staff interviews.',
      qbankSubjects: ['distributed-systems'],
      commonPrompts: [
        'Why does Last-Write-Wins using wall-clock timestamps lose data silently?',
        'How do Hybrid Logical Clocks improve on both NTP and Lamport timestamps?',
      ],
      followUps: ['How does Google Spanner TrueTime bound clock uncertainty?', 'Why can NTP clocks jump backward?'],
    },
    furtherLearning: [
      { title: 'Consensus with Raft, Paxos Intuition, Leader Election and Split-Brain', reason: 'Learn how nodes elect one authoritative leader safely.', lessonId: 'LES-092' },
    ],
    references: [
      { title: 'Time, Clocks, and the Ordering of Events (Lamport, 1978)', url: 'https://lamport.azurewebsites.net/pubs/time-clocks.pdf', kind: 'paper', note: 'Classic foundational paper of distributed systems.' },
      { title: 'CockroachDB Architecture: Hybrid Logical Clocks', url: 'https://www.cockroachlabs.com/docs/stable/architecture/transaction-layer.html', kind: 'doc', note: 'Practical production use of HLC timestamps.' },
    ],
  },
  {
    id: 'LES-092',
    domainId: 'DOM-13',
    courseId: 'CRS-22',
    moduleId: 'MOD-22-01',
    lessonType: 'distributed',
    difficulty: 'Expert',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-088', 'LES-091'],
    relatedLessonIds: ['LES-093', 'LES-094'],
    prevLessonId: 'LES-091',
    nextLessonId: 'LES-093',
    tags: ['raft', 'paxos', 'consensus', 'leader-election', 'split-brain', 'quorum', 'replicated-log'],
    title: 'Consensus with Raft, Paxos Intuition, Leader Election and Split-Brain',
    summary: 'Understand how Raft (and Paxos intuition) keeps a replicated log strictly consistent across node crashes and partitions using terms, majority votes, randomized election timeouts, and log matching.',
    outcomePreview: 'You will trace Raft leader election, split-vote recovery, and why a partitioned minority leader cannot commit writes.',
    whyItMatters: 'Every reliable coordination system (etcd, Kubernetes, CockroachDB, Kafka KRaft) relies on consensus so clusters survive crashes without ever electing two conflicting leaders.',
    learningObjectives: [
      'Explain Raft terms, Follower/Candidate/Leader roles, and randomized election timeouts preventing endless split votes.',
      'Calculate fault tolerance for odd-sized consensus clusters (2f + 1 nodes tolerate f failures).',
      'Explain why an old partitioned leader cannot commit new entries once isolated on the minority side.',
    ],
    prerequisiteReview: [
      { concept: 'Quorum Overlap', recap: 'Majority quorums guarantee any two elections overlap by at least 1 voter.', lessonId: 'LES-088' },
    ],
    coreExplanation: {
      intuition: 'Imagine a parliament needing > 50% votes to pass laws. If a storm splits 5 members into 2 on an island and 3 on the mainland, the 3 can elect a new leader and keep passing laws; the 2 cannot gather 3 votes so they refuse to commit anything: zero split-brain!',
      definition: 'Consensus enables distributed nodes to agree on an ordered replicated state-machine log despite crashes and network partitions. Raft decomposes consensus into Leader Election (monotonically increasing term + majority vote + up-to-date log check), Log Replication (append -> majority ACK -> commit), and Safety (elections require up-to-date logs).',
      keyTerms: [
        { term: 'Term', meaning: 'Monotonically increasing logical epoch acting as a fencing number; encountering a higher term forces stale leaders to step down immediately.' },
        { term: '2f + 1 Fault Tolerance', meaning: '3 nodes tolerate 1 crash; 5 nodes tolerate 2 crashes; 4 nodes ALSO only tolerate 1 crash (always deploy odd counts!).' },
        { term: 'Paxos vs Raft', meaning: 'Both achieve identical consensus safety over replicated logs; Raft makes log ownership and leader election more explicit and easier to understand/implement.' },
      ],
      mechanics: [
        'Randomized election timeout (e.g., 150-300 ms): prevents all followers from timing out together and splitting votes repeatedly.',
        'Leader never commits an entry until replicated to a majority quorum (and strictly commits entries from its own current term per Raft safety rules).',
        'Consensus gives a replicated log that stays consistent after leader failure, as long as a majority can communicate. A minority partition cannot commit new entries. That is the availability cost of this consistency choice.',
      ],
      internalSteps: [
        'Heartbeat timeout expires -> Follower becomes Candidate, increments term, votes for self, requests votes.',
        'Candidate with up-to-date log earning floor(N/2)+1 votes becomes Leader and sends heartbeats.',
        'Client write appends to Leader log -> replicates to followers -> commits on majority ACK -> applies to state machine.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les092-raft',
        kind: 'state',
        title: 'Raft node role transitions',
        caption: 'Any node seeing a higher term immediately reverts to Follower.',
        explanation: 'Randomized timeouts resolve rare split votes cleanly within a cycle or two.',
        items: [
          { label: 'Follower', detail: 'Passive; waits for heartbeats', tone: 'default' },
          { label: 'Candidate', detail: 'term++ & RequestVote RPC', tone: 'warn' },
          { label: 'Leader', detail: 'Majority won; replicates log', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Why deploying 4 Raft nodes is strictly worse than 3 nodes',
        scenario: 'Ops adds a 4th etcd node expecting better fault tolerance.',
        steps: [
          'Majority of 3 = 2 -> tolerates 1 failure.',
          'Majority of 4 = 3 -> STILL tolerates only 1 failure (losing 2 leaves 2 < 3!).',
          'Adding a 4th node increased quorum write cost and failure probability with ZERO extra fault tolerance.',
        ],
        conclusion: 'Always deploy odd consensus counts: 3 (tolerates 1) or 5 (tolerates 2).',
      },
    ],
    codeExamples: [
      {
        title: 'Consensus cluster quorum & fault-tolerance calculator',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function raftStats(nodes) {
  const quorum = Math.floor(nodes / 2) + 1;
  const maxFailures = nodes - quorum;
  return { nodes, quorum, maxFailures };
}
for (const n of [1, 3, 4, 5, 7]) {
  console.log(JSON.stringify(raftStats(n)));
}`,
        explanation: [
          'Even node counts increase quorum size without adding fault tolerance over N-1.',
        ],
        expectedOutput: `{"nodes":1,"quorum":1,"maxFailures":0}
{"nodes":3,"quorum":2,"maxFailures":1}
{"nodes":4,"quorum":3,"maxFailures":1}
{"nodes":5,"quorum":3,"maxFailures":2}
{"nodes":7,"quorum":4,"maxFailures":3}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Consensus keeps cluster control planes and distributed SQL metadata rock solid.',
      realSystems: [
        { system: 'etcd (Kubernetes)', howUsed: 'Stores all cluster state inside a Raft-replicated log (typically 3 or 5 nodes).' },
        { system: 'Kafka KRaft & CockroachDB Ranges', howUsed: 'Uses Raft groups per metadata log or data shard for automatic failover without ZooKeeper.' },
      ],
    },
    tradeoffs: {
      benefits: ['Proven safety against split-brain and silent log divergence.'],
      costsAndLimits: ['Every write pays majority RTT; scaling past 5-7 nodes per Raft group degrades write latency (use many small Raft groups/ranges instead!).'],
      whenToUse: ['Cluster metadata, leader locks, strongly consistent distributed SQL ranges.'],
      whenNotToUse: ['Do not put huge multi-GB media blobs or 100k EPS raw clickstreams into etcd.'],
      alternatives: [
        { option: 'Async streaming replica', strengths: 'Fast local writes', weaknesses: 'Possible write loss on failover', bestFor: 'Non-critical metrics/read scaling' },
      ],
    },
    commonMistakes: [
      { mistake: 'Deploying 2 or 4 consensus nodes thinking "more nodes = safer".', whyItHappens: 'Forgetting majority math.', howToAvoid: 'Stick to 3 or 5 voters.' },
      { mistake: 'Serving stale reads from a leader without checking lease/ReadIndex.', whyItHappens: 'Assuming a leader still owns the majority right after a GC pause.', howToAvoid: 'Confirm leadership heartbeat quorum (ReadIndex) before answering linearizable reads.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'How many crashed nodes can a 5-node Raft cluster tolerate while continuing to commit writes?',
        options: ['1', '2', '3', '4'],
        correctIndex: 1,
        explanation: 'Majority of 5 is 3 alive voters, so up to 2 failures keep the cluster writable.',
      },
      {
        id: 'q2',
        question: 'Why does Raft randomize follower election timeouts?',
        options: ['To save disk space', 'To break repeated split votes so one Candidate typically wins cleanly', 'To encrypt RPCs', 'To sort SQL rows'],
        correctIndex: 1,
        explanation: 'Staggered timeouts make one follower ask for votes before peers compete simultaneously.',
      },
    ],
    exercises: [
      {
        id: 'ex-les092-1',
        title: 'Trace a 5-node partition (2 vs 3)',
        prompt: 'A 5-node Raft cluster splits into Group A (old Leader + 1 Follower) and Group B (3 Followers). Explain what happens when a client sends a write to Group A vs Group B.',
        requirements: ['Reference majority count = 3 and term fencing.'],
        hints: ['Group A can only reach 2 nodes; Group B reaches 3.'],
        evaluationCriteria: ['Accurate commit/block behavior + clean log reconciliation when healed.'],
        solution: 'Group B elects a new Leader with higher term (majority 3/5) and commits writes safely. Group A cannot reach 3 nodes, so the write stays uncommitted (times out/fails). When healed, Group A sees the higher term, steps down, discards uncommitted entries, and catches up from Group B Leader.',
      },
    ],
    interviewConnection: {
      summary: 'Cornerstone expert topic for distributed databases, Kubernetes, and Staff systems design.',
      qbankSubjects: ['distributed-systems', 'high-level-design'],
      commonPrompts: [
        'Explain how Raft prevents split-brain during a network partition.',
        'Why do Raft systems scale horizontally using many 3-node groups rather than one 50-node group?',
      ],
      followUps: ['How does Pre-Vote prevent disruptive elections from partitioned nodes?', 'What happens on linearizable reads if a leader suffers a long GC pause?'],
    },
    furtherLearning: [
      { title: 'Distributed Locks, Leases, Gossip Protocols and Service Discovery', reason: 'See why distributed locks still fail without fencing tokens.', lessonId: 'LES-093' },
    ],
    references: [
      { title: 'In Search of an Understandable Consensus Algorithm (Raft Paper)', url: 'https://raft.github.io/raft.pdf', kind: 'paper', note: 'Original clear Raft specification.' },
      { title: 'etcd Documentation: Operations & Odd Cluster Sizes', url: 'https://etcd.io/docs/latest/faq/', kind: 'doc', note: 'Real production quorum and failure guidance.' },
    ],
  },
  {
    id: 'LES-093',
    domainId: 'DOM-13',
    courseId: 'CRS-22',
    moduleId: 'MOD-22-01',
    lessonType: 'distributed',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-091', 'LES-092'],
    relatedLessonIds: ['LES-094', 'LES-095'],
    prevLessonId: 'LES-092',
    nextLessonId: 'LES-094',
    tags: ['distributed-locks', 'fencing-tokens', 'leases', 'gossip', 'service-discovery', 'redlock'],
    title: 'Distributed Locks, Leases, Gossip Protocols and Service Discovery',
    summary: 'Spot why naive TTL locks fail under GC pauses, protect storage writes with monotonically increasing fencing tokens, and use gossip protocols cleanly for membership discovery.',
    outcomePreview: 'You will distinguish efficiency locks from correctness locks and guard shared storage with fencing tokens.',
    whyItMatters: 'A 12-second GC pause lets Client A lose its Redis lock, Client B take over, and Client A wake up and overwrite Client B data silently.',
    learningObjectives: [
      'Explain why TTL-based distributed locks alone CANNOT guarantee mutual exclusion during process pauses or clock drift.',
      'Implement monotonically increasing fencing tokens validated by the target database/storage layer.',
      'Explain how gossip protocols spread cluster membership eventually with low network overhead.',
    ],
    prerequisiteReview: [
      { concept: 'Consensus Terms', recap: 'A monotonically increasing token lets storage reject stale owners instantly.', lessonId: 'LES-092' },
    ],
    coreExplanation: {
      intuition: 'A lease badge expires after 10 seconds. If Alice falls asleep in the hallway while Bob gets a newer badge numbered 34, Alice waking up holding badge 33 must be stopped at the vault door itself: the vault remembers "last badge seen was 34, reject 33".',
      definition: 'Distributed locks come in two strengths: efficiency locks (avoid duplicate cron work; occasional overlap is harmless) and correctness locks (prevent data corruption; MUST pair with storage-checked fencing tokens!). Leases are time-bounded locks automatically released on crash. Gossip protocols exchange peer-state digests randomly in O(log N) rounds.',
      keyTerms: [
        { term: 'Fencing Token', meaning: 'Monotonically increasing integer issued with every lock grant; target storage rejects any write presenting a token older than the highest seen.' },
        { term: 'Efficiency vs Correctness Lock', meaning: 'Efficiency (skip duplicate email scrape) can use simple Redis SET NX PX; correctness (bank/file overwrite) needs consensus + fencing.' },
        { term: 'Gossip (Epidemic Protocol)', meaning: 'Each node pings a few random peers periodically, spreading failure/membership info reliably with no central bottleneck.' },
      ],
      mechanics: [
        'Safe Redis lock release uses a Lua check-and-delete script comparing the random caller value so Client A never deletes Client B renewed lock.',
        'Martin Kleppmann Redlock critique: without fencing tokens checked by storage, Redlock (like any wall-clock lease) stays vulnerable to arbitrary GC/VM pauses.',
      ],
      internalSteps: [
        'Ask first: can a UNIQUE constraint or atomic SQL update solve this without a distributed lock?',
        'If using a lock for correctness, issue a monotonic fencing token from Raft/DB sequence.',
        'Have the target DB/storage enforce WHERE last_token < :incoming_token.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les093-fence',
        kind: 'sequence',
        title: 'Fencing token stopping a paused stale lock holder',
        caption: 'Storage rejects Client A write cleanly even though Client A thought it still held the lock.',
        explanation: 'Never rely on client-side TTL alone to prevent stale writes.',
        messages: [
          { from: 'Client A', to: 'LockService', label: 'acquire() -> token 33 [GC PAUSE!]' },
          { from: 'Client B', to: 'LockService', label: 'lease expired -> acquire() -> token 34' },
          { from: 'Client B', to: 'Storage', label: 'write(val=B, token=34) -> OK (max=34)' },
          { from: 'Client A', to: 'Storage', label: 'write(val=A, token=33) -> REJECTED (33 < 34)!' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Guarding shared file writes with fencing tokens',
        scenario: 'Two workers both believe they hold the active report-writer lease.',
        steps: [
          'Lock service issues strictly increasing counter (33, then 34).',
          'Storage checks incoming.token >= currentToken before applying write.',
          'Paused worker carrying 33 fails loudly without clobbering 34 output.',
        ],
        conclusion: 'Correctness lives at the storage guardrail, not in trusting client sleep timers.',
      },
    ],
    codeExamples: [
      {
        title: 'Fencing-token guarded storage adapter in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class FencedStore {
  maxToken = 0;
  value = null;
  write(val, token) {
    if (token < this.maxToken) return { ok: false, error: \`stale_token:\${token}<\${this.maxToken}\` };
    this.maxToken = token;
    this.value = val;
    return { ok: true, maxToken: this.maxToken, value: val };
  }
}
const store = new FencedStore();
console.log('B writes 34:', JSON.stringify(store.write('B', 34)));
console.log('A wakes 33:', JSON.stringify(store.write('A', 33)));`,
        explanation: [
          'Stale Client A arriving late with token 33 cannot overwrite token 34 state.',
        ],
        expectedOutput: `B writes 34: {"ok":true,"maxToken":34,"value":"B"}
A wakes 33: {"ok":false,"error":"stale_token:33<34"}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Protects billing jobs, leader leases, and cluster membership.',
      realSystems: [
        { system: 'PostgreSQL Advisory / Row Locks + UNIQUE Constraints', howUsed: 'Eliminates external lock services altogether whenever state lives in one DB.' },
        { system: 'Cassandra / Consul / Serf Gossip', howUsed: 'Propagates peer membership and liveness states cleanly across large clusters.' },
      ],
    },
    tradeoffs: {
      benefits: ['Mathematically blocks stale-owner clobbering.', 'Gossip avoids single-point monitoring bottlenecks.'],
      costsAndLimits: ['Gossip detects failures eventually (possible brief false positives during slow networks).'],
      whenToUse: ['Use efficiency locks to skip wasted work; fencing tokens whenever correctness matters.'],
      whenNotToUse: ['Do not deploy Redlock for bank transfers when a single SQL UNIQUE constraint or Raft conditional write works.'],
      alternatives: [
        { option: 'DB UNIQUE constraint / CAS', strengths: 'Zero extra lock service', weaknesses: 'Scoped to one database', bestFor: 'Most backend idempotency & deduplication' },
      ],
    },
    commonMistakes: [
      { mistake: 'Deleting a Redis lock with plain DEL key instead of Lua compare-and-delete.', whyItHappens: 'Forgetting lease may have expired before unlock ran.', howToAvoid: 'Compare random owner token atomically before deleting.' },
      { mistake: 'Treating a TTL lock as a correctness guarantee without storage fencing.', whyItHappens: 'Ignoring GC pauses and OS thread stalls.', howToAvoid: 'Validate a monotonically increasing fencing token at the storage layer.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why is a fencing token checked by the STORAGE layer necessary for correctness locks?',
        options: ['It compresses JSON', 'Prevents a paused stale client from overwriting a newer lock holder after waking up', 'Removes network RTT', 'Replaces TLS'],
        correctIndex: 1,
        explanation: 'Client-side TTL assumptions fail under arbitrary GC pauses or VM freezes.',
      },
      {
        id: 'q2',
        question: 'What property makes Gossip protocols scale well across hundreds of nodes?',
        options: ['Every node broadcasts to all N nodes every ms', 'Each node contacts a tiny random subset, spreading state in O(log N) rounds', 'Single central master polls everyone', 'Requires SQL tables'],
        correctIndex: 1,
        explanation: 'Epidemic random fanout keeps per-node bandwidth constant as cluster size grows.',
      },
    ],
    exercises: [
      {
        id: 'ex-les093-1',
        title: 'Classify Redis SET NX PX vs Fencing Token lock',
        prompt: 'Explain which lock suffices for (a) sending a daily digest email without wasteful duplicate CPU runs vs (b) electing the single writer mutating an S3-backed ledger index.',
        requirements: ['Justify failure consequence if two processes briefly overlap.'],
        hints: ['Idempotent email dedup vs irreversible state corruption.'],
        evaluationCriteria: ['Accurate efficiency vs correctness distinction.'],
        solution: '(a) Efficiency lock (Redis SET NX PX + idempotency key on recipient/day) is sufficient. (b) Correctness lock backed by consensus lease (etcd/Raft) + storage-validated fencing token is required.',
      },
    ],
    interviewConnection: {
      summary: 'High-signal Staff systems topic revealing real distributed-systems rigor.',
      qbankSubjects: ['distributed-systems', 'sre'],
      commonPrompts: [
        'Why can a Redis distributed lock fail during a GC pause, and how do fencing tokens fix it?',
        'How does service discovery combine health checks, DNS, or gossip?',
      ],
      followUps: ['How does a safe Redis unlock Lua script work?', 'When do you skip distributed locks in favor of database constraints?'],
    },
    furtherLearning: [
      { title: 'Two-Phase Commit (2PC), Sagas, Outbox Pattern, CQRS and Event Sourcing', reason: 'Coordinate multi-service workflows reliably without holding global locks.', lessonId: 'LES-094' },
    ],
    references: [
      { title: 'Martin Kleppmann: How to do distributed locking', url: 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html', kind: 'guide', note: 'Canonical explanation of fencing tokens and Redlock caveats.' },
      { title: 'Redis Documentation: Distributed Locks', url: 'https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/', kind: 'doc', note: 'Official Lua compare-and-delete guidance.' },
    ],
  },
  {
    id: 'LES-094',
    domainId: 'DOM-13',
    courseId: 'CRS-22',
    moduleId: 'MOD-22-02',
    lessonType: 'distributed',
    difficulty: 'Expert',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-062', 'LES-087', 'LES-092'],
    relatedLessonIds: ['LES-095', 'LES-119', 'LES-120'],
    prevLessonId: 'LES-093',
    nextLessonId: 'LES-095',
    tags: ['2pc', 'saga', 'outbox', 'cdc', 'cqrs', 'event-sourcing', 'distributed-transactions'],
    title: 'Two-Phase Commit (2PC), Sagas, Outbox Pattern, CQRS and Event Sourcing',
    summary: 'Coordinate writes across databases and message brokers safely: compare blocking 2PC, compensating Sagas, Transactional Outbox + CDC (Debezium), CQRS, and Event Sourcing honestly.',
    outcomePreview: 'You will eliminate dual-write bugs using the Transactional Outbox pattern and design idempotent Saga compensations.',
    whyItMatters: 'Writing to PostgreSQL and then calling kafka.publish() is broken by design: if the server crashes between the two lines, the database commits while downstream systems never hear about it.',
    learningObjectives: [
      'Explain Two-Phase Commit (prepare -> commit) and why a coordinator crash leaves participants blocked holding locks.',
      'Design Saga workflows (orchestration vs choreography) with explicit compensating actions and idempotency.',
      'Eliminate dual-write drift completely using Transactional Outbox + Change Data Capture (CDC) + idempotent consumers.',
    ],
    prerequisiteReview: [
      { concept: 'ACID & Single-DB Txns', recap: 'Keep related data inside ONE DB transaction whenever possible before paying distributed-workflow complexity.', lessonId: 'LES-062' },
    ],
    coreExplanation: {
      intuition: 'Booking a flight + hotel + car across 3 companies cannot lock all 3 databases simultaneously while the customer thinks. Instead you confirm each step and prepare a clear refund step (Saga compensation) if step 3 sells out.',
      definition: '2PC coordinates atomic commits across nodes via Prepare (vote + hold locks) and Commit phases, blocking if the coordinator dies mid-protocol. Sagas split work into local transactions with compensating undo actions. Transactional Outbox writes business state + event row inside ONE local ACID transaction, letting a relay/CDC worker publish at-least-once to Kafka/RabbitMQ.',
      keyTerms: [
        { term: 'Dual-Write Bug', meaning: 'Updating DB and publishing to Kafka/Redis in two separate non-atomic calls; crash between them silently desynchronizes systems.' },
        { term: 'Transactional Outbox', meaning: 'Insert domain row AND outbox event row atomically in the SAME SQL commit; a background relay/CDC (e.g., Debezium reading WAL) publishes reliably.' },
        { term: 'Compensating Action', meaning: 'Semantic undo (refundPayment, releaseStock) rather than SQL ROLLBACK, since prior local commits are already visible.' },
      ],
      mechanics: [
        'Outbox delivers AT-LEAST-ONCE (relay may crash after publishing before marking sent!). Therefore every downstream consumer MUST deduplicate by event_id (UNIQUE processed_events table) to achieve effectively-once processing.',
        '2PC still makes sense inside tightly coupled shards managed by one engine (e.g., CockroachDB/Spanner/Postgres internal shards), rarely across independent HTTP microservices.',
        'A saga splits a multi-service workflow into local transactions plus compensating actions. Compensation is not a magic rollback. It is a new business action, and it can fail or be observed by users.',
      ],
      internalSteps: [
        'First ask: can both records live inside one database transaction (Modular Monolith)?',
        'If crossing DB->broker boundary, write state + outbox_events in one local transaction.',
        'CDC/relay publishes with retries; downstream consumer deduplicates event_id atomically.',
        'For multi-service flows, define Saga compensations and idempotency upfront.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les094-outbox',
        kind: 'flowchart',
        title: 'Transactional Outbox + CDC eliminating dual writes',
        caption: 'One ACID commit captures both row update and event reliably.',
        explanation: 'Downstream consumers deduplicate event_id to handle safe at-least-once redelivery.',
        items: [
          { label: 'Single SQL TXN', detail: 'UPDATE orders + INSERT outbox', tone: 'ok' },
          { label: 'CDC / Relay', detail: 'Tail WAL / poll outbox', tone: 'accent' },
          { label: 'Message Broker', detail: 'Kafka / RabbitMQ', tone: 'warn' },
          { label: 'Idempotent Consumer', detail: 'Dedup event_id', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Handling duplicate Outbox delivery safely in Billing',
        scenario: 'Relay publishes OrderSubmitted(evt-77) to Kafka, crashes before updating outbox.sent_at, restarts, and republishes evt-77.',
        steps: [
          'Billing consumer starts a SQL transaction: INSERT INTO processed_events(id) VALUES ("evt-77") ON CONFLICT DO NOTHING.',
          'First delivery inserts row and creates Invoice inside the same transaction.',
          'Duplicate delivery conflicts cleanly (0 rows inserted) and commits no-op, leaving exactly 1 invoice.',
        ],
        conclusion: 'At-least-once transport + atomic consumer deduplication = effectively-once business effect.',
      },
    ],
    codeExamples: [
      {
        title: 'Transactional Outbox + idempotent consumer verified in SQLite 3.54',
        language: 'sql',
        runtimeVersion: 'SQLite 3.54.0',
        dependencies: 'None (sqlite3 CLI)',
        runCommand: 'sqlite3 :memory: < outbox.sql',
        code: `CREATE TABLE orders (id TEXT PRIMARY KEY, status TEXT);
CREATE TABLE outbox (event_id TEXT PRIMARY KEY, payload TEXT, sent INTEGER DEFAULT 0);
CREATE TABLE processed_events (event_id TEXT PRIMARY KEY);
CREATE TABLE invoices (order_id TEXT PRIMARY KEY);

BEGIN;
INSERT INTO orders VALUES ('O-1', 'PAID');
INSERT INTO outbox VALUES ('evt-77', 'O-1', 0);
COMMIT;

-- Consumer processes evt-77 first time:
INSERT OR IGNORE INTO processed_events VALUES ('evt-77');
INSERT INTO invoices SELECT 'O-1' WHERE changes() = 1;

-- Duplicate redelivery of evt-77 becomes safe no-op:
INSERT OR IGNORE INTO processed_events VALUES ('evt-77');
INSERT INTO invoices SELECT 'O-1' WHERE changes() = 1;

SELECT 'invoices:', COUNT(*) FROM invoices;`,
        explanation: [
          'orders and outbox commit atomically together inside one BEGIN...COMMIT transaction.',
          'processed_events PRIMARY KEY + changes() = 1 guarantees duplicate event delivery creates strictly 1 invoice.',
        ],
        expectedOutput: `invoices:|1`,
        executionVerified: true,
        complexity: { time: 'O(1) PK checks', space: 'O(E) dedup rows (apply TTL retention)' },
      },
    ],
    practicalApplication: {
      summary: 'Gold-standard reliability pattern for event-driven microservices and analytics CDC.',
      realSystems: [
        { system: 'Debezium (PostgreSQL/MySQL CDC)', howUsed: 'Tails logical replication/binlog changes directly with zero polling load.' },
        { system: 'Travel & Checkout Sagas', howUsed: 'Reserves flight/hotel/payment independently with explicit compensation steps.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero dual-write drift without blocking global 2PC locks.'],
      costsAndLimits: ['Outbox adds slight publish delay; Sagas expose temporary intermediate states and require careful compensation design.'],
      whenToUse: ['Whenever updating a SQL database AND notifying downstream Kafka/webhooks/search indexes.'],
      whenNotToUse: ['Do not split a single-database transaction into a Saga unnecessarily.'],
      alternatives: [
        { option: 'Single-DB Modular Monolith txn', strengths: 'Instant strong atomicity', weaknesses: 'Single primary scaling ceiling', bestFor: 'Tightly coupled domain rules' },
      ],
    },
    commonMistakes: [
      { mistake: 'Assuming kafka.send() inside a DB transaction makes both atomic.', whyItHappens: 'Forgetting external network sockets do not roll back with SQL.', howToAvoid: 'Use Transactional Outbox + CDC/relay.' },
      { mistake: 'Skipping consumer deduplication when using Outbox.', whyItHappens: 'Misreading at-least-once as exactly-once.', howToAvoid: 'Deduplicate event_id atomically inside the consumer transaction.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does Two-Phase Commit (2PC) struggle across unreliable microservices?',
        options: ['It uses JSON', 'Coordinator crash between Prepare and Commit leaves participants blocked holding locks indefinitely', 'It forbids PostgreSQL', 'It skips logging'],
        correctIndex: 1,
        explanation: '2PC is a blocking protocol holding locks while waiting for coordinator recovery.',
      },
      {
        id: 'q2',
        question: 'What guarantees zero dual-write drift between PostgreSQL and Kafka?',
        options: ['Calling kafka.send() after COMMIT', 'Writing domain row + outbox event in ONE SQL txn and publishing via CDC/relay to idempotent consumers', 'Increasing Kafka partitions', 'Running cron hourly'],
        correctIndex: 1,
        explanation: 'Local ACID atomicity captures both state and intent reliably.',
      },
    ],
    exercises: [
      {
        id: 'ex-les094-1',
        title: 'Design compensating actions for a 3-step Saga',
        prompt: 'Order Saga: (1) Reserve inventory, (2) Charge card, (3) Book courier. Courier API fails permanently. Define the exact compensation sequence and idempotency key strategy.',
        requirements: ['Undo steps in reverse order.', 'Handle retries safely.'],
        hints: ['Refund payment -> release inventory reservation.'],
        evaluationCriteria: ['Reverse compensation + idempotent keys on refund/release.'],
        solution: 'Step 3 fails -> execute (2c) refundPayment(key=orderId:refund) -> (1c) releaseInventory(key=orderId:release) -> mark Order CANCELLED. Each compensation carries a unique idempotency key so retries stay safe.',
      },
    ],
    interviewConnection: {
      summary: 'One of the highest-signal patterns in modern distributed backend interviews.',
      qbankSubjects: ['distributed-systems', 'high-level-design', 'dbms-sql'],
      commonPrompts: [
        'How do you keep PostgreSQL, Kafka, and Elasticsearch consistent without dual-write bugs?',
        'Compare 2PC vs Sagas (orchestration vs choreography).',
      ],
      followUps: ['How does Debezium avoid polling the outbox table?', 'Why must Event Sourcing snapshots exist for long-lived aggregates?'],
    },
    furtherLearning: [
      { title: 'Backpressure, Load Shedding, Circuit Breakers and Bulkheads', reason: 'Protect database pools and services under overload spikes.', lessonId: 'LES-095' },
    ],
    references: [
      { title: 'Debezium Documentation: Outbox Event Router', url: 'https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html', kind: 'doc', note: 'Production WAL-based CDC outbox pattern.' },
      { title: 'Chris Richardson: Saga Pattern', url: 'https://microservices.io/patterns/data/saga.html', kind: 'guide', note: 'Clear orchestration vs choreography comparison.' },
    ],
  },
  {
    id: 'LES-095',
    domainId: 'DOM-13',
    courseId: 'CRS-22',
    moduleId: 'MOD-22-02',
    lessonType: 'distributed',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-087', 'LES-094'],
    relatedLessonIds: ['LES-074', 'LES-110', 'LES-113'],
    prevLessonId: 'LES-094',
    nextLessonId: 'LES-096',
    tags: ['backpressure', 'load-shedding', 'circuit-breaker', 'bulkhead', 'resilience', 'overload'],
    title: 'Backpressure, Load Shedding, Circuit Breakers and Bulkheads',
    summary: 'Stop cascading failures when databases slow down: bounded queues + backpressure, priority load shedding, Closed/Open/Half-Open circuit breakers, and connection-pool bulkheads.',
    outcomePreview: 'You will isolate slow dependencies with bulkheads and verify a deterministic Circuit Breaker state machine.',
    whyItMatters: 'One slow analytics endpoint exhausting a shared database pool brings down checkout and login too. Overload protection turns catastrophic total outages into graceful, fast-recovering degradation.',
    learningObjectives: [
      'Explain Little Law queue collapse and apply bounded queues + backpressure rather than unbounded buffers.',
      'Separate Load Shedding (dropping low-priority excess requests fast with 429/503) from Rate Limiting.',
      'Implement Closed -> Open -> Half-Open Circuit Breakers and isolate slow endpoints using Bulkhead pools.',
    ],
    prerequisiteReview: [
      { concept: 'Timeouts & Retry Storms', recap: 'Unbounded queues and unjittered retries turn minor slowdowns into full meltdowns.', lessonId: 'LES-087' },
    ],
    coreExplanation: {
      intuition: 'A ship uses watertight bulkheads so a leak in compartment 1 never sinks the whole hull. A Circuit Breaker trips like a home breaker before a shorted wire burns down the house.',
      definition: 'Backpressure slows producers when consumers saturate. Load shedding sheds excess low-priority requests quickly once concurrency limits hit. Circuit breakers trip OPEN after consecutive errors to fail fast and probe recovery periodically (HALF_OPEN). Bulkheads partition threads/DB pools per workload so one noisy endpoint cannot starve critical paths.',
      keyTerms: [
        { term: 'Bulkhead Isolation', meaning: 'Dedicated connection pool or worker slice for critical endpoints (checkout) separate from slow reports/exports.' },
        { term: 'Load Shedding', meaning: 'Intentionally returning 503/429 immediately when in-flight queue depth saturates so healthy core requests still succeed.' },
        { term: 'Circuit Breaker States', meaning: 'CLOSED (normal) -> OPEN (fail fast for cooldown) -> HALF_OPEN (send limited probe requests; close on success or re-open on fail).' },
      ],
      mechanics: [
        'Unbounded queues lie: when arrival rate > service rate, queue length climbs to infinity until OOM crash, serving requests whose clients timed out minutes ago!',
        'Combine Circuit Breaker with graceful fallback (e.g., cached recommendation list instead of 500 error) where safe.',
      ],
      internalSteps: [
        'Bound every queue and concurrency pool explicitly.',
        'Separate critical OLTP DB pools from heavy reporting/batch pools.',
        'Reject excess low-priority traffic fast with Retry-After.',
        'Trip circuit breakers cleanly after threshold failure rate over a rolling window.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les095-cb',
        kind: 'state',
        title: 'Circuit Breaker lifecycle',
        caption: 'Failing fast during outages frees worker threads and gives sick databases breathing room.',
        explanation: 'Half-Open probes recovery carefully before reopening full traffic.',
        items: [
          { label: 'CLOSED', detail: 'Normal traffic; track errors', tone: 'ok' },
          { label: 'OPEN', detail: 'Fail fast for cooldown ms', tone: 'danger' },
          { label: 'HALF_OPEN', detail: 'Allow probe -> CLOSED or OPEN', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Isolating a runaway CSV export from checkout',
        scenario: 'Export report takes 12 seconds holding DB connections; 40 concurrent clicks starve checkout completely.',
        steps: [
          'Split DB pool into critical_pool (40 conns) and report_pool (5 conns, preferably on read replica).',
          'Add bounded queue (max 10 waiting exports); shed extra exports with 503 Retry-After.',
          'Checkout continues serving in milliseconds untouched.',
        ],
        conclusion: 'Bulkheads cap blast radius strictly to the noisy feature.',
      },
    ],
    codeExamples: [
      {
        title: 'Circuit Breaker state machine with injectable clock in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class CircuitBreaker {
  state = 'CLOSED'; failures = 0; openUntil = 0;
  constructor({ threshold = 2, cooldownMs = 5000, now = () => Date.now() }) {
    this.threshold = threshold; this.cooldownMs = cooldownMs; this.now = now;
  }
  exec(fn) {
    if (this.state === 'OPEN') {
      if (this.now() < this.openUntil) return { ok: false, error: 'circuit_open' };
      this.state = 'HALF_OPEN';
    }
    const res = fn();
    if (res.ok) { this.state = 'CLOSED'; this.failures = 0; return res; }
    this.failures++;
    if (this.state === 'HALF_OPEN' || this.failures >= this.threshold) {
      this.state = 'OPEN'; this.openUntil = this.now() + this.cooldownMs;
    }
    return res;
  }
}

let t = 0;
const cb = new CircuitBreaker({ threshold: 2, cooldownMs: 1000, now: () => t });
cb.exec(() => ({ ok: false }));
cb.exec(() => ({ ok: false }));
console.log('after 2 fails:', cb.state, '| fast fail:', JSON.stringify(cb.exec(() => ({ ok: true }))));
t = 1500;
console.log('after probe ok:', JSON.stringify(cb.exec(() => ({ ok: true }))), '| state:', cb.state);`,
        explanation: [
          'Two consecutive failures flip state to OPEN, short-circuiting the 3rd call without hitting the unhealthy backend.',
          'Advancing fake clock past cooldown transitions to HALF_OPEN; a healthy probe restores CLOSED.',
        ],
        expectedOutput: `after 2 fails: OPEN | fast fail: {"ok":false,"error":"circuit_open"}
after probe ok: {"ok":true} | state: CLOSED`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Prevents single-dependency brownouts from escalating into platform-wide outages.',
      realSystems: [
        { system: 'Envoy / Resilience4j', howUsed: 'Enforces outlier detection, circuit breaking, and bulkhead concurrency caps cleanly.' },
        { system: 'Cloudflare / Load Shedding Priorities', howUsed: 'Drops anonymous bot/analytics traffic first so authenticated checkout succeeds.' },
      ],
    },
    tradeoffs: {
      benefits: ['Preserves tail latency and accelerates outage recovery.'],
      costsAndLimits: ['Badly tuned thresholds can trip false-positive OPEN states during tiny bursts.'],
      whenToUse: ['Every dependency pool, external PSP/AI gateway, and expensive background export.'],
      whenNotToUse: ['Avoid slapping aggressive circuit breakers blindly onto idempotent primary DB calls with no healthy fallback.'],
      alternatives: [
        { option: 'Adaptive concurrency limiter', strengths: 'Tracks live latency automatically', weaknesses: 'Slightly harder to explain/debug', bestFor: 'High-scale variable API gateways' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using an unbounded in-memory queue to "avoid dropping requests".', whyItHappens: 'Hoping traffic clears soon.', howToAvoid: 'Drop excess fast with 503/429 before RAM crashes the entire pod.' },
      { mistake: 'Sharing one database connection pool between checkout and slow analytics exports.', whyItHappens: 'Single default config for convenience.', howToAvoid: 'Use bulkhead pools isolating critical OLTP traffic from heavy reporting queries.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the main purpose of Bulkhead isolation on database connection pools?',
        options: ['To compress SQL', 'So one slow feature or noisy tenant cannot exhaust all connections and take down critical endpoints', 'To remove indexes', 'To enable HTTP/3'],
        correctIndex: 1,
        explanation: 'Dedicated pools bound blast radius per workload.',
      },
      {
        id: 'q2',
        question: 'When a Circuit Breaker cooldown timer expires, which state does it enter next?',
        options: ['CLOSED immediately with 100% traffic', 'HALF_OPEN (allowing limited probe requests first)', 'DELETED', 'LOCKED'],
        correctIndex: 1,
        explanation: 'Half-Open verifies the downstream actually recovered before restoring full traffic.',
      },
    ],
    exercises: [
      {
        id: 'ex-les095-1',
        title: 'Assign load-shedding priority tiers',
        prompt: 'An e-commerce API hits 95% DB saturation. Rank drop order for: (a) POST /checkout/pay, (b) GET /recommendations, (c) POST /analytics/click.',
        requirements: ['Justify business impact and fallback UX for each.'],
        hints: ['Drop non-essential writes/nice-to-have reads first.'],
        evaluationCriteria: ['(c) first -> (b) fallback cache -> (a) protected longest.'],
        solution: 'Drop (c) analytics clicks first (accept/buffer or 503 harmlessly). Next shed (b) live recommendations (serve static/cached popular items). Protect (a) checkout payment path with dedicated bulkhead pool.',
      },
    ],
    interviewConnection: {
      summary: 'Frequently tested in SRE, reliability, and high-scale backend interviews.',
      qbankSubjects: ['sre', 'distributed-systems', 'high-level-design'],
      commonPrompts: [
        'Explain how backpressure, load shedding, circuit breakers, and bulkheads work together.',
        'Why do unbounded queues make outages worse instead of better?',
      ],
      followUps: ['How do you prevent a thundering herd when a circuit breaker closes?', 'What HTTP status codes communicate overload cleanly?'],
    },
    furtherLearning: [
      { title: 'Scoping Functional, Non-Functional Requirements and Constraints', reason: 'Apply your full DB + distributed systems toolkit to complete system designs.', lessonId: 'LES-096' },
    ],
    references: [
      { title: 'Google SRE Book: Handling Overload', url: 'https://sre.google/sre-book/handling-overload/', kind: 'book', note: 'Practical load-shedding, retry budget, and criticality tiering patterns.' },
      { title: 'Martin Fowler: Circuit Breaker', url: 'https://martinfowler.com/bliki/CircuitBreaker.html', kind: 'guide', note: 'Canonical overview of Closed/Open/Half-Open state transitions.' },
    ],
  },
];
