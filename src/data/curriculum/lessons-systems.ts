import type { Lesson } from './types';

export const SYSTEMS_LESSONS: Lesson[] = [
  {
    id: 'load-balancing-scaling',
    domainId: 'backend-apis',
    moduleId: 'm-api-design',
    title: 'Load Balancing & Horizontal Scaling',
    summary:
      'Scale stateless services cleanly across zones with L4/L7 balancing, health checks, graceful draining, and consistent hashing.',
    difficulty: 'intermediate',
    estimatedMinutes: 16,
    prerequisites: ['api-idempotency-rate-limiting'],
    relatedLessonIds: ['api-idempotency-rate-limiting', 'caching-eviction-stampedes'],
    labId: 'load-balancing',
    learningObjectives: [
      'Compare L4 TCP balancing vs L7 HTTP-aware routing.',
      'Select Round Robin, Least Connections, or Consistent Hashing for the workload.',
      'Design zero-downtime deploys using readiness probes and graceful draining.',
    ],
    tags: ['load-balancer', 'l4', 'l7', 'consistent-hashing', 'scaling'],
    introduction:
      'When a single server hits CPU or memory limits, buying a bigger box (vertical scaling) hits a ceiling and creates a single point of failure. Load balancers let you place many commodity servers behind one endpoint and route traffic safely across healthy instances.',
    whyItMatters:
      'A load balancer is your primary defense against hardware failures, rolling deploy blips, and sudden viral traffic spikes.',
    analogy:
      'A busy restaurant host directs incoming guests to the waiter with the fewest active tables — and immediately stops seating tables assigned to someone who stepped out.',
    technicalExplanation: [
      'L4 balancers forward TCP/UDP packets without inspecting HTTP payloads — ultra-fast and ideal for raw socket or database proxies. L7 balancers terminate TLS and route on URL path, host header, or JWT claims.',
      'Round Robin works well when all requests cost equal work. Least Connections handles mixed fast/slow requests better by preventing slow queries from piling onto one box. Consistent Hashing pins a key (e.g., shard or cache) so adding/removing a node only remaps ~1/N keys.',
      'Active health checks pull failing instances out of rotation before users experience sustained errors; graceful connection draining lets in-flight requests finish during rollouts.',
    ],
    internalWorking: [
      '1. Health checker probes `/readyz` every few seconds (checks DB/pool readiness, not just process uptime).',
      '2. Incoming TLS session terminates at the L7 proxy.',
      '3. Algorithm selects a healthy upstream backend (e.g., fewest active requests).',
      '4. During deploy, pod receives SIGTERM -> flips `/readyz` to 503 -> drains in-flight requests -> exits.',
    ],
    visualHint: {
      caption: 'Choosing an algorithm:',
      steps: [
        'Uniform stateless requests -> Round Robin',
        'Variable latency / streaming -> Least Connections',
        'Local cache / stateful shards -> Consistent Hashing (with virtual nodes)',
      ],
    },
    practicalExample: {
      title: 'Separating /livez from /readyz health endpoints',
      description: 'Never restart a healthy app just because its database briefly blipped — use readiness to stop traffic instead.',
      language: 'ts',
      code: `app.get('/livez', (_req, res) => res.status(200).send('ok'));

app.get('/readyz', async (_req, res) => {
  if (isShuttingDown) return res.status(503).send('draining');
  const dbOk = await pingDatabase(1000);
  return dbOk ? res.status(200).send('ready') : res.status(503).send('db_down');
});`,
    },
    failureScenarios: [
      {
        title: 'Thundering herd after node restart',
        cause: 'A newly booted JVM/cache node receives full traffic before JIT warmup and caches populate.',
        mitigation: 'Use slow-start / weighted ramp-up in the load balancer.',
      },
      {
        title: 'Liveness probe restarts entire fleet',
        cause: '`/livez` checks the database; a brief DB blip causes every pod to crash-loop simultaneously.',
        mitigation: 'Keep liveness strictly local to process health; put dependency checks only in readiness (carefully!).',
      },
    ],
    alternatives: [
      {
        option: 'L4 Load Balancer (NLB)',
        strengths: 'Lowest latency, preserves client IP, millions of PPS',
        weaknesses: 'No path/header routing, harder sticky session control',
        bestFor: 'WebSockets, gRPC/TLS passthrough, ingress front doors',
      },
      {
        option: 'L7 Reverse Proxy (ALB/Envoy)',
        strengths: 'Rich routing, retries, circuit breaking, WAF',
        weaknesses: 'Slightly higher CPU and memory cost per connection',
        bestFor: 'HTTP APIs, microservices, canary splits',
      },
    ],
    interviewQuestions: [
      {
        level: 'intermediate',
        question: 'Why does modulo hashing (`hash(key) % N`) break caches when a node dies?',
        guidance: 'Changing N remaps almost every key simultaneously, causing a massive cache miss storm; consistent hashing minimizes churn to ~1/N.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which load balancing algorithm best handles requests with widely varying processing times?',
        options: ['Static Round Robin', 'Least Connections', 'Always pick server 0', 'Alphabetical DNS'],
        correctIndex: 1,
        explanation: 'Least Connections routes new traffic away from instances bogged down with slow requests.',
      },
    ],
    summaryPoints: [
      'Use L4 for raw throughput and L7 for HTTP-aware routing, retries, and canary deploys.',
      'Pair readiness probes with graceful draining for zero-downtime releases.',
      'Test Round Robin, Least Connections, and node failures live inside the Load Balancing Lab.',
    ],
    nextLessonId: 'btree-lsm-indexes',
    references: [
      {
        title: 'Envoy Proxy Architecture Overview',
        url: 'https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/arch_overview',
        kind: 'doc',
        note: 'Deep reference on L7 load balancing, health checking, and outlier detection.',
      },
    ],
  },
  {
    id: 'btree-lsm-indexes',
    domainId: 'databases',
    moduleId: 'm-db-internals',
    title: 'B-Tree & LSM Indexes Under the Hood',
    summary:
      'See how databases locate one row among billions in milliseconds — comparing B+Tree page lookups with LSM-Tree write amplification.',
    difficulty: 'intermediate',
    estimatedMinutes: 20,
    prerequisites: ['cpu-memory-storage'],
    relatedLessonIds: ['acid-mvcc-isolation', 'caching-eviction-stampedes'],
    labId: 'btree-acid',
    learningObjectives: [
      'Calculate why a 3–4 level B+Tree indexes hundreds of millions of rows.',
      'Explain LSM-Trees, memtables, SSTables, compaction, and Bloom filters.',
      'Choose between read-optimized B-Trees and write-optimized LSM engines.',
    ],
    tags: ['database', 'btree', 'lsm', 'sstable', 'bloom-filter', 'index'],
    introduction:
      'Without an index, finding a user by email inside a 100-million-row table means reading every single row from disk (O(N)). Indexes trade extra storage and slightly slower writes to turn scans into O(log N) pinpoint lookups.',
    whyItMatters:
      'The single biggest cause of sudden production database CPU spikes is a missing index, wrong composite column order, or misunderstanding write amplification on high-ingest tables.',
    analogy:
      'A B+Tree is like a printed book’s alphabetical index at the back that jumps straight to the exact page. An LSM-Tree is like jotting new entries onto a scratchpad in chronological order and occasionally merging sorted notebooks overnight.',
    technicalExplanation: [
      'B+Trees store sorted keys inside fixed-size pages (typically 8–16 KB) with high fan-out (~200–500 keys per page). A tree of height 4 indexes billions of rows in just 3–4 page hops (and top levels stay pinned in RAM).',
      'LSM-Trees (RocksDB, Cassandra, ScyllaDB) buffer writes into an in-memory sorted MemTable (+ append-only WAL), then flush immutable sorted SSTables sequentially to disk. Background compaction merges overlapping SSTables.',
      'Because reads may check multiple SSTable levels, LSM engines place Bloom filters in memory to skip files guaranteed not to contain the key.',
    ],
    internalWorking: [
      'B+Tree lookup: root page in buffer pool -> binary search child pointer -> internal node -> leaf page -> heap tuple.',
      'LSM write: append WAL -> insert MemTable (fast sequential I/O) -> flush SSTable when full -> async compaction.',
      'Composite index `(tenant_id, created_at)`: supports `WHERE tenant_id = ?` and range scans on `created_at`, NOT standalone `created_at` filters.',
    ],
    visualHint: {
      caption: 'B+Tree vs full table scan at 10,000,000 rows:',
      steps: [
        'Sequential full scan: visits ~10,000,000 rows (hundreds of MB to GB read)',
        'B+Tree depth 4: checks ~4 pages (32 KB total, top 2–3 cached in RAM!)',
        'LSM with Bloom filter: 1 MemTable check + 0–1 disk reads for missing keys',
      ],
    },
    practicalExample: {
      title: 'Verify index usage with EXPLAIN ANALYZE',
      description: 'Always check whether Postgres chose an Index Scan or fell back to a Seq Scan before guessing.',
      language: 'sql',
      code: `-- Leftmost prefix rule: tenant_id first, then sort/range column
CREATE INDEX idx_orders_tenant_created
  ON orders (tenant_id, created_at DESC);

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_cents
FROM orders
WHERE tenant_id = 42 AND created_at >= now() - interval '7 days'
ORDER BY created_at DESC
LIMIT 50;`,
    },
    failureScenarios: [
      {
        title: 'Write amplification from over-indexing',
        cause: 'Adding 12 secondary indexes forces every single INSERT/UPDATE to mutate 12 B+Trees and WAL pages.',
        mitigation: 'Audit unused indexes regularly (`pg_stat_user_indexes`) and use partial indexes where selective.',
      },
      {
        title: 'Compaction storms in LSM engines',
        cause: 'Sustained heavy writes outpace background SSTable merges, ballooning read latency and disk usage.',
        mitigation: 'Leave 30–50% disk headroom, tune leveled vs tiered compaction, and rate-limit burst backfills.',
      },
    ],
    alternatives: [
      {
        option: 'B+Tree (Postgres, InnoDB)',
        strengths: 'Predictable low read latency, fast range scans, in-place updates',
        weaknesses: 'Random I/O and page fragmentation under heavy writes',
        bestFor: 'General OLTP and mixed read/write workloads',
      },
      {
        option: 'LSM-Tree (RocksDB, Cassandra)',
        strengths: 'Massive sequential write throughput, strong compression',
        weaknesses: 'Compaction spikes, higher tail read latency on misses without Bloom filters',
        bestFor: 'Time-series logs, telemetry, write-heavy KV stores',
      },
    ],
    interviewQuestions: [
      {
        level: 'intermediate',
        question: 'Why does Postgres refuse to use a composite index on `(a, b)` when a query only filters `WHERE b = 10`?',
        guidance: 'The index is sorted primarily by `a`; values of `b` are scattered across every subtree of `a`.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What role does a Bloom filter serve in an LSM-Tree database?',
        options: ['Compresses table rows', 'Quickly proves a key does NOT exist in an SSTable to skip disk reads', 'Encrypts SSTables at rest', 'Replaces the write-ahead log'],
        correctIndex: 1,
        explanation: 'Bloom filters have zero false negatives: if it says "not present", the database safely skips reading that SSTable.',
      },
    ],
    summaryPoints: [
      'B+Trees optimize predictable point and range reads via shallow high-fan-out pages.',
      'LSM-Trees turn random writes into sequential SSTable flushes managed by compaction.',
      'Step through a live B-Tree lookup vs full scan inside the B-Tree & ACID Lab.',
    ],
    nextLessonId: 'acid-mvcc-isolation',
    references: [
      {
        title: 'PostgreSQL Documentation — Indexes and EXPLAIN',
        url: 'https://www.postgresql.org/docs/current/indexes.html',
        kind: 'doc',
        note: 'Official reference covering B-Tree, GIN, GiST, BRIN, and partial indexes.',
      },
      {
        title: 'Database Internals (Alex Petrov)',
        url: 'https://www.databass.dev/',
        kind: 'book',
        note: 'Detailed breakdown of B-Tree page layout, LSM compaction, and distributed consensus.',
      },
    ],
  },
  {
    id: 'acid-mvcc-isolation',
    domainId: 'databases',
    moduleId: 'm-db-internals',
    title: 'ACID Transactions, MVCC & Isolation Levels',
    summary:
      'Learn how WAL preserves durability, how MVCC lets readers never block writers, and which anomalies each SQL isolation level allows.',
    difficulty: 'intermediate',
    estimatedMinutes: 22,
    prerequisites: ['btree-lsm-indexes'],
    relatedLessonIds: ['replication-quorums-cap', 'btree-lsm-indexes'],
    labId: 'btree-acid',
    learningObjectives: [
      'Define Atomicity, Consistency, Isolation, and Durability operationally.',
      'Explain how MVCC keeps old row versions and why databases need vacuuming.',
      'Prevent lost updates and write skew under Read Committed vs Repeatable Read vs Serializable.',
    ],
    tags: ['acid', 'mvcc', 'isolation', 'wal', 'postgres', 'transactions'],
    introduction:
      'Databases routinely process thousands of overlapping reads and writes every second — yet somehow your bank transfer never deducts money without crediting the recipient, even if power cuts out mid-transaction.',
    whyItMatters:
      'Relying on the default `READ COMMITTED` level without understanding anomalies causes subtle financial double-spends, inventory oversells, and corrupted counters that only surface under peak traffic.',
    analogy:
      'MVCC is like giving every reader a timestamped photocopy of the ledger while writers append new versioned lines in a separate ink — nobody blocks anybody just to read.',
    technicalExplanation: [
      'Durability and Atomicity come from Write-Ahead Logging (WAL): changes are appended sequentially and `fsync`ed to disk before a COMMIT returns. On crash, committed records replay and uncommitted ones roll back.',
      'MVCC (Multi-Version Concurrency Control) tags row versions with transaction IDs (`xmin`/`xmax` in Postgres). Readers see a consistent snapshot without blocking writers, though obsolete versions must be reclaimed by `VACUUM`.',
      'Isolation levels trade throughput for anomaly protection: Read Committed prevents dirty reads; Repeatable Read adds snapshot consistency; Serializable prevents write skew (e.g., two on-call doctors both removing themselves simultaneously).',
    ],
    internalWorking: [
      '1. BEGIN allocates a transaction snapshot.',
      '2. UPDATE inserts a new tuple version and marks the old version expired (`xmax`).',
      '3. Changes append to the WAL buffer.',
      '4. COMMIT flushes WAL with `fsync`; only then does the new version become visible to other transactions.',
      '5. Background autovacuum purges dead tuples no active snapshot can observe.',
    ],
    visualHint: {
      caption: 'SQL Isolation anomaly matrix:',
      steps: [
        'Read Uncommitted -> Dirty Read possible',
        'Read Committed (Postgres default) -> Non-repeatable Read & Phantom possible',
        'Repeatable Read / Snapshot -> Write Skew still possible!',
        'Serializable (SSI / 2PL) -> Prevents all anomalies (may require retry on conflict)',
      ],
    },
    practicalExample: {
      title: 'Atomic conditional decrement to prevent inventory oversell',
      description: 'Instead of SELECT-then-UPDATE in app code (race condition), enforce the invariant atomically in SQL.',
      language: 'sql',
      code: `UPDATE inventory
SET stock = stock - $1
WHERE sku = $2 AND stock >= $1
RETURNING stock;
-- If 0 rows returned, item is out of stock (safe under concurrent checkouts).`,
    },
    failureScenarios: [
      {
        title: 'Long-running transaction bloating MVCC storage',
        cause: 'An idle open transaction pins an old snapshot, blocking autovacuum from reclaiming millions of dead tuples.',
        mitigation: 'Configure `idle_in_transaction_session_timeout` and isolate heavy analytics to read replicas.',
      },
      {
        title: 'Read-modify-write lost update',
        cause: 'Two workers read balance=100, compute 90 and 80 separately, and overwrite each other.',
        mitigation: 'Use atomic SQL deltas, `SELECT ... FOR UPDATE`, or optimistic version columns.',
      },
    ],
    alternatives: [
      {
        option: 'Read Committed + SELECT FOR UPDATE',
        strengths: 'High concurrency, simple targeted locking',
        weaknesses: 'Easy to forget locking a secondary invariant',
        bestFor: 'Single-row inventory/balance updates',
      },
      {
        option: 'Serializable Isolation (SSI)',
        strengths: 'Strongest correctness guarantee automatically',
        weaknesses: 'Requires client retry loop on serialization errors (40001)',
        bestFor: 'Ledgers, booking invariants, financial transfers',
      },
    ],
    interviewQuestions: [
      {
        level: 'intermediate',
        question: 'Explain write skew with a real-world example and how to fix it.',
        guidance: 'On-call rotation rule ("at least 1 doctor on call"): two transactions check count=2 under Snapshot Isolation, both update their own row, resulting in count=0. Fix with Serializable or locking the parent shift row.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which anomaly can still occur under Snapshot Isolation (Repeatable Read)?',
        options: ['Dirty read', 'Write skew', 'Uncommitted rollback leak', 'Missing WAL flush'],
        correctIndex: 1,
        explanation: 'Snapshot Isolation allows disjoint concurrent writes that jointly violate a cross-row invariant (write skew).',
      },
    ],
    summaryPoints: [
      'WAL provides atomic recovery and durable commits via sequential `fsync`.',
      'MVCC keeps readers non-blocking at the cost of dead-tuple cleanup (`VACUUM`).',
      'Use atomic SQL predicates, row locks, or Serializable retries for invariants.',
    ],
    nextLessonId: 'caching-eviction-stampedes',
    references: [
      {
        title: 'PostgreSQL Documentation — Transaction Isolation',
        url: 'https://www.postgresql.org/docs/current/transaction-iso.html',
        kind: 'doc',
        note: 'Clear breakdown of Read Committed, Repeatable Read, and Serializable (SSI).',
      },
    ],
  },
  {
    id: 'caching-eviction-stampedes',
    domainId: 'caching',
    moduleId: 'm-cache-core',
    title: 'Caching Strategies, Eviction & Stampedes',
    summary:
      'Keep databases calm under read spikes with cache-aside, LRU/LFU eviction, TTL jitter, invalidation discipline, and stampede protection.',
    difficulty: 'intermediate',
    estimatedMinutes: 16,
    prerequisites: ['estimation-littles-law', 'btree-lsm-indexes'],
    relatedLessonIds: ['load-balancing-scaling', 'replication-quorums-cap'],
    labId: 'caching',
    learningObjectives: [
      'Contrast cache-aside, write-through, and write-behind patterns.',
      'Choose between LRU and LFU eviction policies based on access skew.',
      'Defend origin databases against cache stampedes (thundering herd).',
    ],
    tags: ['cache', 'redis', 'lru', 'lfu', 'stampede', 'invalidation'],
    introduction:
      'Most web applications are overwhelmingly read-heavy — the same product page, user profile, or redirect link is requested thousands of times before it ever changes. Caching stores computed results close to the caller in RAM or at the CDN edge.',
    whyItMatters:
      'A well-tuned 90% cache hit ratio slashes origin database load by 10×. A poorly designed cache can cause catastrophic thundering herds when a popular key expires.',
    analogy:
      'Keeping the most-used spices on the kitchen counter (cache) instead of walking to the basement pantry (database) for every pinch — while throwing out the least-used jar when counter space runs out.',
    technicalExplanation: [
      'In **cache-aside** (lazy loading), the app checks Redis first, falls back to DB on miss, and populates Redis with a TTL. In **write-through**, writes update both cache and DB synchronously.',
      '**LRU** (Least Recently Used) evicts items untouched for the longest time — great for recency skew, vulnerable to one-time sequential scans. **LFU** (Least Frequently Used) tracks hit frequency so popular keys survive scan bursts.',
      'When a hot key expires at peak traffic, hundreds of concurrent requests miss simultaneously and hammer the DB (**cache stampede**). Prevent it with TTL jitter, singleflight request coalescing, or background refresh-ahead.',
    ],
    internalWorking: [
      '1. GET `product:42` in Redis -> HIT returns in ~1 ms.',
      '2. On MISS -> acquire in-process singleflight/distributed lease so only 1 caller recomputes.',
      '3. Query Postgres -> write value with TTL + random ±15% jitter.',
      '4. On mutation -> update DB first, then DELETE cache key (never overwrite blindly under concurrency).',
    ],
    visualHint: {
      caption: 'Effect of hit rate on origin database load (at 10,000 peak read RPS):',
      steps: [
        '0% hit rate -> 10,000 RPS hit origin DB',
        '80% hit rate -> 2,000 RPS hit origin DB (5× reduction)',
        '95% hit rate -> 500 RPS hit origin DB (20× reduction)',
        '99% hit rate -> 100 RPS hit origin DB (100× reduction)',
      ],
    },
    practicalExample: {
      title: 'Cache-aside with TTL jitter and stampede-safe delete',
      description: 'Randomizing TTL prevents thousands of keys populated during a batch job from expiring on the exact same second.',
      language: 'ts',
      code: `function jitteredTtlSeconds(baseSeconds: number): number {
  const spread = baseSeconds * 0.15;
  return Math.round(baseSeconds + (Math.random() * 2 - 1) * spread);
}

async function updateProduct(id: string, data: ProductInput) {
  await db.products.update(id, data);
  await redis.del(\`product:\${id}\`); // Prefer delete over set to avoid stale races
}`,
    },
    failureScenarios: [
      {
        title: 'Thundering herd on hot-key expiry',
        cause: '1,000 simultaneous requests miss the exact same expiring key and execute an expensive SQL aggregation.',
        mitigation: 'Add singleflight coalescing, jittered TTLs, or serve stale briefly while refreshing asynchronously.',
      },
      {
        title: 'Hot shard skew',
        cause: 'One viral celebrity post routes 100% of reads to a single Redis shard.',
        mitigation: 'Replicate hot keys with local L1 in-process cache (short 2–5s TTL) or key salting.',
      },
    ],
    alternatives: [
      {
        option: 'Cache-aside',
        strengths: 'Simple, resilient to cache outages, only caches requested data',
        weaknesses: 'Cold miss latency penalty, temporary staleness window',
        bestFor: 'Most read-heavy web APIs',
      },
      {
        option: 'Write-behind (write-back)',
        strengths: 'Ultra-low write latency, coalesces bursty counters',
        weaknesses: 'Data loss risk if cache node crashes before flushing',
        bestFor: 'View counters, non-critical telemetry',
      },
    ],
    interviewQuestions: [
      {
        level: 'intermediate',
        question: 'On a product update, why do teams usually delete the cache key instead of overwriting it?',
        guidance: 'Two concurrent updates can finish writing to Redis out of order relative to DB commits, leaving stale data cached until TTL.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which technique directly stops 500 concurrent requests from hitting the DB when a single hot key expires?',
        options: ['Removing all TTLs', 'Request coalescing (singleflight)', 'Switching from TCP to UDP', 'Disabling indexes'],
        correctIndex: 1,
        explanation: 'Singleflight lets one leader request recompute and share the result with all concurrent waiters.',
      },
    ],
    summaryPoints: [
      'Even a small jump from 90% to 98% hit rate cuts origin database load by 5×.',
      'Combine TTL jitter, delete-on-write invalidation, and request coalescing in production.',
      'Compare LRU vs LFU eviction live inside the Caching Lab.',
    ],
    nextLessonId: 'replication-quorums-cap',
    references: [
      {
        title: 'Redis Documentation — Eviction Policies',
        url: 'https://redis.io/docs/latest/develop/reference/eviction/',
        kind: 'doc',
        note: 'Explains approximated LRU, LFU, and volatile eviction behaviors.',
      },
      {
        title: 'Scaling Memcache at Facebook (NSDI 2013)',
        url: 'https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf',
        kind: 'paper',
        note: 'Production lessons on cache leases (stampede control) and regional invalidation.',
      },
    ],
  },
  {
    id: 'replication-quorums-cap',
    domainId: 'distributed-systems',
    moduleId: 'm-dist-core',
    title: 'Replication, Quorums & the CAP Theorem',
    summary:
      'Reason accurately about replication lag, quorum intersection (R + W > N), CAP/PACELC trade-offs, and read-your-own-writes.',
    difficulty: 'intermediate',
    estimatedMinutes: 20,
    prerequisites: ['acid-mvcc-isolation'],
    relatedLessonIds: ['consensus-raft-split-brain', 'caching-eviction-stampedes'],
    labId: 'quorum-cap',
    learningObjectives: [
      'Distinguish single-leader, multi-leader, and leaderless replication.',
      'Calculate quorum overlap using R + W > N and spot subtle stale-read caveats.',
      'Apply CAP and PACELC accurately during network partition reviews.',
    ],
    tags: ['replication', 'quorum', 'cap', 'pacelc', 'distributed-systems'],
    introduction:
      'Copying data onto multiple machines improves durability and read scale — and immediately introduces the hardest question in distributed systems: what happens when two nodes disagree or stop hearing each other?',
    whyItMatters:
      'Almost every multi-region outage or baffling "I just saved this, why did it disappear?" bug comes from asynchronous replication lag or misconfigured consistency levels.',
    analogy:
      'Three accountants keep copies of a ledger (N=3). If you update at least 2 (W=2) and check at least 2 (R=2), by the pigeonhole principle at least 1 accountant holds the latest number.',
    technicalExplanation: [
      'Network partitions (P) happen in every real cluster. During a partition, a system chooses between rejecting writes/reads to stay strictly **Consistent (CP)** or continuing to serve potentially divergent state to stay **Available (AP)**.',
      'PACELC extends CAP to normal operation: *Else* (when there is no partition), systems still trade **Latency vs Consistency** (e.g., sync cross-region commit vs async replica read).',
      'Leaderless Dynamo-style stores configure replicas `N`, write quorum `W`, and read quorum `R`. Whenever `R + W > N`, read and write sets overlap — though sloppy quorums or clock skew can still violate strict linearizability.',
    ],
    internalWorking: [
      'Client writes key=v2 -> coordinator fans out to N=3 replicas.',
      'Waits for W acknowledgements before returning success (e.g., W=2).',
      'On read -> queries R replicas (e.g., R=2), picks highest version, optionally triggers **read repair** on stale node.',
    ],
    visualHint: {
      caption: 'Quorum intersection check (N = 3 replicas):',
      steps: [
        'W=2, R=2 -> 2 + 2 = 4 > 3 (Strong overlap — sees latest write)',
        'W=1, R=1 -> 1 + 1 = 2 ≤ 3 (Eventual — fast writes, stale reads possible)',
        'W=3, R=1 -> Ultra-fast reads, but losing 1 node blocks all writes!',
      ],
    },
    practicalExample: {
      title: 'Quick read-your-own-writes routing pattern',
      description: 'Route a user’s own reads to the primary briefly after a write so they never see their comment "vanish".',
      language: 'ts',
      code: `async function readProfile(userId: string, viewerId: string, lastWriteMs: number) {
  const recentlyEdited = userId === viewerId && Date.now() - lastWriteMs < 5_000;
  return recentlyEdited
    ? primaryDb.users.findById(userId)
    : readReplica.users.findById(userId);
}`,
    },
    failureScenarios: [
      {
        title: 'Asynchronous failover data loss',
        cause: 'Primary acknowledged a write before streaming WAL to the promoted standby.',
        mitigation: 'Use semi-sync replication (1 standby ack) for critical ledgers and document RPO > 0 explicitly.',
      },
      {
        title: 'Sloppy quorum surprise',
        cause: 'Hinted handoffs accept writes on fallback nodes, breaking strict `R + W > N` visibility.',
        mitigation: 'Monitor replication lag and enable strong reads / leader consensus for strict invariants.',
      },
    ],
    alternatives: [
      {
        option: 'Single-leader (Postgres/MySQL)',
        strengths: 'Simple conflict-free writes, strong consistency options',
        weaknesses: 'Write throughput bounded by one leader node',
        bestFor: 'Most transactional applications',
      },
      {
        option: 'Leaderless quorum (DynamoDB/Cassandra)',
        strengths: 'High write availability across regions, tunable R/W',
        weaknesses: 'Requires conflict resolution (LWW/CRDTs/version vectors)',
        bestFor: 'Global high-availability key-value workloads',
      },
    ],
    interviewQuestions: [
      {
        level: 'intermediate',
        question: 'Does configuring `R + W > N` automatically guarantee strict linearizability?',
        guidance: 'No — overlapping read/write timestamps, concurrent writes, network retries, and sloppy quorums can still return older values without stronger coordination.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'With N = 5 replicas and W = 3 write quorum, what is the minimum R needed for quorum overlap?',
        options: ['R = 1', 'R = 2', 'R = 3', 'R = 5'],
        correctIndex: 2,
        explanation: 'R + W > N requires R + 3 > 5, so R must be at least 3.',
      },
    ],
    summaryPoints: [
      'CAP governs failure behavior during partitions; PACELC captures everyday latency vs consistency.',
      'Quorum math `R + W > N` guarantees read/write overlap, not automatic linearizability.',
      'Inject a network partition and adjust N/W/R live in the Quorum & CAP Lab.',
    ],
    nextLessonId: 'consensus-raft-split-brain',
    references: [
      {
        title: "Dynamo: Amazon's Highly Available Key-value Store (SOSP 2007)",
        url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf',
        kind: 'paper',
        note: 'Foundational paper on consistent hashing, vector clocks, quorums, and hinted handoff.',
      },
    ],
  },
  {
    id: 'consensus-raft-split-brain',
    domainId: 'distributed-systems',
    moduleId: 'm-dist-core',
    title: 'Consensus, Leader Election & Split-Brain Recovery',
    summary:
      'Learn how Raft elects a single leader safely, prevents dual-leader corruption with terms and majority quorums, and protects writes via fencing tokens.',
    difficulty: 'advanced',
    estimatedMinutes: 24,
    prerequisites: ['replication-quorums-cap'],
    relatedLessonIds: ['replication-quorums-cap', 'serving-llms-kv-cache'],
    labId: 'quorum-cap',
    learningObjectives: [
      'Trace Raft leader election, term numbers, and log replication.',
      'Explain why distributed locks require monotonically increasing fencing tokens.',
      'Diagnose split-brain outages caused by GC pauses and asymmetric partitions.',
    ],
    tags: ['raft', 'consensus', 'split-brain', 'fencing-token', 'leader-election'],
    introduction:
      'When two servers both believe *they* are the leader, both accept conflicting writes — corrupting state silently. Consensus protocols like Raft and Paxos guarantee that only a majority-backed leader can commit decisions.',
    whyItMatters:
      'etcd (Kubernetes), CockroachDB, TiKV, Kafka KRaft, and ZooKeeper all rely on consensus underneath. Knowing how leases, terms, and fencing tokens fail keeps you from building fragile distributed locks.',
    analogy:
      'A club where a decision only passes if more than half of all members sign off on a numbered ballot — even if a few members leave the room, two separate groups can never both hold a majority.',
    technicalExplanation: [
      'In **Raft**, every server is a Leader, Follower, or Candidate operating in monotonically increasing **terms**. Leaders send periodic heartbeats; if a follower’s randomized election timeout fires, it increments term and requests votes.',
      'A candidate wins only with a majority (`floor(N/2) + 1`), guaranteeing at most one leader per term. Log entries commit only once replicated to a majority.',
      'Even with a consensus lock service, a paused client (e.g., 10s GC stop-the-world) can wake up holding an expired lease and overwrite storage. Storage servers must reject stale writes using monotonic **fencing tokens**.',
    ],
    internalWorking: [
      '1. Healthy cluster has 5 nodes (majority = 3).',
      '2. Partition splits into [A, B, C] and [D, E].',
      '3. Side [A, B, C] elects/keeps leader and continues committing writes.',
      '4. Side [D, E] cannot reach 3 votes — safely refuses writes (CP behavior).',
      '5. When partition heals, old term nodes step down and reconcile uncommitted tail entries from the leader.',
    ],
    visualHint: {
      caption: 'Why odd cluster sizes (3, 5) are standard for Raft:',
      steps: [
        '3 nodes -> tolerates 1 failure (majority = 2)',
        '4 nodes -> ALSO tolerates only 1 failure (majority = 3) — wasted cost!',
        '5 nodes -> tolerates 2 failures (majority = 3)',
      ],
    },
    practicalExample: {
      title: 'Fencing token validation at the storage layer',
      description: 'The storage layer itself — not the lock client — must enforce monotonic token ordering.',
      language: 'sql',
      code: `-- Reject stale writer whose lease expired during a GC pause
UPDATE distributed_resource
SET payload = $1, last_fence_token = $2
WHERE resource_id = $3 AND $2 > last_fence_token;`,
    },
    failureScenarios: [
      {
        title: 'Split-brain from naive lease checks',
        cause: 'Two workers hold overlapping leases because of clock drift or a long JVM GC pause.',
        mitigation: 'Attach monotonically increasing fencing tokens verified atomically on every storage write.',
      },
      {
        title: 'Even-node cluster deadlock',
        cause: 'A 4-node cluster splits 2–2; neither half achieves a majority of 3.',
        mitigation: 'Always deploy odd voting node counts (3 or 5) spread across 3+ failure domains.',
      },
    ],
    alternatives: [
      {
        option: 'Raft (etcd, KRaft, TiKV)',
        strengths: 'Understandable decomposition, strong safety guarantees',
        weaknesses: 'Cross-region quorum commit adds WAN latency',
        bestFor: 'Cluster metadata, config, strong-consistency state',
      },
      {
        option: 'Gossip membership (SWIM)',
        strengths: 'Scales to thousands of nodes with O(1) heartbeats',
        weaknesses: 'Eventually consistent view, not consensus',
        bestFor: 'Failure detection, cluster discovery, caches',
      },
    ],
    interviewQuestions: [
      {
        level: 'advanced',
        question: 'Why does adding a 4th node to a 3-node etcd cluster NOT improve fault tolerance?',
        guidance: 'Quorum jumps from 2 to 3, so both 3-node and 4-node clusters can lose at most 1 node.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What prevents a GC-paused client with an expired distributed lock from corrupting storage?',
        options: ['NTP clock sync alone', 'Monotonically increasing fencing tokens checked by storage', 'Longer HTTP timeouts', 'Retrying the lock silently'],
        correctIndex: 1,
        explanation: 'Storage rejects any write carrying a fencing token lower than or equal to the latest token it accepted.',
      },
    ],
    summaryPoints: [
      'Majority quorums prevent dual-leader split-brain during partitions.',
      'Deploy odd voting counts (3, 5) across distinct availability zones.',
      'Use fencing tokens at the storage boundary whenever correctness matters.',
    ],
    nextLessonId: 'serving-llms-kv-cache',
    references: [
      {
        title: 'In Search of an Understandable Consensus Algorithm (Raft Paper)',
        url: 'https://raft.github.io/raft.pdf',
        kind: 'paper',
        note: 'Original Ongaro & Ousterhout paper detailing leader election and log safety.',
      },
    ],
  },
  {
    id: 'serving-llms-kv-cache',
    domainId: 'ai-realtime',
    moduleId: 'm-ai-serving',
    title: 'Serving LLMs at Scale: KV Cache & Model Routing',
    summary:
      'Understand why LLM inference splits into compute-bound prefill and memory-bandwidth-bound decode, plus PagedAttention, batching, and routing.',
    difficulty: 'advanced',
    estimatedMinutes: 22,
    prerequisites: ['cpu-memory-storage', 'load-balancing-scaling'],
    relatedLessonIds: ['cpu-memory-storage', 'writing-rfcs-and-adrs'],
    learningObjectives: [
      'Distinguish TTFT (prefill) from tokens/sec (decode) bottlenecks.',
      'Explain KV cache memory growth and how PagedAttention reduces fragmentation.',
      'Apply continuous batching, quantization, and model routing to cut serving cost.',
    ],
    tags: ['ai', 'llm', 'kv-cache', 'gpu', 'quantization', 'inference'],
    introduction:
      'Serving a traditional REST API is usually bounded by CPU or database I/O. Serving large language models at scale shifts the bottlenecks to GPU high-bandwidth memory (HBM), dynamic KV caches, and streaming token latency.',
    whyItMatters:
      'GPU capacity costs orders of magnitude more than standard CPU pods. Thoughtful batching, KV cache reuse, and model routing regularly lower inference spend by 3–10× while keeping time-to-first-token snappy.',
    analogy:
      'Prefill is reading the whole question once (fast in parallel). Decode is writing the answer one word at a time while constantly flipping back through your notes (KV cache).',
    technicalExplanation: [
      'LLM generation runs in two phases: **prefill** processes all input tokens in parallel (compute-bound, governs TTFT), while **decode** generates one output token per forward pass reading full model weights + KV cache (memory-bandwidth-bound, governs inter-token latency).',
      'Without KV caching, generating token *N* recomputes attention keys/values for all *N-1* prior tokens. Caching grows linearly with sequence length × batch size × layers — exhausting HBM rapidly.',
      'PagedAttention (vLLM) manages KV cache in non-contiguous fixed blocks just like OS virtual memory paging, eliminating fragmentation and enabling prefix sharing across identical system prompts.',
    ],
    internalWorking: [
      '1. Gateway routes request using prompt complexity / budget (small fast model vs frontier model).',
      '2. Continuous batching scheduler slots new requests immediately as finished sequences exit.',
      '3. Prefix caching reuses prefilled KV blocks for shared system instructions.',
      '4. Server streams tokens back over SSE so users perceive immediate progress.',
    ],
    visualHint: {
      caption: 'Core AI serving latency metrics:',
      steps: [
        'TTFT (Time To First Token) -> Dominated by prefill + queue wait',
        'ITL / TPOT (Time Per Output Token) -> Dominated by GPU HBM bandwidth',
        'Throughput (tokens/sec/GPU) -> Driven by continuous batching & quantization',
      ],
    },
    practicalExample: {
      title: 'Quick KV cache footprint estimator',
      description: 'Estimate GPU HBM consumed purely by cached attention states across concurrent users.',
      language: 'ts',
      code: `// KV cache bytes = 2 (K+V) * layers * kvHeads * headDim * seqLen * bytesPerElem * batch
function estimateKvCacheGb(
  layers: number,
  kvHeads: number,
  headDim: number,
  seqLen: number,
  batchSize: number,
  bytesPerElem = 2, // fp16/bf16
): number {
  const bytes = 2 * layers * kvHeads * headDim * seqLen * bytesPerElem * batchSize;
  return bytes / 1e9;
}
// GQA (fewer kvHeads) and FP8 KV quantization dramatically cut HBM pressure.`,
    },
    failureScenarios: [
      {
        title: 'Long-context prompt starving short interactive queries',
        cause: 'One 64K-token prefill monopolizes GPU compute, spiking TTFT for everyone in the batch.',
        mitigation: 'Use chunked prefill or disaggregate prefill and decode worker pools.',
      },
      {
        title: 'Unbounded retry amplification against upstream LLM APIs',
        cause: 'Timeout retries duplicate expensive token generation while worsening queue depth.',
        mitigation: 'Enforce strict token budgets, semantic caching, hedging limits, and circuit breakers.',
      },
    ],
    alternatives: [
      {
        option: 'Small routed model + escalation',
        strengths: 'Lowest cost and fastest TTFT on routine queries',
        weaknesses: 'Needs eval harness to verify router quality',
        bestFor: 'High-volume classification, extraction, FAQs',
      },
      {
        option: 'FP8 / INT4 quantized self-hosted weights',
        strengths: 'Halves–quarters HBM usage, boosts decode throughput',
        weaknesses: 'Minor accuracy regression on hard reasoning tasks',
        bestFor: 'Latency-sensitive predictable workloads',
      },
    ],
    interviewQuestions: [
      {
        level: 'advanced',
        question: 'Why does OS virtual memory paging inspire PagedAttention for LLM serving?',
        guidance: 'Static pre-allocation wastes massive GPU HBM due to unknown output lengths; paging allocates fixed KV blocks on demand and allows copy-on-write prefix sharing.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What typically bottlenecks the token-by-token decode phase of LLM inference?',
        options: ['DNS lookup latency', 'GPU memory bandwidth reading weights & KV cache', 'Disk seek time', 'TCP congestion window'],
        correctIndex: 1,
        explanation: 'Generating a single token requires streaming model weights and accumulated KV cache from HBM on every step.',
      },
    ],
    summaryPoints: [
      'Separate prefill (TTFT, compute-bound) from decode (ITL, memory-bandwidth-bound).',
      'Continuous batching, prefix caching, and GQA/quantization drive serving efficiency.',
      'Load the AI Inference Platform case study in Playground to model serving architecture.',
    ],
    nextLessonId: 'writing-rfcs-and-adrs',
    references: [
      {
        title: 'Efficient Memory Management for LLM Serving with PagedAttention (vLLM)',
        url: 'https://arxiv.org/abs/2309.06180',
        kind: 'paper',
        note: 'Introduces paged KV-cache blocks to virtually eliminate memory fragmentation.',
      },
    ],
  },
  {
    id: 'writing-rfcs-and-adrs',
    domainId: 'security-leadership',
    moduleId: 'm-leadership',
    title: 'Writing Effective RFCs & Architecture Decision Records',
    summary:
      'Communicate technical decisions clearly with problem framing, non-goals, quantified trade-offs, failure modes, and immutable ADR logs.',
    difficulty: 'intermediate',
    estimatedMinutes: 14,
    prerequisites: ['estimation-littles-law'],
    relatedLessonIds: ['estimation-littles-law', 'serving-llms-kv-cache'],
    learningObjectives: [
      'Structure a concise Technical RFC that reviewers actually finish reading.',
      'Write durable ADRs capturing context, decision, and honest consequences.',
      'Frame explicit non-goals, migration steps, and rollback criteria.',
    ],
    tags: ['rfc', 'adr', 'leadership', 'architecture-review', 'trade-offs'],
    introduction:
      'Great architecture fails when nobody understands *why* it was chosen six months later. Technical RFCs align teams before code is written; ADRs preserve the reasoning long after the original authors move on.',
    whyItMatters:
      'Clear written design reduces expensive rework, surfaces edge cases before production, and prevents future teams from ripping out deliberate safeguards they mistook for accidents.',
    analogy:
      'An ADR is the commit message of your architecture — it explains the constraints and rejected paths, not just what boxes ended up on the whiteboard.',
    technicalExplanation: [
      'A strong RFC stays focused: Problem & Constraints → Non-Goals → Proposed Design → Alternatives Considered (at least 2 real ones) → Capacity/Cost → Failure Modes & Rollback → Open Questions.',
      'ADRs stay short (1 page) and move through explicit states: `Proposed → Accepted → Superseded`. Never silently overwrite an accepted ADR — link a new superseding ADR when assumptions change.',
      'Explicit **non-goals** prevent scope creep and keep design reviews centered on the actual decision required today.',
    ],
    internalWorking: [
      '1. Author drafts RFC with concrete metrics and at least one rejected alternative.',
      '2. Share async 48 hours before review meeting so feedback is thoughtful, not reactive.',
      '3. Capture final commitment and accepted trade-offs as a concise ADR in version control.',
    ],
    visualHint: {
      caption: 'Minimal high-signal ADR structure:',
      steps: [
        'Title & Status (Proposed / Accepted / Superseded)',
        'Context — forces, scale constraints, and compliance requirements',
        'Decision — exact commitment made',
        'Consequences — positive outcomes AND accepted downsides',
      ],
    },
    practicalExample: {
      title: 'Exporting live ADRs directly from Design for Scale',
      description: 'Every Trade-offs decision matrix you create in the Playground exports cleanly into Markdown RFC format.',
      language: 'markdown',
      code: `## ADR-004: Tenant isolation model (ACCEPTED)

- **Context:** Enterprise tiers require strict blast-radius isolation; SMB needs low idle cost.
- **Decision:** Shared Postgres + RLS for standard tiers; dedicated clusters for regulated plans.
- **Consequences:** Low baseline infra cost; requires CI policy tests for every new table.`,
    },
    failureScenarios: [
      {
        title: 'Strawman alternatives',
        cause: 'Listing obviously broken options just to make the preferred design look inevitable.',
        mitigation: 'Describe the strongest realistic alternative honestly, including where it wins.',
      },
      {
        title: 'Missing rollback plan',
        cause: 'Launching a schema or traffic migration without a reversible exit path.',
        mitigation: 'Require backward-compatible dual-write / expand-contract steps before approval.',
      },
    ],
    alternatives: [
      {
        option: 'Short ADR log in Git',
        strengths: 'Versioned beside code, fast to read, immutable history',
        weaknesses: 'Not rich enough alone for large cross-team migrations',
        bestFor: 'Discrete durable architectural choices',
      },
      {
        option: 'Full Technical RFC',
        strengths: 'Aligns stakeholders on risks, budgets, rollout, and non-goals',
        weaknesses: 'Too heavy for trivial reversible changes',
        bestFor: 'High-impact, hard-to-reverse system changes',
      },
    ],
    interviewQuestions: [
      {
        level: 'intermediate',
        question: 'Tell me about a technical decision you documented where you explicitly accepted a major downside.',
        guidance: 'Name the constraint, the alternative considered, the measurable trade-off, and what signal would trigger revisiting it.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'When new requirements invalidate an accepted ADR, what should you do?',
        options: ['Delete the old ADR silently', 'Edit the old ADR to say you never chose it', 'Keep the old ADR marked Superseded and link a new ADR', 'Avoid documenting decisions'],
        correctIndex: 2,
        explanation: 'Preserving superseded ADRs keeps historical context intact so teams understand how constraints evolved.',
      },
    ],
    summaryPoints: [
      'Good RFCs lead with constraints, explicit non-goals, real alternatives, and rollback plans.',
      'Use the Trade-offs & Spec sections in the Playground to generate reviewable ADRs immediately.',
    ],
    references: [
      {
        title: 'Documenting Architecture Decisions (Michael Nygard)',
        url: 'https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions',
        kind: 'blog',
        note: 'The original concise ADR format adopted across software engineering teams.',
      },
    ],
  },
];
