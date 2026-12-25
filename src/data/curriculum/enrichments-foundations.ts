import type {
  DiagramId,
  InterviewPrompt,
  LessonExercise,
  MisconceptionItem,
  QuizQuestion,
  ReferenceItem,
} from './types';

export interface LessonEnrichment {
  diagramId: DiagramId;
  workedExample: {
    title: string;
    scenario: string;
    steps: string[];
    conclusion: string;
  };
  expectedOutput: string;
  misconceptions: MisconceptionItem[];
  commonMistakes: string[];
  exercises: LessonExercise[];
  extraQuiz: QuizQuestion[];
  extraInterviews: InterviewPrompt[];
  extraReferences?: ReferenceItem[];
}

export const FOUNDATIONS_ENRICHMENTS: Record<string, LessonEnrichment> = {
  'cpu-memory-storage': {
    diagramId: 'memory-hierarchy',
    workedExample: {
      title: 'Quantifying an N+1 query regression',
      scenario: 'An order summary endpoint loads 1 order plus 80 line-item lookups from Postgres inside a loop (each query ~3 ms network + index RTT).',
      steps: [
        'Sequential N+1 latency = 1 × 3 ms + 80 × 3 ms = 243 ms (p50, before contention).',
        'Batched `WHERE order_id = ANY($1)` latency = 2 × 3 ms ≈ 6 ms.',
        'Speedup factor = 243 ms / 6 ms ≈ 40.5× faster with identical database CPU work or less.',
      ],
      conclusion: 'Round-trip latency dominates small-row queries; batching removes 79 sequential waits.',
    },
    expectedOutput: `// Sequential N+1 (200 × 5 ms):  1,000 ms total
// Batched SQL IN/ANY query:        ~8 ms total
// Speedup:                        125× lower latency`,
    misconceptions: [
      {
        myth: 'RAM is fast enough that data layout no longer matters in high-level languages.',
        reality: 'Pointer-chasing objects across heap pages misses 64-byte cache lines and stalls CPU pipelines for ~100 ns per hop — 100× slower than L1 hits.',
      },
      {
        myth: 'NVMe SSDs make databases as fast as Redis.',
        reality: 'Random NVMe reads (~100 µs) are still ~50–100× slower than RAM lookups inside Redis (~1–2 µs in memory, sub-ms over local loopback).',
      },
    ],
    commonMistakes: [
      'Profiling only CPU % when threads are actually stalled waiting on disk IOPS or network RTT.',
      'Assuming sequential and random disk bandwidth are interchangeable when sizing database storage.',
    ],
    exercises: [
      {
        id: 'ex-cpu-1',
        title: 'Calculate loop latency across memory vs NVMe',
        prompt: 'A request must read 500 independent 4 KB records. Compare total time if all 500 are served sequentially from (a) DRAM (~100 ns), (b) NVMe SSD (~100 µs), and (c) HDD (~8 ms seek).',
        hints: ['Convert ns, µs, and ms into milliseconds first: 1 ms = 1,000 µs = 1,000,000 ns.'],
        solution: `(a) DRAM: 500 × 0.0001 ms = 0.05 ms (50 µs)
(b) NVMe SSD (sequentially awaited): 500 × 0.1 ms = 50 ms
(c) HDD (random seeks): 500 × 8 ms = 4,000 ms (4.0 seconds)`,
        verificationNote: 'HDD is 80× slower than NVMe and 80,000× slower than DRAM here.',
      },
    ],
    extraQuiz: [
      {
        id: 'q3',
        question: 'Why does iterating over a contiguous array usually outperform traversing a linked list of the same size?',
        options: [
          'Linked lists use floating-point pointers',
          'Hardware prefetchers load 64-byte cache lines cleanly for contiguous arrays',
          'Arrays skip the ALU entirely',
          'Linked lists cannot fit in RAM',
        ],
        correctIndex: 1,
        explanation: 'Adjacent array elements share cache lines, enabling spatial locality and hardware prefetching.',
      },
      {
        id: 'q4',
        question: 'What happens during a page fault when requested data is not yet in physical DRAM?',
        options: [
          'The CPU immediately terminates the process',
          'The kernel suspends the thread, reads the 4 KB page from storage into RAM, updates the page table, and resumes',
          'The request drops packets at the load balancer',
          'The compiler re-optimizes the binary at runtime',
        ],
        correctIndex: 1,
        explanation: 'A major page fault triggers a kernel trap to load the missing page from disk into RAM before retrying the instruction.',
      },
      {
        id: 'q5',
        question: 'Which storage tier offers the lowest cost per GB and highest durability for immutable media blobs?',
        options: ['L1 CPU Cache', 'DRAM', 'NVMe local instance store', 'Object storage (e.g., S3/GCS)'],
        correctIndex: 3,
        explanation: 'Object storage trades higher first-byte latency (20–100 ms) for massive elasticity and 11-nines durability.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'What is spatial locality vs temporal locality, and give a backend example of each?',
        guidance: 'Spatial = reading adjacent bytes (array scan, sequential WAL read). Temporal = reusing recently accessed items (hot cache key, loop counter).',
      },
      {
        level: 'intermediate',
        question: 'What is the OS page cache and why can database memory benchmarks look misleadingly fast on warm runs?',
        guidance: 'Linux caches recently read disk blocks in free RAM; repeated benchmarks hit DRAM instead of NVMe unless cache is cold or O_DIRECT is used.',
      },
      {
        level: 'advanced',
        question: 'Explain false sharing across multicore L1 caches and how it hurts high-throughput counters.',
        guidance: 'Two threads updating separate variables on the same 64-byte cache line bounce ownership between cores (cache coherence traffic). Mitigate via padding or thread-local counters.',
      },
    ],
  },

  'estimation-littles-law': {
    diagramId: 'littles-law',
    workedExample: {
      title: 'Sizing a URL shortener for 10M DAU',
      scenario: '10M daily active users each perform 10 redirects/day and create 0.5 short links/day. Average record is 500 bytes.',
      steps: [
        'Daily reads = 10M × 10 = 100M/day. Avg read RPS = 100M / 86,400 ≈ 1,157 RPS.',
        'Peak read RPS (3× burst) ≈ 3,500 RPS.',
        'Daily writes = 10M × 0.5 = 5M/day ≈ 58 avg writes/s, ~175 peak writes/s.',
        '5-year raw storage = 5M × 365 × 5 × 500 B ≈ 4.56 TB raw (~13.7 TB with 3× replication).',
      ],
      conclusion: 'With 95% reads and ~4.6 TB/5 yr, caching hot links in Redis absorbs >90% of DB load.',
    },
    expectedOutput: `// avgRps = 1,000, avgLatencySec = 0.08
// Required in-flight concurrency (L = λ × W): 80 connections
// Recommended pool w/ 2× headroom:          160 connections`,
    misconceptions: [
      {
        myth: 'If average latency doubles, you only need to add more CPU cores.',
        reality: 'By Little’s Law (L = λ × W), doubling latency doubles concurrent in-flight connections/threads even at the same RPS — exhausting connection pools first.',
      },
      {
        myth: 'Raw payload size equals total database disk usage.',
        reality: 'Add secondary indexes, MVCC dead tuples, WAL logs, replication factor (2–3×), and backup retention — typically 3–6× raw size.',
      },
    ],
    commonMistakes: [
      'Dividing daily totals by 86,400 and sizing production exclusively for the flat average.',
      'Treating 1 MB/s and 1 Mbps as equivalent (1 byte = 8 bits!).',
    ],
    exercises: [
      {
        id: 'ex-est-1',
        title: 'Size worker concurrency with Little’s Law',
        prompt: 'An image resizing queue processes 250 jobs/sec at peak. Each job averages 0.24 seconds. How many concurrent workers are required at steady state, and how many with 50% headroom?',
        hints: ['Apply L = λ × W with λ = 250 jobs/sec and W = 0.24 sec.'],
        solution: `Steady-state L = 250 × 0.24 = 60 concurrent workers
With 50% headroom: 60 × 1.5 = 90 workers
(If latency spikes to 0.48 s, steady-state jumps to 120 workers!)`,
        verificationNote: 'Confirm units: (jobs/sec) × sec = jobs.',
      },
    ],
    extraQuiz: [
      {
        id: 'q3',
        question: 'A service handles 2,000 RPS with 50 ms average latency. Roughly how many requests are in flight at once?',
        options: ['10', '40', '100', '1,000'],
        correctIndex: 2,
        explanation: 'L = λ × W = 2,000 req/s × 0.05 s = 100 concurrent requests.',
      },
      {
        id: 'q4',
        question: 'Approximately how many seconds are in a single day for quick interview math?',
        options: ['3,600', '36,000', '86,400 (≈ 10^5)', '864,000'],
        correctIndex: 2,
        explanation: '24 × 60 × 60 = 86,400 seconds (~100K is handy for fast order-of-magnitude checks).',
      },
      {
        id: 'q5',
        question: 'If a single 10 KB API response is served at 1,000 RPS, roughly how much outbound bandwidth is required in Mbps?',
        options: ['~10 Mbps', '~80 Mbps', '~800 Mbps', '~8 Gbps'],
        correctIndex: 1,
        explanation: '1,000 × 10 KB = 10 MB/s. Multiply by 8 bits/byte ≈ 80 Mbps.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'How do you quickly convert 100M requests per day to approximate RPS without a calculator?',
        guidance: 'Divide by ~10^5 (86,400 rounded up) ≈ 1,000 RPS (exact: 1,157 RPS). Mention the rounding explicitly.',
      },
      {
        level: 'intermediate',
        question: 'Why does p99 latency often look much worse than average latency in fan-out microservices?',
        guidance: 'If one request fans out to 10 parallel services each with 1% slow rate, probability of hitting at least one slow call is 1 - 0.99^10 ≈ 9.6%.',
      },
      {
        level: 'advanced',
        question: 'When does Little’s Law stop helping during an outage?',
        guidance: 'Little’s Law assumes a stable system (arrival rate = departure rate). When λ exceeds max capacity, queues grow unboundedly until timeouts or load shedding kick in.',
      },
    ],
  },

  'processes-threads-virtual-memory': {
    diagramId: 'virtual-memory-paging',
    workedExample: {
      title: 'Memory footprint: thread-per-request vs async event loop',
      scenario: 'A chat gateway needs to hold 50,000 idle WebSocket connections simultaneously.',
      steps: [
        'OS thread-per-connection (default ~2 MB virtual / ~64–256 KB committed stack): 50,000 threads ≈ 3.2–12.8 GB just for stacks, plus severe scheduler overhead.',
        'Async event loop (epoll/kqueue, ~8–16 KB socket + app buffer): 50,000 connections ≈ 400–800 MB RAM on a handful of OS threads.',
        'Context switches drop by orders of magnitude.',
      ],
      conclusion: 'I/O-bound concurrency belongs on non-blocking event loops or lightweight green threads, not raw OS threads.',
    },
    expectedOutput: `// Consistent lock order: account A (id=101) -> account B (id=205)
// Thread 1 locks 101 then 205
// Thread 2 ALSO locks 101 then 205 (no circular wait!)
// Result: deadlock eliminated.`,
    misconceptions: [
      {
        myth: 'Adding more threads always speeds up a program.',
        reality: 'CPU-bound work saturates at roughly #physical cores; extra threads add context-switching overhead and cache thrashing.',
      },
      {
        myth: 'Virtual memory means two processes share the same data whenever they print identical pointer addresses.',
        reality: 'Each process has its own page table mapping identical virtual addresses (e.g., 0x7fff...) to separate physical RAM frames.',
      },
    ],
    commonMistakes: [
      'Acquiring multiple locks in inconsistent order across different code paths, causing circular-wait deadlocks.',
      'Running blocking file or DB calls directly on an event-loop thread, freezing all other requests.',
    ],
    exercises: [
      {
        id: 'ex-os-1',
        title: 'Spot the deadlock condition',
        prompt: 'Service A executes `lock(orders); lock(inventory);` while Service B executes `lock(inventory); lock(orders);`. Name the 4 Coffman deadlock conditions and identify the single cheapest fix.',
        hints: ['Look at how both services order lock acquisition.'],
        solution: `Coffman conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.
Cheapest fix: Break Circular Wait by enforcing global lock ordering (always acquire by ascending lock ID: inventory -> orders, or orders -> inventory everywhere).`,
        verificationNote: 'With strict total ordering, cycles in the wait-for graph are mathematically impossible.',
      },
    ],
    extraQuiz: [
      {
        id: 'q3',
        question: 'What hardware component speeds up virtual-to-physical page table translations?',
        options: ['ALU', 'TLB (Translation Lookaside Buffer)', 'NIC', 'DMA Controller'],
        correctIndex: 1,
        explanation: 'The TLB caches recent virtual-to-physical frame mappings inside the CPU MMU to avoid multi-level DRAM page walks.',
      },
      {
        id: 'q4',
        question: 'Which memory region is shared across all threads inside the same process?',
        options: ['Per-thread call stack', 'CPU registers', 'Heap memory', 'Thread-local storage'],
        correctIndex: 2,
        explanation: 'Threads share code, global data, and heap memory while maintaining private stacks and register contexts.',
      },
      {
        id: 'q5',
        question: 'What distinguishes a process from a thread?',
        options: [
          'Processes have isolated virtual address spaces; threads share one address space',
          'Threads cannot run concurrently on multiple CPU cores',
          'Processes cannot call the OS kernel',
          'Threads persist data automatically to SSD',
        ],
        correctIndex: 0,
        explanation: 'Processes isolate memory via separate page tables; threads share the parent process memory space.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'What happens to open file descriptors when a process crashes or exits?',
        guidance: 'The kernel closes all file descriptors, releases held file locks, flushes/reclaims memory pages, and notifies the parent process with exit status (avoiding zombies via wait()).',
      },
      {
        level: 'intermediate',
        question: 'Explain copy-on-write (CoW) when Linux calls `fork()`.',
        guidance: 'Child shares parent physical pages marked read-only; only when either writes does the kernel trap and duplicate that 4 KB page — making fork fast (e.g., Redis RDB snapshots).',
      },
      {
        level: 'advanced',
        question: 'How do Linux namespaces and cgroups cooperate to build containers without a full VM?',
        guidance: 'Namespaces isolate what a process can see (PID, net, mount); cgroups meter/cap what it can use (CPU shares, RAM OOM limits, I/O bandwidth). All share one host kernel.',
      },
    ],
    extraReferences: [
      {
        title: 'Linux man-pages: epoll(7) & namespaces(7)',
        url: 'https://man7.org/linux/man-pages/man7/epoll.7.html',
        kind: 'doc',
        note: 'Primary kernel documentation for scalable I/O multiplexing and process isolation.',
      },
    ],
  },

  'life-of-a-web-request': {
    diagramId: 'web-request-lifecycle',
    workedExample: {
      title: 'Cold vs warm HTTPS connection setup latency',
      scenario: 'A mobile client on 4G (RTT = 60 ms) fetches a 4 KB JSON payload from a server without keep-alive.',
      steps: [
        'DNS cache miss: ~1 RTT (60 ms).',
        'TCP 3-way handshake: 1 RTT (60 ms).',
        'TLS 1.3 handshake (full): 1 RTT (60 ms).',
        'HTTP GET + JSON response: 1 RTT (60 ms). Total cold = ~240 ms (vs ~60 ms warm!).',
      ],
      conclusion: 'Connection reuse (keep-alive), HTTP/3 0-RTT/1-RTT, and edge TLS termination eliminate 180 ms of pure overhead.',
    },
    expectedOutput: `dns: 0.018s  connect: 0.042s  tls: 0.071s  ttfb: 0.124s  total: 0.126s
# Notice: connect + tls alone account for >50% of TTFB on a cold connection.`,
    misconceptions: [
      {
        myth: 'HTTP/2 eliminates all head-of-line blocking.',
        reality: 'HTTP/2 fixes HTTP-level HoL blocking, but all streams still share one TCP connection — a single dropped packet stalls every stream until retransmitted. HTTP/3 (QUIC over UDP) solves this per stream.',
      },
      {
        myth: 'DNS TTL of 0 guarantees every client switches servers instantly.',
        reality: 'Some corporate resolvers, ISPs, and runtime HTTP clients ignore very short TTLs or cache resolved IPs for the lifetime of a connection pool.',
      },
    ],
    commonMistakes: [
      'Creating a new HTTP client instance per outbound request, losing TLS session reuse and TCP connection pooling.',
      'Terminating TLS deep inside application containers instead of reusing persistent edge/LB connections.',
    ],
    exercises: [
      {
        id: 'ex-net-1',
        title: 'Diagnose slow TTFB phase',
        prompt: 'A user reports `dns: 5 ms, connect: 12 ms, tls: 18 ms, ttfb: 890 ms, total: 895 ms`. Which layer is the real bottleneck, and would moving to HTTP/3 fix it?',
        hints: ['Subtract `tls` from `ttfb` to isolate server processing time.'],
        solution: `Server/app time = 890 - 18 = 872 ms (~97% of total latency!).
DNS/TCP/TLS took only 18 ms combined.
Moving to HTTP/3 will NOT fix this — profile the backend handler, database queries, or downstream RPCs.`,
        verificationNote: 'Always decompose TTFB before optimizing transport protocols.',
      },
    ],
    extraQuiz: [
      {
        id: 'q3',
        question: 'Which transport protocol underpins HTTP/3?',
        options: ['TCP', 'QUIC over UDP', 'ICMP', 'SCTP'],
        correctIndex: 1,
        explanation: 'HTTP/3 runs on QUIC over UDP, integrating TLS 1.3 and eliminating TCP-level head-of-line blocking across streams.',
      },
      {
        id: 'q4',
        question: 'How many round trips (RTT) does a fresh TLS 1.3 handshake add after TCP completes?',
        options: ['0 RTT always', '1 RTT (2 RTT in TLS 1.2)', '3 RTT', '5 RTT'],
        correctIndex: 1,
        explanation: 'TLS 1.3 streamlined key exchange to 1 RTT for fresh handshakes (and supports 0-RTT resumption with replay caveats).',
      },
      {
        id: 'q5',
        question: 'Which HTTP feature lets a single CDN server host thousands of different HTTPS domains?',
        options: ['SNI (Server Name Indication)', 'TTL', 'NAT', 'BGP Anycast'],
        correctIndex: 0,
        explanation: 'SNI sends the target hostname in the TLS ClientHello so the server presents the matching certificate.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'Explain TCP vs UDP and name two real systems where UDP is preferred.',
        guidance: 'TCP offers ordered reliable byte streams; UDP skips handshakes/retransmits for minimal latency (WebRTC video calls, DNS lookups, online gaming ticks).',
      },
      {
        level: 'intermediate',
        question: 'What is TCP slow start and why does it hurt short-lived API calls?',
        guidance: 'New TCP connections begin with a small congestion window (~10 segments) and ramp exponentially per RTT; reusing warm connections avoids paying slow start repeatedly.',
      },
      {
        level: 'advanced',
        question: 'How does Anycast routing enable CDNs to shave tens of milliseconds off global requests?',
        guidance: 'Multiple global PoPs announce the same IP prefix via BGP; routers naturally send clients to the topologically closest healthy edge location.',
      },
    ],
  },

  'api-idempotency-rate-limiting': {
    diagramId: 'rate-limiter-bucket',
    workedExample: {
      title: 'Choosing Fixed Window vs Token Bucket on a burst boundary',
      scenario: 'Limit is 100 requests/minute. A client fires 100 requests at 00:59 and 100 more at 01:01.',
      steps: [
        'Fixed Window resets at 01:00 -> allows 200 requests inside a 2-second span (2× intended rate!).',
        'Token Bucket (capacity 100, refill 1.67/s) -> 00:59 drains bucket to 0; by 01:01 only ~3 tokens have refilled -> excess 97 receive HTTP 429.',
      ],
      conclusion: 'Use Token Bucket or Sliding Window Counter wherever sharp boundary bursts could overwhelm origin services.',
    },
    expectedOutput: `POST /orders (Idempotency-Key: k1, amount: 49.00) -> 201 Created (order #9102)
POST /orders (Idempotency-Key: k1, amount: 49.00) -> 200 OK (replayed order #9102, NO double charge)
POST /orders (Idempotency-Key: k1, amount: 99.00) -> 422 Unprocessable (payload hash mismatch)`,
    misconceptions: [
      {
        myth: 'HTTP POST is safe to retry automatically whenever the client hits a network timeout.',
        reality: 'A timeout means "unknown outcome" — the server may have already committed the charge and lost the response packet.',
      },
      {
        myth: 'Rate limiting is only a security feature against DDoS attackers.',
        reality: 'Its most frequent everyday job is protecting shared multi-tenant backends from accidental client retry loops and noisy neighbors.',
      },
    ],
    commonMistakes: [
      'Checking `SELECT` then `INSERT` for an idempotency key outside a transaction/unique constraint (classic race condition).',
      'Returning HTTP 500 instead of 429 with `Retry-After`, causing clients to aggressively retry even faster.',
    ],
    exercises: [
      {
        id: 'ex-api-1',
        title: 'Design an atomic Redis rate limiter check',
        prompt: 'Why does doing `GET key` followed by `SET key val-1` from Node.js break under high concurrency? Describe the atomic fix.',
        hints: ['Think about two concurrent API servers running `GET` at the same millisecond.'],
        solution: `Both pods read remaining = 1 simultaneously, both allow the request, and both write 0 — exceeding the limit.
Fix: Execute the read-check-refill-decrement inside a single Redis Lua script (Redis executes Lua atomically on its single command thread).`,
        verificationNote: 'Always enforce check-and-update atomically at the shared store.',
      },
    ],
    extraQuiz: [
      {
        id: 'q3',
        question: 'Which HTTP status code indicates rate limiting and should be paired with `Retry-After`?',
        options: ['400 Bad Request', '409 Conflict', '429 Too Many Requests', '502 Bad Gateway'],
        correctIndex: 2,
        explanation: '429 signals quota exhaustion explicitly so well-behaved clients back off properly.',
      },
      {
        id: 'q4',
        question: 'What should a payment API return if an existing `Idempotency-Key` is reused with a DIFFERENT request body?',
        options: ['Charge the new amount', 'Return the old response silently', 'Return 422 Unprocessable / conflict error', 'Delete the key'],
        correctIndex: 2,
        explanation: 'Comparing a SHA-256 request hash catches client bugs attempting to reuse keys across distinct payloads.',
      },
      {
        id: 'q5',
        question: 'If Redis goes down completely, what is the safer policy for a login/OTP endpoint vs a public product catalog?',
        options: [
          'Fail-open for both',
          'Fail-closed for login/OTP (security), fail-open with local fallback for public catalog (availability)',
          'Shut down all servers',
          'Return 200 empty arrays everywhere',
        ],
        correctIndex: 1,
        explanation: 'Auth/OTP risks brute-force abuse (fail-closed); public read paths prioritize availability with conservative local limits.',
      },
    ],
    extraInterviews: [
      {
        level: 'beginner',
        question: 'Which HTTP methods are defined as idempotent, and which are safe?',
        guidance: 'Safe (read-only): GET, HEAD, OPTIONS. Idempotent: GET, HEAD, OPTIONS, PUT, DELETE (POST requires an explicit Idempotency-Key).',
      },
      {
        level: 'intermediate',
        question: 'How does exponential backoff with jitter prevent retry storms?',
        guidance: 'Exponential delay spaces out retries; random jitter desynchronizes thousands of clients that timed out together so they do not slam the recovering service in lockstep.',
      },
      {
        level: 'advanced',
        question: 'Compare client-side local token buckets with centralized Redis rate limiting at 200,000 RPS.',
        guidance: 'Central Redis adds RTT + hot shard pressure; hybrid approach syncs quotas asynchronously in batches to edge/in-process buckets, trading tiny overage accuracy for sub-ms overhead.',
      },
    ],
  },
};
