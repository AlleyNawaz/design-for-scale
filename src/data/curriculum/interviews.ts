import type { InterviewQuestion } from './types';

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'iq-sys-1',
    category: 'System Design',
    difficulty: 'intermediate',
    prompt: 'Design a distributed rate limiter protecting a public API serving 50,000 requests per second across 30 servers.',
    hints: [
      'Clarify whether limits are per-IP, per-API-key, or global.',
      'Compare Fixed Window boundary spikes vs Token Bucket or Sliding Window Counter.',
      'Address Redis outage policy: fail-open vs fail-closed.',
    ],
    followUps: [
      'How do you avoid race conditions when reading and decrementing counters concurrently?',
      'What changes if Redis sits in a different availability zone and adds 2 ms RTT per API call?',
    ],
    keyPoints: [
      'Atomic Redis Lua script (or local bucket synced asynchronously for ultra-low latency).',
      'Return HTTP 429 with `Retry-After` and rate-limit headers.',
      'Decide fail-open on non-auth reads vs fail-closed on login/OTP endpoints.',
    ],
    relatedLessonId: 'api-idempotency-rate-limiting',
  },
  {
    id: 'iq-db-1',
    category: 'Database',
    difficulty: 'intermediate',
    prompt: 'A production Postgres table with 120 million rows suddenly shows CPU pegged at 98% after deploying a new sorting filter. How do you diagnose and fix it?',
    hints: [
      'Inspect `EXPLAIN (ANALYZE, BUFFERS)` before touching schema.',
      'Check composite index column order (equality before range/sort).',
      'Avoid blocking writes with plain `CREATE INDEX`.',
    ],
    followUps: [
      'How does `CREATE INDEX CONCURRENTLY` work and what happens if it fails halfway?',
      'Why might adding too many indexes hurt a write-heavy service?',
    ],
    keyPoints: [
      'Identify sequential scan or disk spill (`external merge Sort`) via `EXPLAIN`.',
      'Create a matching composite index concurrently to avoid table write locks.',
      'Verify buffer pool hit ratio and watch for long-running transactions blocking autovacuum.',
    ],
    relatedLessonId: 'btree-lsm-indexes',
  },
  {
    id: 'iq-dist-1',
    category: 'Distributed Systems',
    difficulty: 'advanced',
    prompt: 'Explain how a distributed lock can still allow two workers to overwrite the same resource simultaneously — and how to eliminate that bug.',
    hints: [
      'Think about GC pauses, kernel scheduling stalls, and clock skew.',
      'Ask who actually validates ownership when the write lands.',
    ],
    followUps: [
      'Why is NTP clock sync insufficient to guarantee strict lease expiration?',
      'How does etcd or ZooKeeper generate monotonic fencing tokens?',
    ],
    keyPoints: [
      'A worker can pause past its TTL while another worker acquires the lock.',
      'Storage must check monotonically increasing fencing tokens atomically on write.',
      'Pair fencing tokens with idempotent handlers.',
    ],
    relatedLessonId: 'consensus-raft-split-brain',
  },
  {
    id: 'iq-back-1',
    category: 'Backend',
    difficulty: 'beginner',
    prompt: 'A mobile client retries `POST /orders` after a network timeout. How do you ensure the customer is never charged twice?',
    hints: [
      'Distinguish network timeout from server rejection.',
      'Store the client-provided token atomically alongside the order.',
    ],
    followUps: [
      'What should happen if the same key arrives with a different dollar amount?',
      'How long should you retain idempotency keys?',
    ],
    keyPoints: [
      'Require an `Idempotency-Key` UUID per user action.',
      'Use a unique DB constraint inside the same transaction as the charge/order.',
      'Return 422 if the request payload hash mismatches an existing key.',
    ],
    relatedLessonId: 'api-idempotency-rate-limiting',
  },
  {
    id: 'iq-dist-2',
    category: 'Distributed Systems',
    difficulty: 'intermediate',
    prompt: 'A Redis cluster holding hot product pages drops its primary key at peak traffic and Postgres instantly crashes. What happened and how do you prevent it?',
    hints: [
      'Search your mental model for "cache stampede" or "thundering herd".',
      'Think about TTL synchronization and concurrent misses.',
    ],
    followUps: [
      'How does probabilistic early expiration differ from singleflight coalescing?',
      'When would you add a short-TTL in-process L1 cache?',
    ],
    keyPoints: [
      'Simultaneous cache misses flooded Postgres with identical expensive reads.',
      'Mitigate with singleflight request coalescing, TTL jitter (±15%), and graceful stale-while-revalidate.',
    ],
    relatedLessonId: 'caching-eviction-stampedes',
  },
  {
    id: 'iq-dsa-1',
    category: 'DSA',
    difficulty: 'intermediate',
    prompt: 'How do you design an O(1) LRU Cache in memory, and what edge case breaks LRU under sequential table scans?',
    hints: [
      'Combine two classic data structures to get O(1) lookup and O(1) eviction.',
      'Compare recency-based eviction with frequency-based eviction.',
    ],
    followUps: [
      'How does Redis approximate LRU without storing a full global doubly linked list?',
    ],
    keyPoints: [
      'Hash Map (key → node) + Doubly Linked List (most recent at head, LRU at tail).',
      'Sequential scans evict genuinely hot keys; LFU or TinyLFU resists scan pollution.',
    ],
    relatedLessonId: 'caching-eviction-stampedes',
  },
  {
    id: 'iq-os-1',
    category: 'OS',
    difficulty: 'intermediate',
    prompt: 'Two backend services intermittently freeze completely in production under high load even though CPU is only at 15%. How do you diagnose a deadlock vs thread-pool exhaustion?',
    testingSignal: 'Tests practical OS debugging intuition: wait-for graphs, blocking I/O, lock ordering, and virtual memory/thread limits.',
    commonWrongAnswer: 'Blindly increasing container CPU limits or rebooting pods without taking thread/goroutine dumps.',
    hints: [
      'Low CPU + hung requests usually means threads are blocked waiting on locks or external I/O.',
      'Capture thread dumps (SIGQUIT / jstack / pprof) before restarting the pod.',
    ],
    followUps: [
      'Which single Coffman condition is cheapest to break in application code?',
      'How can a synchronous DB query inside an async event loop produce similar symptoms?',
    ],
    keyPoints: [
      'Take thread/stack dumps to distinguish circular lock wait (deadlock) from saturated downstream connection pools.',
      'Enforce global lock ordering, add strict RPC/DB timeouts, and isolate blocking work off event loops.',
    ],
    relatedLessonId: 'processes-threads-virtual-memory',
  },
  {
    id: 'iq-net-1',
    category: 'Networking',
    difficulty: 'beginner',
    prompt: 'A mobile user in another country complains your HTTPS API takes 600 ms on the first tap and 90 ms on the next tap. Explain what happened layer by layer.',
    testingSignal: 'Verifies real understanding of DNS, TCP 3-way handshake, TLS 1.3 RTT, connection reuse, and HTTP/3.',
    commonWrongAnswer: 'Blaming JavaScript bundle size or SQL queries without measuring TTFB phases.',
    hints: [
      'Break down cold vs warm connection latency using RTT multiples.',
      'Compare HTTP/1.1, HTTP/2 over TCP, and HTTP/3 over QUIC.',
    ],
    followUps: [
      'How does Edge TLS termination shorten handshake RTT?',
      'Why does HTTP/2 still suffer from TCP head-of-line blocking on lossy cellular networks?',
    ],
    keyPoints: [
      'First request pays DNS + TCP handshake (1 RTT) + TLS handshake (1–2 RTT) + HTTP request.',
      'Second request reuses the warm pooled connection (~1 RTT total).',
      'Mitigate with HTTP keep-alive, CDN PoP edge termination, TLS 1.3, and HTTP/3.',
    ],
    relatedLessonId: 'life-of-a-web-request',
  },
  {
    id: 'iq-db-2',
    category: 'Database',
    difficulty: 'advanced',
    prompt: 'Two on-call engineers try to click "Go Off-Call" simultaneously. Your check ensures ≥1 engineer remains on call, yet both succeed under Postgres `REPEATABLE READ`. Why?',
    testingSignal: 'Tests deep mastery of Snapshot Isolation vs Serializability (write skew anomaly).',
    commonWrongAnswer: 'Assuming `REPEATABLE READ` blocks all concurrent anomalies automatically.',
    hints: [
      'Notice each transaction modifies a DIFFERENT row.',
      'Think about the classic "write skew" anomaly.',
    ],
    followUps: [
      'What SQL error code must your app handle if you switch to `SERIALIZABLE`?',
      'How would you solve this cleanly without `SERIALIZABLE` using `FOR UPDATE`?',
    ],
    keyPoints: [
      'Both snapshots see 2 engineers on call and update distinct rows — zero write-write conflict under MVCC Snapshot Isolation.',
      'Fix with `SERIALIZABLE` (+ retry on SQLSTATE `40001`), explicit parent-row `FOR UPDATE` lock, or materialized constraint table.',
    ],
    relatedLessonId: 'acid-mvcc-isolation',
  },
  {
    id: 'iq-dist-3',
    category: 'Distributed Systems',
    difficulty: 'advanced',
    prompt: 'You run a 5-replica Dynamo-style store. Product asks for fast reads, strong read-your-writes consistency, and surviving 2 dead nodes. Can you satisfy all three simultaneously?',
    testingSignal: 'Tests crisp quorum arithmetic (`W + R > N` and fault tolerance `N - max(W, R)`) and CAP/PACELC nuance.',
    commonWrongAnswer: 'Answering "just pick CAP" without proving the math with N, W, R.',
    hints: [
      'Check `N = 5`, `W = 3`, `R = 3`: how many failures do reads/writes tolerate?',
      'Check what happens to latency when `R = 3` vs `R = 1`.',
    ],
    followUps: [
      'How does PACELC frame the trade-off when no network partition exists?',
      'What role does Merkle-tree anti-entropy play when a downed replica rejoins?',
    ],
    keyPoints: [
      'With N=5, W=3, R=3 satisfies `W+R=6>5` and survives 2 node failures on both paths.',
      'However, waiting for 3 replicas adds tail latency (PACELC: PC/EC vs PA/EL) unless local primary/LSN pinning handles read-your-writes.',
    ],
    relatedLessonId: 'replication-quorums-cap',
  },
  {
    id: 'iq-ai-1',
    category: 'AI Systems',
    difficulty: 'advanced',
    prompt: 'Your enterprise RAG chat API hits 100% GPU HBM usage and 12-second TTFT during morning spikes, yet GPU compute FLOP utilization sits around 35%. Explain why and how to fix it.',
    testingSignal: 'Tests modern LLM serving internals: KV-cache sizing, memory-bandwidth-bound decode, continuous batching, and tenant ACLs.',
    commonWrongAnswer: 'Adding more traditional stateless CPU pods or increasing batch wait timers.',
    hints: [
      'Separate prefill (compute-bound, TTFT) from decode (HBM-bandwidth-bound, TPOT).',
      'Consider fragmentation inside long-context KV caches.',
    ],
    followUps: [
      'How does prefix caching change how your load balancer routes repeat system prompts?',
      'Where MUST tenant ACL filtering happen in a RAG vector query?',
    ],
    keyPoints: [
      'KV-cache memory footprint caps concurrency long before matrix FLOPs saturate.',
      'Fix with PagedAttention (vLLM), continuous batching, GQA/FP8 KV quantization, prefix-affinity routing, and strict `max_tokens` quotas.',
    ],
    relatedLessonId: 'serving-llms-kv-cache',
  },
  {
    id: 'iq-sys-2',
    category: 'System Design',
    difficulty: 'advanced',
    prompt: 'An engineer proposes introducing Kafka, Kubernetes, and 8 microservices for a greenfield B2B app expected to hit 200 RPS at launch. Push back constructively like a Staff Engineer.',
    testingSignal: 'Evaluates architectural judgment, simplicity bias, operational cost awareness, and ADR communication skills.',
    commonWrongAnswer: 'Saying "microservices are always bad" or blindly approving "for future scale".',
    hints: [
      'Contrast team size, on-call burden, and launch velocity against actual day-1 traffic.',
      'Propose a concrete measurable revisit trigger.',
    ],
    followUps: [
      'What boundaries would you keep clean inside a modular monolith so extraction stays cheap later?',
      'When would a dedicated queue or service genuinely earn its keep early?',
    ],
    keyPoints: [
      'Start with a modular monolith + managed Postgres (+ transactional outbox if async needed).',
      'Document the decision in an ADR with explicit revisit triggers (e.g., >5K TPS, independent deploy cadence across >4 teams).',
    ],
    relatedLessonId: 'writing-rfcs-and-adrs',
  },
];
