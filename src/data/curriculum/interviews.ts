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
];
