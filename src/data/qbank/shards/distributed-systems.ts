import type { QBankQuestion } from '@/domain/qbank-schema';

export const DISTRIBUTED_SYSTEMS_QUESTIONS: QBankQuestion[] = [
  {
    id: 'ds-0001',
    slug: 'cap-theorem-and-pacelc-reality',
    title: 'CAP Theorem and PACELC in Real Systems',
    prompt: 'Explain the CAP theorem accurately, why "pick any 2 of 3" is misleading, and what PACELC adds.',
    subject: 'distributed-systems',
    topic: 'Quorums and CAP',
    subtopic: 'CAP and PACELC',
    difficulty: 'intermediate',
    questionType: 'conceptual',
    requiredKnowledge: ['Replication', 'Network partitions'],
    companies: ['google', 'amazon', 'meta', 'netflix', 'uber', 'databricks'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'In any real distributed system, network partitions (P) will eventually happen. Therefore CAP is not a permanent "pick 2 of 3" menu; it says *when* a partition occurs, you must choose between Consistency (CP, reject/wait rather than return stale data) and Availability (AP, keep answering even if nodes disagree). PACELC adds that *else* (when healthy with no partition), systems still trade Latency (L) against Consistency (C).',
      simpleExplanation: 'Suppose two bank branches lose their phone line between each other. A customer asks to withdraw money at Branch A. Branch A must choose: refuse the withdrawal until the phone line returns so accounts always match (CP), or hand out cash anyway and reconcile later hoping there is no overdraft (AP). Even when the phone works, calling the other branch before answering makes the line slower (PACELC).',
      technicalExplanation: 'Here Consistency specifically means linearizability (every read sees the most recent completed write as if one single copy existed), and Availability means every non-failing node answers every request without indefinitely blocking. Systems like etcd, ZooKeeper, and Spanner favor CP during partitions because split-brain metadata or duplicate financial writes corrupt invariants. Shopping carts, DNS, and some Dynamo-style caches favor AP and reconcile conflicts afterward via vector clocks, last-write-wins, or CRDTs.',
      realWorldExample: 'Multi-region payments keep primary ledgers CP (never accepting conflicting writes during an inter-region cut), while user preference flags and product recommendations stay AP so browsing continues cleanly.',
      comparison: {
        labelA: 'CP (Consistency on Partition)',
        labelB: 'AP (Availability on Partition)',
        rows: [
          { dimension: 'During partition', optionA: 'Minority side rejects writes', optionB: 'Both sides keep serving' },
          { dimension: 'Data staleness risk', optionA: 'None (linearizable)', optionB: 'Temporary divergence possible' },
          { dimension: 'Typical systems', optionA: 'etcd, ZooKeeper, Spanner', optionB: 'Cassandra (low quorum), DNS' },
        ],
      },
      commonMistakes: [
        'Describing a system as "CA" across a network (claiming you can opt out of partitions forever).',
        'Confusing CAP linearizability with ACID consistency constraints.',
      ],
      edgeCases: [
        'Individual operations inside the *same* database can be tuned differently: Cassandra lets you run strong quorum reads (`LOCAL_QUORUM`) on orders and fast `ONE` reads on analytics counters.',
      ],
      interviewReadyAnswer: 'Network partitions are unavoidable, so CAP means choosing between Consistency (rejecting requests to avoid stale/conflicting data) and Availability (serving requests despite possible staleness) *during* a partition. PACELC adds that even with no partition, you still trade Latency against synchronous Consistency.',
      followUps: [
        {
          question: 'How does PACELC classify DynamoDB vs Google Spanner?',
          answer: 'Default DynamoDB eventual reads lean PA/EL (available under partition, low latency normally). Google Spanner is PC/EC (consistent under partition, pays TrueTime commit latency normally to stay consistent).',
        },
        {
          question: 'What happens to a minority Raft partition during a network split?',
          answer: 'Because it lacks a majority of nodes, it cannot elect a leader or commit new writes (choosing Consistency over Availability) and rejects client writes cleanly until healed.',
        },
      ],
      relatedLessonIds: ['replication-quorums-cap'],
      relatedQuestionIds: ['ds-0002', 'ds-0003'],
      references: [],
    },
  },
  {
    id: 'ds-0002',
    slug: 'consistent-hashing-and-virtual-nodes',
    title: 'Consistent Hashing Ring and Virtual Nodes',
    prompt: 'Why does naive `hash(key) % N` cause massive cache misses when adding or removing a server, and how does consistent hashing with virtual nodes fix it?',
    subject: 'distributed-systems',
    topic: 'Consistent Hashing',
    subtopic: 'Virtual Nodes',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    language: 'typescript',
    requiredKnowledge: ['Hashing', 'Distributed caches'],
    companies: ['amazon', 'google', 'uber', 'cloudflare', 'datadog', 'netflix'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'With `hash(key) % N`, changing N from 3 to 4 changes the modulo result for roughly 75 percent of all keys, wiping out caches at once. Consistent hashing maps both servers and keys onto a circular hash ring so adding or removing a node moves only about `K/N` keys. Virtual nodes place many ring positions per physical server to keep load balanced evenly.',
      simpleExplanation: 'Imagine seating guests around a round table and giving each host responsibility for the slice right behind them. If one host leaves, only that host slice moves to the next neighbor; everyone else keeps sitting right where they are.',
      technicalExplanation: 'Both servers and keys hash onto `[0, 2^32 - 1]`. Each key routes clockwise to the next server point found via binary search in O(log(nodes * vnodes)). Placing only one point per server creates uneven random gaps where one server can end up owning 3x more traffic than another. Assigning 50 to 200 virtual nodes per physical machine smooths variance sharply and lets larger machines hold proportionally more vnodes.',
      realWorldExample: 'Amazon Dynamo, Apache Cassandra, Discord, and Envoy ring-hash balancers use consistent hashing rings so scaling clusters up or losing a node disturbs only a tiny fraction of cached or sharded keys.',
      codeExample: {
        language: 'typescript',
        title: 'Minimal hash-ring lookup using binary search',
        code: `function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

class HashRing {
  private points: Array<{ pos: number; node: string }> = [];

  addNode(node: string, vnodes = 50): void {
    for (let i = 0; i < vnodes; i++) {
      this.points.push({ pos: hash32(node + '#' + i), node });
    }
    this.points.sort((a, b) => a.pos - b.pos);
  }

  getNode(key: string): string {
    const h = hash32(key);
    let lo = 0;
    let hi = this.points.length - 1;
    let idx = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.points[mid].pos >= h) {
        idx = mid;
        hi = mid - 1;
      } else {
        lo = mid + 1;
      }
    }
    return this.points[idx].node;
  }
}

const ring = new HashRing();
ring.addNode('cache-a');
ring.addNode('cache-b');
ring.addNode('cache-c');
console.log(ring.getNode('user:100'), ring.getNode('user:200'));`,
        expectedOutput: 'Returns deterministic shard assignment (e.g., cache-b cache-a) in O(log vnodes).',
        explanation: 'Binary search finds the first ring point clockwise from `hash(key)`, wrapping to index 0 when `h` exceeds the highest point.',
        complexity: 'Lookup: O(log(N * vnodes)). Add/remove node: O(vnodes * log(N * vnodes)).',
        edgeCases: ['Consistent hashing spreads keys evenly, NOT hot-key traffic. A single viral celebrity key still hits one shard unless replicated locally.'],
      },
      commonMistakes: [
        'Using only 1 point per server, leading to wildly skewed 3x load imbalances.',
        'Claiming consistent hashing fixes a single viral hot key (it only balances key counts across shards).',
      ],
      edgeCases: [
        'Heterogeneous fleets assign more virtual nodes to 64 GB cache servers than 16 GB servers so load stays proportional to capacity.',
      ],
      interviewReadyAnswer: 'Naive modulo remaps almost every key whenever cluster size changes. Consistent hashing places servers and keys on a hash ring so only about `K/N` keys move on resize. Adding 50 to 200 virtual nodes per server removes skewed hotspots and supports weighted hardware sizes.',
      followUps: [
        {
          question: 'How do you handle a single viral key hitting 50 percent of requests on one consistent-hash shard?',
          answer: 'Add a short-TTL in-process L1 cache on API pods, serve via Edge CDN, or fan the hot key out across multiple synthetic keys (`key#0..N`) read randomly.',
        },
        {
          question: 'What is Rendezvous (Highest Random Weight) hashing?',
          answer: 'For each node, compute `hash(key, node)` and pick the node with the highest score. It achieves minimal remapping like consistent hashing without maintaining a sorted virtual-node ring, ideal when N is small (dozens of nodes).',
        },
      ],
      relatedLessonIds: ['load-balancing-scaling'],
      relatedQuestionIds: ['wb-0002'],
      references: [],
    },
  },
  {
    id: 'ds-0003',
    slug: 'distributed-lock-fencing-tokens',
    title: 'Distributed Locks, GC Pauses, and Fencing Tokens',
    prompt: 'How can a TTL-based distributed lock still allow two workers to corrupt the same record at once, and how do fencing tokens eliminate the bug?',
    subject: 'distributed-systems',
    topic: 'Raft and Paxos',
    subtopic: 'Fencing Tokens',
    difficulty: 'advanced',
    questionType: 'troubleshooting',
    requiredKnowledge: ['Distributed locks', 'GC pauses', 'Clock skew'],
    companies: ['google', 'amazon', 'stripe', 'databricks', 'snowflake'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 98,
    diagramMermaid: `sequenceDiagram
  participant W1 as Worker 1 (GC Stall)
  participant L as Lock Service (Raft)
  participant W2 as Worker 2
  participant DB as Storage (last_token=0)
  W1->>L: Acquire lock -> token 12 (TTL 10s)
  Note over W1: Pauses 15s (GC / network delay)
  Note over L: Lease 12 expires
  W2->>L: Acquire lock -> token 13
  W2->>DB: Write balance=$500 (token 13)
  DB-->>W2: OK (last_token=13)
  W1->>DB: Stale write balance=$300 (token 12)
  DB-->>W1: REJECTED (12 < 13)`,
    diagramCaption: 'Storage rejects the delayed write from Worker 1 because token 12 is smaller than committed token 13.',
    answer: {
      directAnswer: 'Even with a valid lock TTL, a worker can freeze mid-request (GC pause, kernel stall, or network delay) until its lock expires. A second worker then acquires the lock and starts writing. When the first worker wakes up, it writes blindly and corrupts data. Monotonically increasing fencing tokens validated atomically by the storage layer stop stale writes.',
      simpleExplanation: 'Imagine a parking pass that expires after 10 minutes. Driver A enters the lot, gets stuck in a long elevator, and the gate hands out pass #13 to Driver B after time runs out. When Driver A walks up later trying to open the vault with old pass #12, the vault door checks its screen ("highest pass seen is #13") and locks out old pass #12.',
      technicalExplanation: 'Distributed lock services backed by Raft or Paxos (etcd leases, ZooKeeper sequential znodes) return a strictly increasing integer token every time a lock is granted. Clients pass that token with every write. Storage executes `UPDATE ... SET value = $v, last_token = $t WHERE id = $id AND last_token < $t` (or rejects `< last_token`). Because the check happens atomically at the authoritative storage engine, delayed network packets or paused processes cannot violate mutual exclusion regardless of wall-clock drift.',
      realWorldExample: 'Cluster primary-election controllers, payment settlement workers, and distributed cron runners combine etcd/ZooKeeper leases with storage-checked fencing tokens (or database version columns) to prevent split-brain double writes.',
      commonMistakes: [
        'Assuming increasing lock TTL from 10 seconds to 60 seconds guarantees safety (stalls and partitions can still exceed 60 seconds).',
        'Checking the lock token inside application code before sending the write rather than atomically inside storage.',
      ],
      edgeCases: [
        'If the target system cannot check fencing tokens (for instance, calling an external email API), pair workers with idempotent downstream keys and reconcile state.',
      ],
      interviewReadyAnswer: 'A worker holding a TTL lock can pause past expiry while a second worker gets the lock, causing concurrent writes when the first resumes. To make safety guaranteed instead of timing-dependent, the lock service issues monotonically increasing fencing tokens and the storage engine atomically rejects any write carrying a token lower than the highest seen.',
      followUps: [
        {
          question: 'Why does NTP clock synchronization not solve distributed lock expiry safely?',
          answer: 'NTP adjusts clocks lazily with drift bounds of milliseconds to seconds and can even jump backward. Distributed safety protocols rely on logical monotonic counters (terms/tokens), never wall-clock timestamps.',
        },
        {
          question: 'What is the practical difference between an efficiency lock and a correctness lock?',
          answer: 'An efficiency lock just avoids duplicate harmless work (like running a cache warmer twice); a fast Redis TTL lock is fine there. A correctness lock protects money or durable data and requires storage-enforced fencing or ACID transactions.',
        },
      ],
      relatedLessonIds: ['consensus-raft-split-brain'],
      relatedQuestionIds: ['ds-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0004',
    slug: 'transactional-outbox-dual-write-problem',
    title: 'Solving Dual Writes with the Transactional Outbox Pattern',
    prompt: 'Why is updating PostgreSQL and publishing a Kafka event directly inside the same API handler unsafe, and how does the Transactional Outbox pattern fix it?',
    subject: 'distributed-systems',
    topic: 'Distributed Transactions',
    subtopic: 'Outbox Pattern',
    difficulty: 'expert',
    questionType: 'architecture',
    requiredKnowledge: ['ACID transactions', 'Message queues', 'At-least-once delivery'],
    companies: ['stripe', 'uber', 'amazon', 'paypal', 'airbnb', 'linkedin'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 98,
    answer: {
      directAnswer: 'Writing to a database and a message broker are two separate network calls that cannot share one atomic commit (the dual-write problem). If one succeeds and the other fails or crashes, state silently diverges. The Transactional Outbox pattern writes the domain row *and* an `outbox_events` row inside one local SQL transaction, then a separate relay publishes those rows to Kafka reliably.',
      simpleExplanation: 'Instead of updating your order ledger AND mailing a postcard at the same time (risking one happening without the other), drop the postcard right inside the same sealed folder as the ledger update. Later, a reliable mail clerk picks up every postcard from the folder and drops it in the mailbox until confirmed.',
      technicalExplanation: 'If you write Postgres then Kafka, a crash or broker timeout after `COMMIT` drops the event permanently (orders never ship). Reversing the order (Kafka then Postgres) emits phantom events when the DB rolls back. With Outbox, one ACID transaction guarantees both the order and the event exist together. A relay (either a polling worker using `SELECT ... FOR UPDATE SKIP LOCKED` or Debezium CDC tailing the Postgres WAL) publishes events with at-least-once guarantees, marking them published afterward. Downstream consumers must stay idempotent using event IDs because crashes between publish and mark-sent can emit duplicates.',
      realWorldExample: 'Checkout commits `orders` + `outbox_events(type="order.created")` atomically. Fulfillment, email, and analytics consumers process the Kafka event idempotently without losing paid orders during brief Kafka outages.',
      codeExample: {
        language: 'sql',
        title: 'Atomic order + outbox insert and safe worker claim',
        code: `BEGIN;
INSERT INTO orders (id, user_id, total_cents)
VALUES ('ord_99', 42, 4900);

INSERT INTO outbox_events (id, topic, payload_json, published_at)
VALUES ('evt_501', 'orders', '{"orderId":"ord_99","totalCents":4900}', NULL);
COMMIT;

-- Separate relay worker polls safely across replicas:
SELECT id, topic, payload_json
FROM outbox_events
WHERE published_at IS NULL
ORDER BY id
LIMIT 50
FOR UPDATE SKIP LOCKED;`,
        expectedOutput: 'Both rows commit together atomically; multiple relay pods claim disjoint batches with zero duplicate locks.',
        explanation: '`FOR UPDATE SKIP LOCKED` lets several relay workers drain unpublished events concurrently without blocking each other.',
        complexity: 'One extra indexed row write inside the existing DB transaction.',
        edgeCases: ['Schedule periodic cleanup/partitioning of old published rows so the outbox table does not bloat indefinitely.'],
      },
      commonMistakes: [
        'Forgetting to make downstream Kafka consumers idempotent (Outbox provides at-least-once delivery, NOT magic exactly-once across networks).',
        'Polling the outbox table without a partial index `WHERE published_at IS NULL`, causing slow full scans as history grows.',
      ],
      edgeCases: [
        'For strict per-order event ordering, ensure the relay publishes events grouped by aggregate ID (`order_id`) to the same Kafka partition key and never runs out-of-order parallel retries for the same aggregate.',
      ],
      interviewReadyAnswer: 'Directly writing to Postgres and Kafka creates a dual-write bug where crashes leave one updated without the other. Transactional Outbox inserts both the domain record and an event row in one ACID database transaction. A polling worker or CDC tool (Debezium) then publishes to Kafka with at-least-once delivery, paired with idempotent consumers.',
      followUps: [
        {
          question: 'Compare polling the outbox table vs Debezium Change Data Capture (CDC).',
          answer: 'Polling is simple to build and run with zero extra infrastructure (great up to thousands of events/sec). Debezium reads the Postgres WAL directly for lower latency and lower polling load, at the cost of operating Kafka Connect.',
        },
        {
          question: 'Why does the industry prefer Outbox + Saga over Two-Phase Commit (2PC) across microservices?',
          answer: '2PC holds distributed locks synchronously across services and blocks indefinitely if the coordinator crashes mid-protocol. Outbox keeps local DB commits fast and isolates broker outages cleanly.',
        },
      ],
      relatedLessonIds: ['acid-mvcc-isolation'],
      relatedQuestionIds: ['api-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0005',
    slug: 'partial-failures-and-ambiguous-timeouts',
    title: 'Partial Failures and Ambiguous Timeouts',
    prompt: 'Why is a timeout in a distributed system fundamentally different from a local function error?',
    subject: 'distributed-systems',
    topic: 'Distributed Foundations',
    subtopic: 'Partial Failures',
    difficulty: 'beginner',
    questionType: 'conceptual',
    requiredKnowledge: ['HTTP requests', 'Networks'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'When a local function throws an exception, you know immediately whether it ran. When a remote call times out over a network, the outcome is ambiguous: the request might have dropped on the way in, failed mid-execution, or succeeded completely while only the reply vanished.',
      simpleExplanation: 'It is like mailing a check and hearing nothing back for a week. You do not know whether the mail truck lost the check or the bank cashed it and lost your receipt.',
      technicalExplanation: 'Single-machine programs fail cleanly together. Distributed systems experience partial failures where some links or processes fail while others keep working. Because packets traverse queues, routers, and switches with unbounded delays, a client timeout only proves it stopped waiting. Blindly retrying a non-idempotent charge or create operation can execute the same side effect twice. Safe callers pair bounded timeouts with idempotency keys and status reconciliation.',
      realWorldExample: 'A checkout client sends `POST /charge` and hits a 5-second timeout while the payment processor actually charged the card and sent the HTTP 200 back over a dropped link. Retrying with the same idempotency key returns the stored receipt instead of double-charging.',
      commonMistakes: [
        'Assuming a timeout guarantees the remote server never received or processed the request.',
        'Retrying mutating POST endpoints automatically without an idempotency key.',
      ],
      edgeCases: [
        'Even GET requests can become expensive under unbounded timeouts and stacked retry loops.',
      ],
      interviewReadyAnswer: 'A network timeout means the client gave up waiting, NOT that the remote operation failed. The server may have already committed the change and lost the reply. Always treat timeouts as unknown outcomes and pair retries with idempotency keys.',
      followUps: [
        {
          question: 'How should a client recover safely after an ambiguous payment timeout?',
          answer: 'Retry using the exact same idempotency key so the server replays the recorded result, or query the payment status endpoint before issuing a fresh request.',
        },
        {
          question: 'What is a gray failure?',
          answer: 'A partial degradation where a node still passes basic health checks yet drops packets, stalls disk I/O, or serves severely slow responses to callers.',
        },
      ],
      relatedLessonIds: ['LES-087'],
      relatedQuestionIds: ['ds-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0006',
    slug: 'lamport-timestamps-vs-vector-clocks',
    title: 'Lamport Timestamps vs Vector Clocks',
    prompt: 'Why cannot Lamport timestamps detect concurrent events, and how do Vector Clocks solve that limitation?',
    subject: 'distributed-systems',
    topic: 'Time and Ordering',
    subtopic: 'Logical Clocks',
    difficulty: 'intermediate',
    questionType: 'comparison',
    requiredKnowledge: ['Message passing', 'Causal ordering'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Lamport timestamps give every event a single integer counter where causal order implies `L(a) < L(b)`, NOT the reverse. Two independent events can have different Lamport numbers while being concurrent. Vector Clocks store one counter per node, letting you test whether A happened before B, B before A, or whether both happened concurrently.',
      simpleExplanation: 'Lamport clocks act like one shared ticket roll that gives everyone a rising number, even if two people never spoke. Vector clocks act like a checklist tracking how many updates you have actually heard from each person in the group.',
      technicalExplanation: 'With Lamport clocks, a node increments its scalar on local events and sets `local = max(local, incoming) + 1` on receive. That yields a partial order only in one direction: `a -> b => L(a) < L(b)`. Vector clocks maintain a map `V[node]`. Event A strictly precedes B iff every entry in `V(A)` is less than or equal to `V(B)` and at least one is strictly smaller. If neither vector dominates, the events are concurrent and represent a genuine conflict needing resolution.',
      realWorldExample: 'Shopping cart replicas and collaborative document stores use vector clocks or version vectors to detect when two offline edits diverged concurrently instead of silently overwriting one edit.',
      comparison: {
        labelA: 'Lamport Clock',
        labelB: 'Vector Clock',
        rows: [
          { dimension: 'Metadata size', optionA: 'O(1) single integer', optionB: 'O(N) counters (one per node)' },
          { dimension: 'Detects causality', optionA: 'Only one-way (a->b => L(a)<L(b))', optionB: 'Exact bidirectional (a->b <=> V(a)<V(b))' },
          { dimension: 'Detects concurrency', optionA: 'No', optionB: 'Yes' },
        ],
      },
      commonMistakes: [
        'Claiming `L(a) < L(b)` proves event `a` caused event `b`.',
        'Forgetting that vector clocks grow linearly with the number of active writer IDs if left unpruned.',
      ],
      edgeCases: [
        'Databases like CockroachDB use Hybrid Logical Clocks (HLC) to bound metadata to O(1) while preserving causal happened-before tracking.',
      ],
      interviewReadyAnswer: 'Lamport clocks use a single integer and cannot distinguish causal order from concurrency in reverse. Vector clocks keep one counter per node so you can detect concurrent writes precisely, trading O(N) metadata size for exact conflict detection.',
      followUps: [
        {
          question: 'Why not just compare server wall-clock UTC timestamps instead?',
          answer: 'NTP-synced physical clocks suffer skew and drift and can jump backward, causing causally later writes to receive smaller timestamps.',
        },
        {
          question: 'What happens after a vector clock flags two edits as concurrent?',
          answer: 'The system still needs a merge policy: application merge (union of cart items), CRDT rules, user prompt, or Last-Write-Wins if data loss is tolerable.',
        },
      ],
      relatedLessonIds: ['LES-091'],
      relatedQuestionIds: ['ds-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0007',
    slug: 'quorum-intersection-and-sloppy-quorums',
    title: 'Quorum Intersection Math and Failure Limits',
    prompt: 'Given N=5 replicas, explain why W=3, R=3 guarantees overlap while W=2, R=2 does not, and what happens if 3 nodes fail.',
    subject: 'distributed-systems',
    topic: 'Replication and Quorums',
    subtopic: 'Quorum Math',
    difficulty: 'intermediate',
    questionType: 'mathematical',
    requiredKnowledge: ['Replication', 'Majority math'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'By the pigeonhole principle, any write quorum W and read quorum R overlap in at least one node when `R + W > N`. For N=5, `W=3, R=3` gives `3 + 3 = 6 > 5`, guaranteeing overlap. `W=2, R=2` gives `4 <= 5`, allowing reads to hit completely stale replicas. If 3 nodes fail, only 2 remain, so `W=3` and `R=3` both block cleanly.',
      simpleExplanation: 'If you have 5 notebooks and always write updates in 3 of them, checking any 3 notebooks must include at least 1 updated copy. Checking only 2 could miss all 3 updated ones.',
      technicalExplanation: 'Strict quorum intersection ensures every read set intersects the latest write set. It also prevents concurrent conflicting writes when `W > N/2` (no two disjoint write quorums exist). However, majority quorum does NOT stay available under arbitrary failures: losing `>= ceil(N/2)` nodes blocks progress until enough replicas recover. Sloppy quorums with hinted handoff keep accepting writes on temporary stand-ins at the cost of breaking strict intersection until repair completes.',
      realWorldExample: 'Multi-AZ Raft clusters commonly deploy 3 nodes (tolerates 1 failure) or 5 nodes (tolerates 2 failures). Deploying 4 nodes gives majority 3, which still tolerates only 1 failure while paying for an extra machine.',
      commonMistakes: [
        'Assuming `R + W > N` automatically guarantees linearizability without version checks or read repair.',
        'Claiming 4-node clusters tolerate more failures than 3-node clusters (both tolerate 1 failure).',
      ],
      edgeCases: [
        'Read-heavy tuning (`N=5, W=5, R=1`) makes reads fast and resilient to 4 crashes, while any single dead node blocks all writes.',
      ],
      interviewReadyAnswer: '`R + W > N` ensures read and write quorums overlap on at least one node. For N=5, W=3/R=3 tolerates 2 node failures and overlaps cleanly; losing 3 nodes blocks both reads and writes to prevent stale or split-brain state.',
      followUps: [
        {
          question: 'Why does Raft avoid even cluster sizes like 4?',
          answer: 'With N=4, majority is 3 (1 failure tolerated), identical to N=3, yet you pay extra replication overhead and increase split-vote probability.',
        },
        {
          question: 'How does read repair complement quorum reads?',
          answer: 'When a read quorum discovers one replica holds an older version than the winning replica, it writes the newer version back to the lagging replica.',
        },
      ],
      relatedLessonIds: ['LES-088'],
      relatedQuestionIds: ['ds-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0008',
    slug: 'raft-safety-vs-byzantine-faults',
    title: 'Raft Safety Guarantees and Crash vs Byzantine Faults',
    prompt: 'What safety property does Raft preserve during a network partition, and why does standard Raft not tolerate Byzantine faults?',
    subject: 'distributed-systems',
    topic: 'Consensus Algorithms',
    subtopic: 'Raft Safety',
    difficulty: 'advanced',
    questionType: 'conceptual',
    requiredKnowledge: ['Leader election', 'Quorums'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Raft guarantees at most one leader can be elected in any given term, and committed log entries are never overwritten or lost (Election Safety and Log Matching). Standard Raft assumes crash-stop or crash-recovery faults only; a malicious or Byzantine node that lies, forges votes, or sends conflicting logs to peers breaks those assumptions.',
      simpleExplanation: 'Raft works like a trusted committee where members might lose their phone signal or fall asleep, yet nobody intentionally cheats or prints two different ballots.',
      technicalExplanation: 'Each Raft node votes for at most one candidate per term and requires a candidate log to be at least as up-to-date as its own. Because any two majorities overlap in at least one node, two candidates cannot win the same term. Only entries replicated to a majority in the leader current term are committed. Byzantine fault tolerance (like PBFT) adds cryptographic signatures and larger quorums (`3f + 1` nodes to tolerate `f` malicious nodes instead of `2f + 1` for crash faults).',
      realWorldExample: 'Data-center coordination services like etcd (Kubernetes) and CockroachDB use Raft internally because cluster nodes sit inside one trusted administrative domain.',
      commonMistakes: [
        'Claiming Raft or Paxos protects against hacked or actively lying nodes.',
        'Confusing passive primary-backup replication with consensus.',
      ],
      edgeCases: [
        'Hardware bit flips corrupting memory or disk can mimic Byzantine behavior, which production Raft engines mitigate via CRC checksums.',
      ],
      interviewReadyAnswer: 'Raft enforces Election Safety (at most one leader per term) via majority overlap and durable single votes per term. Because it assumes nodes may crash or delay messages but never lie, tolerating malicious Byzantine nodes requires protocols like PBFT with `3f + 1` nodes and signatures.',
      followUps: [
        {
          question: 'How many nodes are needed to tolerate 2 crash faults vs 2 Byzantine faults?',
          answer: 'Crash faults require `2f + 1 = 5` nodes. Byzantine faults require `3f + 1 = 7` nodes.',
        },
        {
          question: 'What is the difference between safety and liveness?',
          answer: 'Safety says nothing bad ever happens (no two conflicting leaders in one term). Liveness says something good eventually happens (a leader gets elected once partitions heal).',
        },
      ],
      relatedLessonIds: ['LES-092'],
      relatedQuestionIds: ['ds-0003'],
      references: [],
    },
  },
  {
    id: 'ds-0009',
    slug: 'two-phase-commit-blocking-vs-saga',
    title: 'Two-Phase Commit Blocking vs Saga Compensations',
    prompt: 'Why can Two-Phase Commit (2PC) block indefinitely, and what trade-off does choosing a Saga pattern introduce instead?',
    subject: 'distributed-systems',
    topic: 'Distributed Transactions',
    subtopic: '2PC vs Saga',
    difficulty: 'advanced',
    questionType: 'comparison',
    requiredKnowledge: ['ACID transactions', 'Microservices'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'In 2PC, if all participants vote YES during PREPARE and the coordinator crashes before broadcasting COMMIT or ABORT, participants stay stuck IN_DOUBT holding database locks indefinitely. Sagas avoid holding cross-service locks by running independent local transactions with reverse compensating steps, trading atomic isolation for availability and eventual workflow consistency.',
      simpleExplanation: '2PC is like holding five restaurant guests frozen at the table waiting for the host to approve splitting the check. If the host faints, nobody can leave. A Saga books each item separately and cancels earlier bookings if a later step sells out.',
      technicalExplanation: 'During PREPARE, each 2PC participant writes locks and promises it can commit. Once it votes YES, it cannot unilaterally abort without risking inconsistency if another peer already committed. Thus coordinator downtime freezes locks across services. Sagas emit commands/events step by step (choreography or orchestration). Failure at step 3 triggers idempotent compensating actions for steps 2 and 1. Intermediate states (like temporarily reserved inventory) are visible to other users until completion or rollback.',
      realWorldExample: 'E-commerce checkout reserves SKU stock, charges the payment provider, and books a courier via an orchestrated Saga because external PSPs and shipping APIs cannot participate in database 2PC locks.',
      comparison: {
        labelA: 'Two-Phase Commit (2PC)',
        labelB: 'Saga Pattern',
        rows: [
          { dimension: 'Cross-service locks', optionA: 'Held during PREPARE until final decision', optionB: 'None (local commits only)' },
          { dimension: 'Isolation', optionA: 'Strong atomic commit', optionB: 'Eventual; intermediate states visible' },
          { dimension: 'Failure mode', optionA: 'Blocks on coordinator crash', optionB: 'Needs idempotent compensations' },
        ],
      },
      commonMistakes: [
        'Assuming Sagas magically provide full ACID isolation across microservices.',
        'Forgetting to make compensating actions (like refunds) idempotent and retryable.',
      ],
      edgeCases: [
        'External side effects like sending a confirmation email cannot be undone cleanly, so place non-reversible steps after critical checks (pivot transactions).',
      ],
      interviewReadyAnswer: '2PC blocks participants in an IN_DOUBT state holding locks whenever the coordinator crashes after PREPARE. Sagas remove global locks by chaining local commits with compensating actions, accepting visible intermediate states and requiring idempotent retries.',
      followUps: [
        {
          question: 'What is a pivot transaction in a Saga?',
          answer: 'The point of no return (e.g., charging a card or booking a ticket) where steps before it are compensatable and steps after it must retry forward until success.',
        },
        {
          question: 'Why combine Sagas with the Transactional Outbox pattern?',
          answer: 'So updating the Saga state row and publishing the next step event commit atomically in one local database transaction with no lost messages.',
        },
      ],
      relatedLessonIds: ['LES-094'],
      relatedQuestionIds: ['ds-0004'],
      references: [],
    },
  },
  {
    id: 'ds-0010',
    slug: 'retry-storms-backoff-and-jitter',
    title: 'Preventing Retry Storms with Backoff and Jitter',
    prompt: 'How can client retries turn a brief 2-second blip into a prolonged outage, and how do exponential backoff, jitter, and retry budgets prevent it?',
    subject: 'distributed-systems',
    topic: 'Fault Tolerance',
    subtopic: 'Retry Amplification',
    difficulty: 'intermediate',
    questionType: 'troubleshooting',
    requiredKnowledge: ['Timeouts', 'Rate limiting'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'When every failing client immediately retries, traffic spikes multiply across layers (3 layers each doing 3 retries generates `4 * 4 * 4 = 64` downstream calls for 1 user click). Capping retries, backing off exponentially, adding random full jitter, and enforcing retry budgets stop synchronized waves from crushing a recovering dependency.',
      simpleExplanation: 'If a busy restaurant temporarily closes its phone line and 50 callers all press redial at the exact same second, the line crashes again every time it tries to reopen.',
      technicalExplanation: 'Retrying only helps transient partial failures when downstream has spare headroom. Unjittered exponential backoff (`1s, 2s, 4s`) still synchronizes waves of clients that failed together. Full jitter picks `random(0, min(cap, base * 2^attempt))`, flattening peak concurrency across time. Pair this with retrying primarily at one edge layer (avoiding nested loops) plus a server-side retry budget (e.g., allow retries <= 10% of active normal traffic) and circuit breakers.',
      realWorldExample: 'Large microservice meshes disable automatic SDK retries inside inner hops and reserve jittered retry budgets for the caller-facing edge gateway.',
      commonMistakes: [
        'Using exponential backoff without jitter, creating recurring synchronized traffic spikes.',
        'Retrying permanent HTTP 4xx errors (400, 401, 403, 404) that will fail identically every time.',
      ],
      edgeCases: [
        'Never retry endlessly; respect overall caller deadline headers so abandoned user requests stop wasting CPU.',
      ],
      interviewReadyAnswer: 'Stacked unjittered retries multiply load exponentially against an overloaded service. Prevent retry storms by retrying at a single layer, capping attempts, adding exponential backoff with full jitter, skipping permanent 4xx errors, and enforcing a global retry budget.',
      followUps: [
        {
          question: 'When should a circuit breaker open instead of retrying?',
          answer: 'When downstream error rates or timeouts breach a threshold over a rolling window, failing fast lets the struggling dependency drain and recover.',
        },
        {
          question: 'What is a deadline propagation header?',
          answer: 'Passing the remaining time budget (e.g., gRPC deadline) down every hop so inner services skip work the caller has already abandoned.',
        },
      ],
      relatedLessonIds: ['LES-087'],
      relatedQuestionIds: ['ds-0005'],
      references: [],
    },
  },
  {
    id: 'ds-0011',
    slug: 'at-most-once-at-least-once-effectively-once',
    title: 'Message Delivery Semantics vs Business Execution',
    prompt: 'Explain the difference between at-most-once, at-least-once, and effectively-once processing in distributed systems.',
    subject: 'distributed-systems',
    topic: 'Messaging and Reliability',
    subtopic: 'Delivery Semantics',
    difficulty: 'beginner',
    questionType: 'conceptual',
    requiredKnowledge: ['Message queues', 'Idempotency'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 94,
    answer: {
      directAnswer: 'At-most-once sends without retrying (zero duplicates, possible message loss). At-least-once retries until acknowledged (zero silent loss, possible duplicates). Effectively-once (often loosely called "exactly-once") combines at-least-once delivery with durable consumer deduplication so each business action executes once.',
      simpleExplanation: 'At-most-once mails one letter with no tracking. At-least-once resends if no receipt arrives, so the neighbor might get two copies. Effectively-once adds a unique invoice number so they throw the duplicate copy away.',
      technicalExplanation: 'Because ACKs can drop after a consumer already committed work, a pure network layer cannot guarantee both zero loss and zero duplicates across arbitrary external systems. Reliable backends therefore choose at-least-once delivery paired with a unique event/idempotency key checked inside the same database transaction as the state update (`INSERT INTO processed_events ... ON CONFLICT DO NOTHING`).',
      realWorldExample: 'Billing and analytics pipelines accept duplicate queue deliveries cleanly by deduplicating on `event_id` in PostgreSQL before incrementing customer balances.',
      commonMistakes: [
        'Trusting a broker checkbox labeled "exactly-once" to protect external HTTP API calls automatically.',
        'Committing the queue ACK before writing the database change (converts at-least-once into at-most-once).',
      ],
      edgeCases: [
        'If dedupe records expire too quickly (e.g., 5 minutes), a delayed DLQ replay next week can re-execute an old action.',
      ],
      interviewReadyAnswer: 'Networks cannot give free universal exactly-once delivery. Production systems combine at-least-once retries (no silent loss) with durable idempotency keys checked atomically at the consumer (no duplicate business effects) to achieve effectively-once semantics.',
      followUps: [
        {
          question: 'Where is at-most-once actually appropriate?',
          answer: 'High-volume ephemeral telemetry, live typing indicators, or rough FPS metrics where losing an occasional packet is cheaper than retrying.',
        },
        {
          question: 'What is a dead-letter queue (DLQ)?',
          answer: 'A quarantine queue holding poison messages that failed repeatedly so they stop blocking healthy events while engineers inspect and replay them.',
        },
      ],
      relatedLessonIds: ['LES-087'],
      relatedQuestionIds: ['ds-0004'],
      references: [],
    },
  },
  {
    id: 'ds-0012',
    slug: 'deterministic-simulation-and-jepsen-testing',
    title: 'Deterministic Simulation and Jepsen-Style Testing',
    prompt: 'Why do ordinary unit tests miss distributed systems bugs, and how do deterministic simulation and property-based checks catch them?',
    subject: 'distributed-systems',
    topic: 'Testing and Debugging',
    subtopic: 'Deterministic Simulation',
    difficulty: 'expert',
    questionType: 'architecture',
    requiredKnowledge: ['Fault injection', 'Invariants'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'Distributed bugs arise from rare interleavings of partitions, packet drops, reordering, crashes, and clock skew that never fire on localhost. Deterministic simulation replaces real sockets, clocks, and randomness with a seeded single-process scheduler so any failure trace replays identically, while Jepsen-style history checkers verify global invariants like linearizability.',
      simpleExplanation: 'Instead of running a race once and hoping to catch a freak accident on camera, deterministic simulation lets you replay thousands of randomized storms from a single seed number and inspect the exact frame where two leaders clashed.',
      technicalExplanation: 'Testing "did the API return HTTP 200?" cannot catch silent split-brain, stale quorum reads, or lost acknowledged commits. Property-based distributed testing runs concurrent client reads and writes while injecting network partitions, packet drops, duplicated frames, reordered RPCs, process crashes, and clock skew, recording every invocation and return timestamp into an append-only history log. Automated checkers then assert global safety invariants across the entire history: no lost acknowledged write, monotonic fencing tokens enforced at storage, Election Safety (at most one leader per term), log prefix matching, and linearizability (or weaker declared consistency such as serializability or causal consistency). Deterministic simulation replaces real sockets, disk I/O, timers, and entropy with a seeded single-process discrete-event scheduler. Every failure interleaving is driven by a single 64-bit seed, turning intermittent production Heisenbugs into fast, repeatable regression tests that run thousands of simulated cluster hours inside continuous integration. Combined with model checking (such as TLA+) for small state spaces and controlled staging fault drills with instant abort switches, teams catch subtle protocol flaws before shipping to real users.',
      realWorldExample: 'Consensus databases and storage engines rely heavily on deterministic simulation harnesses to compress years of simulated cluster failures into seconds inside CI.',
      commonMistakes: [
        'Injecting uncontrolled random faults without logging the seed or schedule needed to reproduce failures.',
        'Running chaos fault injection directly against production before verifying basic timeouts, backups, and abort switches.',
      ],
      edgeCases: [
        'Checking full general linearizability is NP-complete in the worst case, so practical checkers constrain test histories to small key counts or short concurrent segments.',
      ],
      interviewReadyAnswer: 'Ordinary unit tests miss rare failure interleavings. Combine seeded deterministic simulation (mocking network, clocks, and disk for repeatable replay) with invariant/property checkers (Jepsen-style history checks verifying no lost commits or duplicate leaders).',
      followUps: [
        {
          question: 'What invariants should you verify on a teaching Raft cluster test?',
          answer: 'At most one leader per term, log matching (same index+term implies identical prefix), and every committed entry survives subsequent leader elections.',
        },
        {
          question: 'How does isolated fault injection differ from reckless chaos testing?',
          answer: 'Controlled drills define a steady-state hypothesis, strict blast radius, reversible local/staging scope, and an instant abort switch.',
        },
      ],
      relatedLessonIds: ['LES-113'],
      relatedQuestionIds: ['ds-0008'],
      references: [],
    },
  },
];
