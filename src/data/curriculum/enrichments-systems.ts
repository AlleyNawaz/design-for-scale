import type { LessonEnrichment } from './enrichments-foundations';

export const SYSTEMS_ENRICHMENTS: Record<string, LessonEnrichment> = {
  'load-balancing-scaling': {
    diagramId: 'load-balancer-tiers',
    workedExample: {
      title: 'Connection draining during zero-downtime deploy',
      scenario: '3 healthy pods serve 3,000 RPS (1,000 RPS each). You roll out a new image with 10-second long requests.',
      steps: [
        'Mark pod 1 `/readyz` → 503; LB stops routing new connections within health interval (~2–5s).',
        'Existing in-flight requests continue for up to 30s grace window (`SIGTERM` drain).',
        'Pods 2 & 3 temporarily carry 1,500 RPS each (50% surge — size fleet for N+1 headroom!).',
      ],
      conclusion: 'Always separate `/livez` from `/readyz` and keep ≥33% headroom on small fleets for rolling deploys.',
    },
    expectedOutput: `GET /livez  -> 200 OK   (event loop responsive — do NOT check DB here)
GET /readyz -> 503      (draining or DB unreachable — remove from LB pool)`,
    misconceptions: [
      {
        myth: 'Checking the database inside `/livez` catches more bugs safely.',
        reality: 'A brief DB blip makes Kubernetes restart EVERY pod at once, causing a cascading thundering herd outage.',
      },
      {
        myth: 'Round Robin always balances work evenly.',
        reality: 'When some requests take 5 ms and others take 2 s, Round Robin piles heavy requests onto unlucky pods. Least Connections adapts better.',
      },
    ],
    commonMistakes: [
      'Forgetting N+1 capacity headroom, causing surviving nodes to saturate during a single AZ failure.',
      'Running sticky sessions in memory instead of externalizing session state to Redis/JWT.',
    ],
    exercises: [
      {
        id: 'ex-lb-1',
        title: 'Size fleet for single-AZ failure',
        prompt: 'Peak traffic is 12,000 RPS. Each app container handles 1,000 RPS safely at 70% CPU. Deployed across 3 Availability Zones, how many total containers do you need to survive losing 1 full AZ without exceeding 70% CPU?',
        hints: ['Surviving 2 AZs must carry the full 12,000 RPS.'],
        solution: `2 surviving AZs need 12,000 / 1,000 = 12 containers total (6 per AZ).
Therefore deploy 6 containers × 3 AZs = 18 containers total (33% redundancy margin).`,
        verificationNote: 'During normal operation each container sits at ~47% CPU.',
      },
    ],
    extraQuiz: [
      {
        id: 'q2',
        question: 'Which layer load balancer can route `/api/*` to one cluster and `/assets/*` to another?',
        options: ['Layer 4 (TCP)', 'Layer 7 (HTTP)', 'Layer 2 (Ethernet)', 'ARP'],
        correctIndex: 1,
        explanation: 'L7 load balancers terminate TLS/HTTP and inspect URL paths, headers, and cookies.',
      },
      {
        id: 'q3',
        question: 'When does Least Connections clearly outperform Round Robin?',
        options: [
          'All requests finish in exactly 1 ms',
          'Request durations vary widely (e.g., mixed fast reads and slow exports)',
          'Only 1 backend pod exists',
          'DNS TTL is 60 seconds',
        ],
        correctIndex: 1,
        explanation: 'Least Connections avoids overloading nodes stuck processing long-running requests.',
      },
      {
        id: 'q4',
        question: 'What happens if a stateless API server stores session data strictly in local RAM?',
        options: [
          'Requests scale linearly without issues',
          'Users get logged out randomly when routed to another replica unless sticky sessions exist',
          'Database replication becomes unnecessary',
          'TLS stops working',
        ],
        correctIndex: 1,
        explanation: 'Shared session storage (Redis or signed tokens) keeps horizontal scaling transparent.',
      },
      {
        id: 'q5',
        question: 'What is the main benefit of gradual slow-start (warm-up) on newly added backend pods?',
        options: [
          'Lets JIT compilers, connection pools, and local caches warm up before taking full traffic',
          'Reduces TLS certificate size',
          'Eliminates need for health checks',
          'Compresses JSON responses',
        ],
        correctIndex: 0,
        explanation: 'Cold pods hit with 100% traffic instantly often spike p99 latency and fail health probes.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'Explain Layer 4 vs Layer 7 load balancing and when you would combine both.',
        guidance: 'L4 (fast packet/TCP forwarding, Anycast/NLB) sits in front of L7 (Envoy/ALB) which handles TLS termination, HTTP routing, and retries.',
      },
      {
        level: 'intermediate',
        question: 'How do you handle a sudden 10× traffic spike when autoscaling pods takes 90 seconds?',
        guidance: 'Edge caching, shedding non-critical requests, pre-warmed spare buffer, rate limiting, and fast horizontal concurrency tuning before pods boot.',
      },
      {
        level: 'intermediate',
        question: 'Why are sticky sessions usually considered a scaling smell?',
        guidance: 'Skewed load distribution, poor failover when one pod dies, and harder rolling deployments.',
      },
      {
        level: 'advanced',
        question: 'Describe consistent hashing and why naive `hash(key) % N` fails when scaling caches or stateful shards.',
        guidance: 'Modulo N remaps ~((N-1)/N) keys on resize; consistent hashing remaps only ~(K/N) keys using a hash ring and virtual nodes.',
      },
    ],
    extraReferences: [
      {
        title: 'Kubernetes Docs — Configure Liveness, Readiness and Startup Probes',
        url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',
        kind: 'doc',
        note: 'Official guidance preventing cascading restarts from misconfigured probes.',
      },
    ],
  },

  'btree-lsm-indexes': {
    diagramId: 'btree-vs-lsm',
    workedExample: {
      title: 'Why a 100M-row B+Tree lookup stays tiny',
      scenario: '8 KB pages, ~200 keys + pointers per internal node (fan-out = 200).',
      steps: [
        'Depth 1 (root): 200 keys.',
        'Depth 2: 200² = 40,000 keys.',
        'Depth 3: 200³ = 8,000,000 keys.',
        'Depth 4: 200⁴ = 1.6 billion keys -> only 4 page hops (top 2–3 stay hot in RAM buffer pool!).',
      ],
      conclusion: 'Even a billion-row B+Tree needs just 1–2 NVMe page reads in practice.',
    },
    expectedOutput: `Index Scan using idx_orders_user_created on orders
  Index Cond: (user_id = 42)
  Buffers: shared hit=4 read=1
  Execution Time: 0.312 ms`,
    misconceptions: [
      {
        myth: 'Creating an index on every column always makes a database faster.',
        reality: 'Every extra index must be updated on INSERT/UPDATE/DELETE, increasing write amplification, WAL volume, and buffer pool pressure.',
      },
      {
        myth: 'A composite index `(a, b)` accelerates queries filtering only on `b`.',
        reality: 'B+Trees are sorted lexicographically by the leftmost prefix (`a` first, then `b`). Filtering on `b` alone typically falls back to a scan.',
      },
    ],
    commonMistakes: [
      'Putting low-cardinality range columns before equality columns in composite indexes (violating ESR: Equality, Sort, Range).',
      'Running plain `CREATE INDEX` in production instead of `CREATE INDEX CONCURRENTLY`, blocking writes.',
    ],
    exercises: [
      {
        id: 'ex-db-1',
        title: 'Choose composite index column order',
        prompt: 'You run `SELECT id, total FROM orders WHERE tenant_id = $1 AND status = $2 AND created_at > $3 ORDER BY created_at DESC LIMIT 50;`. Write the optimal composite index order and explain why.',
        hints: ['Follow the Equality → Sort → Range rule.'],
        solution: `CREATE INDEX idx_orders_lookup ON orders (tenant_id, status, created_at DESC);
Why: tenant_id and status are exact equality filters narrowing immediately to one slice; created_at DESC matches both the ORDER BY and range predicate without an in-memory sort.`,
        verificationNote: 'Confirm via EXPLAIN (ANALYZE, BUFFERS) that no Sort node appears.',
      },
    ],
    extraQuiz: [
      {
        id: 'q2',
        question: 'Why do LSM-Trees excel at write-heavy workloads compared to B+Trees?',
        options: [
          'They avoid writing to disk entirely',
          'Writes append sequentially to WAL + in-memory MemTable instead of random in-place 8 KB page updates',
          'They never need backups',
          'They store only integers',
        ],
        correctIndex: 1,
        explanation: 'Converting random writes into sequential log + sorted SSTable flushes dramatically boosts write throughput.',
      },
      {
        id: 'q3',
        question: 'What role do Bloom Filters play in LSM-Tree engines like RocksDB or Cassandra?',
        options: [
          'Encrypting data at rest',
          'Quickly proving a key definitely does NOT exist in an SSTable to avoid wasted disk reads',
          'Replacing the WAL',
          'Balancing Raft leaders',
        ],
        correctIndex: 1,
        explanation: 'Probabilistic Bloom filters eliminate unnecessary SSTable lookups during point reads.',
      },
      {
        id: 'q4',
        question: 'A table has index `(tenant_id, created_at)`. Which query uses it LEAST effectively?',
        options: [
          'WHERE tenant_id = 5',
          'WHERE tenant_id = 5 AND created_at > now() - interval \'1 day\'',
          'WHERE created_at > now() - interval \'1 day\'',
          'WHERE tenant_id = 5 ORDER BY created_at DESC LIMIT 10',
        ],
        correctIndex: 2,
        explanation: 'Skipping the leftmost column (`tenant_id`) breaks B+Tree range ordering.',
      },
      {
        id: 'q5',
        question: 'What is a "covering index" (`INCLUDE` columns in Postgres)?',
        options: [
          'An index encrypted with TLS',
          'An index storing extra non-key payload columns so queries satisfy reads via Index-Only Scan without touching the table heap',
          'A full-table copy in Redis',
          'A foreign key constraint',
        ],
        correctIndex: 1,
        explanation: 'Index-Only Scans skip heap fetches entirely, halving I/O on hot read queries.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'What is a Write-Ahead Log (WAL) and why is it written before modifying data pages?',
        guidance: 'Appending intent sequentially to WAL ensures crash durability (atomicity/durability) without syncing scattered random B+Tree pages on every commit.',
      },
      {
        level: 'intermediate',
        question: 'Compare B+Trees vs B-Trees for disk-based database indexes.',
        guidance: 'B+Trees store values only in leaf nodes linked horizontally — maximizing internal node fan-out (shallower tree) and enabling fast range scans.',
      },
      {
        level: 'intermediate',
        question: 'Explain write amplification, read amplification, and space amplification (RUM conjecture).',
        guidance: 'Optimizing one typically worsens another: B+Trees favor read/space, LSM-Trees favor write throughput while paying background compaction overhead.',
      },
      {
        level: 'advanced',
        question: 'Why does PostgreSQL run `CREATE INDEX CONCURRENTLY` slower and what happens if it fails midway?',
        guidance: 'It performs multiple table scans without holding write-blocking locks. A failure leaves an `INVALID` index that wastes write I/O until dropped and rebuilt.',
      },
    ],
  },

  'acid-mvcc-isolation': {
    diagramId: 'mvcc-versions',
    workedExample: {
      title: 'Preventing double-spend on flash inventory',
      scenario: '2 users click "Buy" simultaneously when `stock = 1`.',
      steps: [
        'Naive code: both run `SELECT stock` → see 1 → both execute `UPDATE stock = 0` → oversold!',
        'Atomic conditional update: `UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0 RETURNING stock`.',
        'Postgres holds a row lock: User A succeeds (returns 0), User B matches 0 rows and receives clean 409 Sold Out.',
      ],
      conclusion: 'Push check-and-decrement invariants into atomic SQL statements or `SELECT ... FOR UPDATE`.',
    },
    expectedOutput: `Txn A: UPDATE inventory SET qty = qty - 1 WHERE sku = 'GPU-1' AND qty > 0  -> 1 row updated (qty=0)
Txn B: UPDATE inventory SET qty = qty - 1 WHERE sku = 'GPU-1' AND qty > 0  -> 0 rows updated (Sold Out)`,
    misconceptions: [
      {
        myth: '`READ COMMITTED` prevents lost updates automatically.',
        reality: 'Under `READ COMMITTED`, two transactions doing read-modify-write in application memory can still overwrite each other silently.',
      },
      {
        myth: 'MVCC deletes old rows immediately on `UPDATE`.',
        reality: 'MVCC keeps superseded row versions so active snapshots remain consistent; `VACUUM` reclaims dead tuples asynchronously.',
      },
    ],
    commonMistakes: [
      'Leaving an idle interactive transaction open (`BEGIN;` with no `COMMIT`), blocking VACUUM and bloating tables.',
      'Assuming `SERIALIZABLE` retries never happen — apps MUST retry serialization failures (`40001`).',
    ],
    exercises: [
      {
        id: 'ex-acid-1',
        title: 'Classify the isolation anomaly',
        prompt: 'Txn A reads balance = $100. Txn B withdraws $80 and commits. Txn A reads balance again inside the same transaction and sees $20. Which anomaly occurred, and which minimum SQL isolation level prevents it?',
        hints: ['Distinguish uncommitted dirty reads from committed mid-transaction changes.'],
        solution: `Anomaly: Non-repeatable read (fuzzy read).
Prevented by: REPEATABLE READ (or Snapshot Isolation / SERIALIZABLE).
(Read Committed only prevents Dirty Reads of uncommitted data.)`,
        verificationNote: 'Note that Postgres implements Snapshot Isolation under REPEATABLE READ.',
      },
    ],
    extraQuiz: [
      {
        id: 'q2',
        question: 'Which anomaly occurs when a transaction reads uncommitted changes written by another transaction that later rolls back?',
        options: ['Phantom read', 'Dirty read', 'Write skew', 'Deadlock'],
        correctIndex: 1,
        explanation: 'Dirty reads expose aborted state; Read Committed prevents them.',
      },
      {
        id: 'q3',
        question: 'How does Postgres allow concurrent readers and writers without blocking each other on ordinary queries?',
        options: ['Global write mutex', 'MVCC (Multi-Version Concurrency Control)', 'Disabling ACID', 'Writing only to CSV'],
        correctIndex: 1,
        explanation: 'Each transaction reads a consistent snapshot of row versions stamped with transaction IDs (`xmin`/`xmax`).',
      },
      {
        id: 'q4',
        question: 'What SQL error condition must applications catch and retry when running `SERIALIZABLE` transactions?',
        options: ['404 Not Found', 'Serialization failure (SQLSTATE 40001)', 'Syntax error 42601', 'Connection refused'],
        correctIndex: 1,
        explanation: 'Optimistic serializable checks abort conflicting transactions so the app retries cleanly.',
      },
      {
        id: 'q5',
        question: 'Which concurrency control style works best when conflicts are rare vs extremely frequent on one hot row?',
        options: [
          'Optimistic (version column) for rare conflicts; pessimistic (`FOR UPDATE` / atomic UPDATE) for hot rows',
          'Always optimistic everywhere',
          'Disable transactions on hot rows',
          'Store money in client cookies',
        ],
        correctIndex: 0,
        explanation: 'Optimistic locking avoids holding locks under low contention; pessimistic/atomic avoids retry storms on hot SKUs.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'Walk through all 4 letters of ACID using a bank transfer example.',
        guidance: 'Atomicity (debit+credit both succeed or roll back), Consistency (non-negative invariant), Isolation (concurrent transfers do not corrupt), Durability (WAL survives power loss).',
      },
      {
        level: 'intermediate',
        question: 'What is "write skew" and why can Snapshot Isolation still allow it?',
        guidance: 'Two txns read overlapping precondition (e.g., ≥2 doctors on call), each updates a *different* row, committing together and breaking the invariant. Requires `SERIALIZABLE` or explicit lock.',
      },
      {
        level: 'intermediate',
        question: 'Why does Postgres table bloat happen when a reporting query stays open for 4 hours?',
        guidance: 'The old snapshot pins the minimum transaction horizon; `VACUUM` cannot mark newer dead tuples reusable until it closes.',
      },
      {
        level: 'advanced',
        question: 'Compare pessimistic 2PL (MySQL InnoDB locking) vs optimistic SSI (Postgres Serializable Snapshot Isolation).',
        guidance: '2PL blocks early (risking lock waits/deadlocks); SSI lets readers/writers proceed without blocking and aborts only detected dangerous dependency cycles.',
      },
    ],
    extraReferences: [
      {
        title: 'Designing Data-Intensive Applications — Ch. 7 (Transactions)',
        url: 'https://dataintensive.net/',
        kind: 'book',
        note: 'Definitive walkthrough of MVCC, write skew, phantom reads, and serializability.',
      },
    ],
  },

  'caching-eviction-stampedes': {
    diagramId: 'cache-aside-stampede',
    workedExample: {
      title: 'Impact of hit ratio on origin database load',
      scenario: 'API handles 20,000 RPS; Postgres saturates at 2,000 QPS.',
      steps: [
        'At 90% cache hit rate: 20,000 × 0.10 = 2,000 QPS hits Postgres (right at the cliff!).',
        'If hit rate drops just 5 points to 85%: 20,000 × 0.15 = 3,000 QPS (+50% sudden DB overload!).',
      ],
      conclusion: 'Small hit-ratio regressions amplify DB load dramatically — always size origins for degraded cache hit rates.',
    },
    expectedOutput: `GET product:42 (cache miss) -> singleflight elected 1 leader -> 1 DB query (6 ms)
499 concurrent callers coalesced -> served cached JSON in ~6 ms (vs 500 DB queries!)`,
    misconceptions: [
      {
        myth: 'Setting the same exact TTL (e.g., 3600s) on batch-warmed keys is clean and predictable.',
        reality: 'Synchronized expirations trigger cache avalanches where thousands of keys die together in the same second. Add ±10–20% random jitter.',
      },
      {
        myth: 'Write-through caches are always faster than cache-aside.',
        reality: 'Write-through pays cache + DB latency on every write, polluting RAM with cold items nobody ever reads.',
      },
    ],
    commonMistakes: [
      'Calling `UPDATE cache` instead of `DELETE cache` on writes (stale overwrite races between concurrent writers).',
      'Not caching negative lookups ("not found"), allowing bot scans for nonexistent IDs to hit Postgres (cache penetration).',
    ],
    exercises: [
      {
        id: 'ex-cache-1',
        title: 'Calculate DB traffic multiplication on hit-rate dip',
        prompt: 'Traffic is 50,000 RPS. Redis normally achieves 98% hit rate. During a deployment restart, hit rate falls to 80%. By what factor does Postgres QPS multiply?',
        hints: ['Compare miss ratio (1 - hit rate) before and after.'],
        solution: `Before: 50,000 × (1 - 0.98) = 1,000 QPS
After:  50,000 × (1 - 0.80) = 10,000 QPS
Multiplication factor: 10× jump in DB load from an 18-point hit-rate dip!`,
        verificationNote: 'Warm critical keys or throttle misses before flushing caches.',
      },
    ],
    extraQuiz: [
      {
        id: 'q2',
        question: 'Which mitigation directly stops 500 concurrent requests from hammering Postgres when one hot key expires?',
        options: ['Disable TLS', 'Singleflight request coalescing (or distributed rebuild lock)', 'Lower TTL to 1 second', 'Remove indexes'],
        correctIndex: 1,
        explanation: 'Request coalescing lets exactly one in-flight call recompute the value while others await it.',
      },
      {
        id: 'q3',
        question: 'What is "cache penetration" and how do you defend against it?',
        options: [
          'Queries for nonexistent keys bypassing cache to hit DB — mitigate via short-TTL negative caching or Bloom filters',
          'Redis running out of CPU',
          'TLS downgrade attacks',
          'Browser back-button navigation',
        ],
        correctIndex: 0,
        explanation: 'Caching negative results (e.g., sentinel `NULL` for 30s) shields storage from repeated invalid-ID lookups.',
      },
      {
        id: 'q4',
        question: 'Why does LFU often outperform LRU during a one-off analytical scan?',
        options: [
          'LFU never evicts keys',
          'LFU protects genuinely frequent hot keys from being flushed by single-visit scan items',
          'LRU requires SQL',
          'LFU uses zero RAM',
        ],
        correctIndex: 1,
        explanation: 'Recency-only LRU mistakenly treats freshly scanned cold keys as hotter than long-lived popular keys.',
      },
      {
        id: 'q5',
        question: 'What is the main risk of Write-Behind (Write-Back) caching?',
        options: [
          'Slow read latency',
          'Data loss if the cache node crashes before flushing buffered dirty writes to durable storage',
          'Too many SQL JOINs',
          'Missing CDN headers',
        ],
        correctIndex: 1,
        explanation: 'Write-behind maximizes write throughput by acknowledging from RAM before DB persistence.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'Compare cache-aside, write-through, and write-behind caching patterns.',
        guidance: 'Cache-aside = lazy read/delete on write; write-through = sync DB+cache write; write-behind = async batched DB flush (high speed, durability risk).',
      },
      {
        level: 'intermediate',
        question: 'How would you handle a single celebrity user key driving 40% of reads onto one Redis shard?',
        guidance: 'Add short-TTL in-process L1 caching, replicate read copies of hot keys across shards (`key#1..N`), or serve via Edge CDN.',
      },
      {
        level: 'intermediate',
        question: 'Why add random jitter to cache TTLs?',
        guidance: 'Breaks synchronized expiration spikes (cache avalanches) across keys populated during the same deploy or batch job.',
      },
      {
        level: 'advanced',
        question: 'Explain probabilistic early expiration (XFetch) and why it avoids lock contention under stampedes.',
        guidance: 'Near expiry, each request computes a tiny probability of proactively recomputing in background so hot keys stay fresh before hard TTL hits zero.',
      },
    ],
  },

  'replication-quorums-cap': {
    diagramId: 'quorum-replication',
    workedExample: {
      title: 'Checking quorum overlap math for N = 5',
      scenario: 'A distributed KV store runs across 5 nodes (N = 5).',
      steps: [
        'Strong overlap option: W = 3, R = 3 → 3 + 3 = 6 > 5 (tolerates 2 dead nodes on both reads & writes!).',
        'Fast-write option: W = 1, R = 5 → still satisfies W + R > N, but a single dead node blocks reads.',
        'Weak/AP option: W = 2, R = 2 → 4 ≤ 5 (possible stale reads during partitions, low latency).',
      ],
      conclusion: 'Always evaluate BOTH `W + R > N` (freshness) AND `N - max(W, R)` (fault tolerance).',
    },
    expectedOutput: `N=3, W=2, R=2  =>  W+R=4 > 3 (quorum overlap: YES, survives 1 node failure)
N=3, W=1, R=1  =>  W+R=2 <= 3 (eventual consistency: stale reads possible)`,
    misconceptions: [
      {
        myth: 'CAP theorem says you can pick any 2 of C, A, P permanently.',
        reality: 'Network partitions (P) are inevitable in distributed systems; CAP is really a choice between Consistency (CP) and Availability (AP) *during* a partition.',
      },
      {
        myth: 'Sloppy quorums provide strong linearizable consistency.',
        reality: 'Writing to fallback nodes outside the home replica set keeps writes available (AP) but violates strict quorum intersection until hinted handoff completes.',
      },
    ],
    commonMistakes: [
      'Routing a user’s profile update to the primary and immediately reading from an async replica (breaking read-your-writes).',
      'Ignoring PACELC — even when there is NO partition, you still trade Latency vs Consistency.',
    ],
    exercises: [
      {
        id: 'ex-cap-1',
        title: 'Choose N, W, R for a read-heavy strong-read catalog',
        prompt: 'With N = 5 replicas, pick W and R such that (1) reads stay fast with minimal fan-out, (2) W + R > N, and (3) the system tolerates 1 node crash for reads and writes.',
        hints: ['Try R = 2 so reads only query 2 replicas.'],
        solution: `Pick R = 2, W = 4 (Wait: 4 + 2 = 6 > 5!).
Reads tolerate up to 3 dead nodes (very fast), writes tolerate 1 dead node, and every read overlaps at least 1 replica holding the latest write.`,
        verificationNote: 'Confirm: if 2 nodes die during a write, writes stall until a 4th node returns.',
      },
    ],
    extraQuiz: [
      {
        id: 'q2',
        question: 'With N = 3 replicas, which (W, R) combination guarantees quorum overlap?',
        options: ['W=1, R=1', 'W=1, R=2', 'W=2, R=2', 'W=2, R=1'],
        correctIndex: 2,
        explanation: 'W + R must strictly exceed N. 2 + 2 = 4 > 3 guarantees at least one shared replica.',
      },
      {
        id: 'q3',
        question: 'What does PACELC add beyond the CAP theorem?',
        options: [
          'It replaces DNS with HTTP/3',
          'Else (when there is NO partition), systems still trade Latency (EL) vs Consistency (EC)',
          'It proves distributed databases cannot scale',
          'It mandates SQL over NoSQL',
        ],
        correctIndex: 1,
        explanation: 'Sync replication adds latency even during healthy operation; PACELC models everyday normal-mode trade-offs.',
      },
      {
        id: 'q4',
        question: 'How do you fix "I updated my bio and refreshed the page, but still saw my old bio"?',
        options: [
          'Delete the read replicas',
          'Read-your-writes consistency (route recent writer reads to primary or pin by WAL LSN)',
          'Switch from JSON to XML',
          'Disable browser caching only',
        ],
        correctIndex: 1,
        explanation: 'Routing the author’s own immediate reads to the primary (or a replica caught up past the write LSN) eliminates visible lag.',
      },
      {
        id: 'q5',
        question: 'What does "anti-entropy" do in leaderless replicated stores like DynamoDB/Cassandra?',
        options: [
          'Deletes old users automatically',
          'Runs background Merkle-tree comparisons to reconcile diverged replicas after partitions heal',
          'Replaces TLS certificates',
          'Flushes CPU caches',
        ],
        correctIndex: 1,
        explanation: 'Read repair fixes accessed keys on demand; background anti-entropy fixes cold keys that missed writes.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'Explain synchronous vs asynchronous replication trade-offs.',
        guidance: 'Sync guarantees zero data loss on leader crash but adds cross-AZ/region latency and blocks if follower stalls; async is fast/available but risks losing recent commits.',
      },
      {
        level: 'intermediate',
        question: 'What is a hot partition / hot key and how do you mitigate it?',
        guidance: 'Skewed traffic hits one shard (e.g., celebrity account or timestamp key). Mitigate via salted/sharded keys, local caching, or adaptive splitting.',
      },
      {
        level: 'intermediate',
        question: 'Compare read repair vs hinted handoff in leaderless replication.',
        guidance: 'Hinted handoff buffers missed writes temporarily until a downed node returns; read repair updates stale replicas discovered during quorum reads.',
      },
      {
        level: 'advanced',
        question: 'Does `W + R > N` alone guarantee strict linearizability? Why or why not?',
        guidance: 'No! Concurrent writes, clock skew, sloppy quorums, and partial failures can still produce non-linearizable reads without read-repair-before-return or consensus protocols.',
      },
    ],
    extraReferences: [
      {
        title: 'Dynamo: Amazon’s Highly Available Key-value Store (SOSP 2007)',
        url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf',
        kind: 'paper',
        note: 'Seminal paper defining sloppy quorums, hinted handoff, vector clocks, and Merkle anti-entropy.',
      },
    ],
  },

  'consensus-raft-split-brain': {
    diagramId: 'raft-election',
    workedExample: {
      title: 'Why an odd cluster size (3 or 5) beats even (4)',
      scenario: 'Compare fault tolerance of a 4-node Raft cluster vs a 3-node or 5-node cluster.',
      steps: [
        '3 nodes: majority = 2 → survives 1 node failure.',
        '4 nodes: majority = 3 → STILL survives only 1 node failure (2 dead leaves 2 < 3!).',
        '5 nodes: majority = 3 → survives 2 node failures.',
      ],
      conclusion: 'Always deploy odd-numbered consensus clusters (3, 5, 7) — even sizes add cost/latency without extra quorum fault tolerance.',
    },
    expectedOutput: `Node A (paused, stale token=4) writes to storage -> REJECTED (4 < current lastToken 5)
Node B (new leader, token=5) writes to storage   -> COMMITTED (lastToken = 5)`,
    misconceptions: [
      {
        myth: 'A TTL-based Redis lock alone prevents two workers from corrupting shared state.',
        reality: 'If Worker A pauses during a GC stall past its TTL, Worker B takes the lock and both can write concurrently unless storage validates monotonically increasing fencing tokens.',
      },
      {
        myth: 'NTP keeps datacenter clocks synchronized accurately enough to order distributed events strictly.',
        reality: 'Clock drift and NTP backward jumps break wall-clock ordering; consensus relies on logical terms/Lamport timestamps, never wall clocks.',
      },
    ],
    commonMistakes: [
      'Deploying consensus clusters across 2 AZs instead of 3 (losing the 1-AZ majority makes writes unavailable).',
      'Ignoring quorum write latency when sizing etcd/ZooKeeper for high-churn ephemeral locks.',
    ],
    exercises: [
      {
        id: 'ex-raft-1',
        title: 'Trace a split-brain fencing scenario',
        prompt: 'Worker 1 acquires lock token 12, then freezes for 15s (TTL = 10s). Worker 2 acquires lock token 13 and writes balance = $500 (storage records token 13). Worker 1 wakes up and tries to write balance = $300 with token 12. What MUST happen?',
        hints: ['Storage compares incoming token against highest accepted token.'],
        solution: `Storage checks: incoming token (12) < last_accepted_token (13).
Write is REJECTED atomically with a fencing error! Worker 1's stale state cannot overwrite Worker 2's valid commit.`,
        verificationNote: 'Lock TTL alone is a hint; storage-enforced fencing provides safety.',
      },
    ],
    extraQuiz: [
      {
        id: 'q2',
        question: 'How many node failures can a 5-node Raft cluster tolerate while continuing to commit writes?',
        options: ['1', '2', '3', '4'],
        correctIndex: 1,
        explanation: 'Majority of 5 is 3. Up to 2 nodes can fail while 3 remain healthy to elect a leader and commit.',
      },
      {
        id: 'q3',
        question: 'Why does Raft randomize election timeouts across follower nodes?',
        options: [
          'To encrypt RPC traffic',
          'To prevent perpetual split votes where multiple candidates run simultaneously',
          'To compress log entries',
          'To avoid needing disk fsync',
        ],
        correctIndex: 1,
        explanation: 'Randomized timeouts make one follower time out first, win the majority cleanly, and suppress rivals.',
      },
      {
        id: 'q4',
        question: 'What is the fundamental role of a fencing token?',
        options: [
          'Speed up DNS lookups',
          'Let storage reject delayed writes from a stale lock holder whose lease already expired',
          'Replace HTTP cookies',
          'Shrink Docker images',
        ],
        correctIndex: 1,
        explanation: 'Monotonic fencing tokens eliminate silent corruption caused by GC pauses or network stalls.',
      },
      {
        id: 'q5',
        question: 'Why is a 4-node Raft cluster rarely recommended over a 3-node cluster?',
        options: [
          'Raft forbids even numbers',
          'Both 3 and 4 nodes tolerate only 1 failure (majority of 4 is 3), so the 4th node adds cost without extra fault tolerance',
          '4 nodes cannot elect a leader',
          '3 nodes are faster than 2',
        ],
        correctIndex: 1,
        explanation: 'Fault tolerance equals floor((N-1)/2); 3 and 4 both equal 1.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'What is split-brain in a distributed system?',
        guidance: 'Two partitions both believe they are the sole leader and accept conflicting writes simultaneously, causing data divergence.',
      },
      {
        level: 'intermediate',
        question: 'Walk through the three states of a Raft node (Follower, Candidate, Leader).',
        guidance: 'Followers wait for heartbeats -> timeout triggers Candidate incrementing term & requesting votes -> majority wins Leader.',
      },
      {
        level: 'intermediate',
        question: 'Why must consensus nodes `fsync` their WAL before replying to AppendEntries or RequestVote?',
        guidance: 'Otherwise a crashed node could reboot having forgotten a vote or committed term, risking double leaders in the same term.',
      },
      {
        level: 'advanced',
        question: 'Compare Two-Phase Commit (2PC) against Raft consensus on failure resilience.',
        guidance: '2PC blocks participants holding locks if the coordinator crashes mid-commit; Raft tolerates minority node failures automatically via majority election.',
      },
    ],
    extraReferences: [
      {
        title: 'In Search of an Understandable Consensus Algorithm (Raft Paper)',
        url: 'https://raft.github.io/raft.pdf',
        kind: 'paper',
        note: 'Original Diego Ongaro & John Ousterhout specification of Raft.',
      },
    ],
  },

  'serving-llms-kv-cache': {
    diagramId: 'llm-kv-cache',
    workedExample: {
      title: 'Estimating KV-cache HBM footprint per request',
      scenario: 'Simplified 32-layer model, hidden dim 4096 (FP16 = 2 bytes), 4,096 context tokens (no GQA compression).',
      steps: [
        'Per token across K + V + all layers: 2 (K&V) × 32 layers × 4096 dim × 2 bytes = 524,288 bytes (512 KB/token).',
        '4,096 tokens × 512 KB ≈ 2.0 GB KV cache per concurrent user!',
        'On an 80 GB GPU with ~16 GB weights, only ~30 full 4K requests fit concurrently without GQA/FP8 quantization.',
      ],
      conclusion: 'Memory bandwidth and KV-cache capacity — not raw FLOPs — govern real LLM serving concurrency and cost.',
    },
    expectedOutput: `Static batching:   wait for longest 800-tok reply -> idle GPU slots waste ~60% throughput
Continuous batching: swap finished slot immediately -> ~2.4× tokens/sec higher throughput`,
    misconceptions: [
      {
        myth: 'LLM generation speed is always limited by GPU matrix compute (FLOPs).',
        reality: 'Prefill is compute-bound, but token-by-token decode reads all model weights + KV cache from HBM for a single new token — making it memory-bandwidth bound.',
      },
      {
        myth: 'Scaling LLMs works identically to stateless REST APIs behind Round Robin.',
        reality: 'Prefix/KV caching makes prompt-affinity routing much cheaper because repeated system prompts stay warm on the same GPU worker.',
      },
    ],
    commonMistakes: [
      'Using static request batching where short 20-token completions stall waiting for one 2,000-token essay.',
      'Not capping `max_tokens` or per-tenant token budgets, leaving one runaway prompt to exhaust HBM.',
    ],
    exercises: [
      {
        id: 'ex-ai-1',
        title: 'Estimate concurrent requests fitting in GPU HBM',
        prompt: 'An 80 GB HBM GPU holds 24 GB of FP16 weights + 6 GB runtime overhead. Each active request requires 2.5 GB of KV cache. How many full requests fit concurrently?',
        hints: ['Subtract weights and overhead from 80 GB first.'],
        solution: `Free HBM for KV cache = 80 - 24 - 6 = 50 GB
Concurrent requests = 50 GB / 2.5 GB = 20 requests max
(With FP8 KV quantization halving cache to 1.25 GB/req -> 40 concurrent requests.)`,
        verificationNote: 'Always leave headroom for CUDA activations and paged-block fragmentation.',
      },
    ],
    extraQuiz: [
      {
        id: 'q2',
        question: 'Which LLM serving phase is primarily memory-bandwidth bound?',
        options: ['Tokenization', 'Autoregressive decode phase (TPOT)', 'DNS lookup', 'RAG vector upsert'],
        correctIndex: 1,
        explanation: 'Decode loads billions of parameters + KV cache from HBM per generated token.',
      },
      {
        id: 'q3',
        question: 'What problem does PagedAttention (vLLM) solve?',
        options: [
          'Encrypting prompts',
          'Eliminating contiguous KV-cache HBM fragmentation via OS-style virtual memory pages',
          'Replacing GPUs with HDDs',
          'Removing attention layers',
        ],
        correctIndex: 1,
        explanation: 'PagedAttention allocates fixed-size non-contiguous KV blocks, dramatically raising usable concurrency.',
      },
      {
        id: 'q4',
        question: 'What metric measures how quickly a user sees the FIRST streamed token?',
        options: ['TPOT (Time Per Output Token)', 'TTFT (Time To First Token)', 'MTTR', 'RPO'],
        correctIndex: 1,
        explanation: 'TTFT reflects queueing wait + prompt prefill duration.',
      },
      {
        id: 'q5',
        question: 'Why does Grouped-Query Attention (GQA) dramatically lower serving costs?',
        options: [
          'Removes softmax',
          'Shares K/V heads across multiple query heads, shrinking KV-cache HBM size several-fold',
          'Eliminates tokenization',
          'Runs purely inside browsers',
        ],
        correctIndex: 1,
        explanation: 'Smaller KV caches let far more concurrent users share the same GPU.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'Why do chat apps stream LLM output token-by-token using SSE instead of waiting for the full response?',
        guidance: 'Streaming masks multi-second total completion time by delivering low TTFT and immediate perceived responsiveness.',
      },
      {
        level: 'intermediate',
        question: 'Explain continuous (iteration-level) batching versus static batching.',
        guidance: 'Continuous batching inserts new requests and evicts finished sequences after every single decode step, avoiding padded idle GPU slots.',
      },
      {
        level: 'intermediate',
        question: 'How does semantic/prefix caching cut inference cost in enterprise RAG systems?',
        guidance: 'Shared system prompts and common document chunks reuse precomputed KV tensors instead of recomputing prefill repeatedly.',
      },
      {
        level: 'advanced',
        question: 'Explain speculative decoding and why it speeds up decode without hurting output quality.',
        guidance: 'A tiny draft model proposes K tokens quickly; the target model verifies all K in one parallel forward pass, guaranteeing identical distribution when rejecting mismatches.',
      },
    ],
    extraReferences: [
      {
        title: 'Efficient Memory Management for LLM Serving with PagedAttention (vLLM)',
        url: 'https://arxiv.org/abs/2309.06180',
        kind: 'paper',
        note: 'Introduced OS-inspired virtual paging for GPU KV caches.',
      },
    ],
  },

  'writing-rfcs-and-adrs': {
    diagramId: 'adr-lifecycle',
    workedExample: {
      title: 'Evaluating two RFC pitches objectively',
      scenario: 'Proposal A proposes introducing Kafka for 15 emails/min. Proposal B uses Postgres transactional outbox + worker.',
      steps: [
        'Context: 15/min = 0.25/sec; team already operates Postgres with backups & alerts.',
        'Kafka adds 3+ brokers/KRaft controllers, schema registry, consumer lag monitoring, and on-call burden.',
        'Postgres outbox satisfies at-least-once durability in 20 lines of code with zero new infra.',
      ],
      conclusion: 'Record explicit revisit trigger: "Re-evaluate Kafka when sustained event throughput exceeds 2,000 events/sec or >4 independent consumers appear."',
    },
    expectedOutput: `ADR-014: Use Postgres Transactional Outbox for Email Events
Status: Accepted | Revisit when: throughput > 2,000/s or > 4 consumer teams
Trade-off accepted: minor polling query overhead vs zero Kafka cluster ops`,
    misconceptions: [
      {
        myth: 'A longer RFC with more diagrams proves stronger engineering judgment.',
        reality: 'Great RFCs are short, candid about downsides, quantify assumptions, and highlight explicit non-goals.',
      },
      {
        myth: 'An ADR is obsolete once the code ships.',
        reality: 'Its primary value comes 12–24 months later when engineers ask *why* an unusual constraint or rejected option was chosen.',
      },
    ],
    commonMistakes: [
      'Listing only pros of the favored option and setting up weak strawman alternatives.',
      'Omitting rollback/migration plan and operational ownership (who gets paged at 3 AM?).',
    ],
    exercises: [
      {
        id: 'ex-adr-1',
        title: 'Write a revisit trigger for an ADR',
        prompt: 'You chose a single Postgres primary (32 vCPU) over horizontal sharding for a B2B SaaS app at 500 writes/sec. Write a crisp, measurable 1-sentence revisit trigger.',
        hints: ['Bind the trigger to concrete CPU/IOPS/storage/latency thresholds, not vague time ("later").'],
        solution: `Revisit sharding when sustained peak write throughput exceeds 6,000 TPS, primary CPU averages >65% after index tuning, or single-table storage crosses 4 TB.`,
        verificationNote: 'Measurable triggers remove premature bikeshedding while giving teams clear warning.',
      },
    ],
    extraQuiz: [
      {
        id: 'q2',
        question: 'Which section separates a strong ADR from a promotional pitch?',
        options: [
          'Colorful clip art',
          'Honest trade-offs, rejected alternatives, and measurable revisit triggers',
          'Omitting risks so reviewers approve faster',
          'Listing every library version ever considered',
        ],
        correctIndex: 1,
        explanation: 'Candidly naming downsides and rejected options builds durable institutional trust.',
      },
      {
        id: 'q3',
        question: 'Where should Architecture Decision Records live in most engineering organizations?',
        options: [
          'In private DMs',
          'Version-controlled inside the repository (`docs/adr/`) alongside the code they govern',
          'Inside temporary slide decks',
          'Only verbally during meetings',
        ],
        correctIndex: 1,
        explanation: 'Keeping ADRs in Git preserves review history, PR links, and discoverability.',
      },
      {
        id: 'q4',
        question: 'What does an explicit "Non-Goals" section prevent during RFC review?',
        options: [
          'Unit tests from running',
          'Scope creep and unproductive debates over out-of-scope future features',
          'Database indexing',
          'TLS renewal',
        ],
        correctIndex: 1,
        explanation: 'Clear boundaries keep design discussions focused on the actual problem.',
      },
      {
        id: 'q5',
        question: 'When should you propose "do nothing" as an alternative inside an RFC?',
        options: [
          'Never',
          'Whenever it clarifies the true cost of the status quo and validates that solving the problem pays for the complexity',
          'Only in legal documents',
          'Only after an outage',
        ],
        correctIndex: 1,
        explanation: 'Benchmarking proposals against doing nothing prevents resume-driven architecture.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'What is the difference between an RFC (design doc) and an ADR?',
        guidance: 'An RFC explores a proposed change before building; an ADR captures the compact immutable record of a specific decision and why alternatives lost.',
      },
      {
        level: 'intermediate',
        question: 'How do you handle strong disagreement from a staff reviewer on your RFC?',
        guidance: 'Separate facts from preferences, prototype or benchmark disputed assumptions, quantify trade-offs, and escalate to a clear decision owner ("disagree and commit").',
      },
      {
        level: 'intermediate',
        question: 'What operational questions should every production design doc answer before launch?',
        guidance: 'SLOs/alerts, blast radius, rollback plan, backfill/migration safety, rate limits, backup/restore drill, and on-call ownership.',
      },
      {
        level: 'advanced',
        question: 'Explain Amazon’s "one-way door vs two-way door" framing and how it shapes RFC depth.',
        guidance: 'Reversible choices (two-way doors) should move fast with light docs; irreversible migrations/public APIs (one-way doors) merit rigorous review.',
      },
    ],
    extraReferences: [
      {
        title: 'Documenting Architecture Decisions (Michael Nygard)',
        url: 'https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions',
        kind: 'blog',
        note: 'The original concise ADR format adopted across software teams worldwide.',
      },
    ],
  },
};
