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
];
