import type { Lesson } from './types';

export const FOUNDATIONS_LESSONS: Lesson[] = [
  {
    id: 'cpu-memory-storage',
    domainId: 'foundations-math',
    moduleId: 'm-hardware-basics',
    title: 'How CPUs, Memory & Storage Actually Work',
    summary:
      'Build rock-solid latency intuition across CPU registers, L1–L3 caches, RAM, NVMe SSDs, spinning disks, and network round trips.',
    difficulty: 'beginner',
    estimatedMinutes: 14,
    prerequisites: [],
    relatedLessonIds: ['estimation-littles-law', 'processes-threads-virtual-memory', 'btree-lsm-indexes'],
    learningObjectives: [
      'Rank CPU cache, RAM, NVMe, HDD, and network hops by orders of magnitude.',
      'Explain why sequential access beats random access across memory and storage.',
      'Connect hardware limits directly to caching, indexing, and batching choices.',
    ],
    tags: ['cpu', 'memory', 'cache', 'nvme', 'latency', 'hardware'],
    introduction:
      'Every software system — from a mobile app to Netflix — runs on physical silicon, wires, and disks. A CPU performs arithmetic in under a nanosecond, while reading from main memory takes roughly 100 nanoseconds and crossing an ocean over fiber takes tens of milliseconds. Understanding those gaps explains nearly every performance optimization in software engineering.',
    whyItMatters:
      'If you do not know how fast memory is compared to disk or network, you will guess when optimizing: caching the wrong thing, making chatty database calls inside a loop, or paying for larger CPUs when the bottleneck is actually disk IOPS.',
    analogy:
      'Think of your desk. Registers are what you hold in your hands. L1/L2 cache is the notepad right in front of you. RAM is your filing cabinet across the room. An NVMe SSD is the storage locker down the hall. A cross-region network call is mailing a letter to another city.',
    technicalExplanation: [
      'Modern CPUs never read single bytes from RAM; they pull 64-byte cache lines into L1/L2/L3 SRAM caches. Spatial locality (reading adjacent bytes) lets hardware prefetchers keep execution cores fed without stalling.',
      'Main memory (DRAM) is volatile and ~100× slower than L1 cache, yet orders of magnitude faster than durable storage. It holds running process stacks, heaps, OS page cache, and in-memory stores like Redis.',
      'NVMe SSDs communicate over PCIe lanes with massive parallelism and ~100 µs read latency, whereas spinning HDDs physically move a mechanical arm (~5–10 ms seek). Even on SSDs, sequential scans saturate bandwidth far more efficiently than scattered random 4 KB reads.',
    ],
    internalWorking: [
      'An instruction requests memory address 0x7fff... -> CPU checks L1 data cache (~1 ns).',
      'On L1 miss, checks L2 (~4 ns), then shared L3 (~15 ns).',
      'On L3 miss, the memory controller fetches a 64-byte cache line from DRAM (~80–100 ns).',
      'If the virtual page is not in RAM (page fault), the OS kernel suspends the thread and reads 4 KB pages from SSD (~100 µs) or HDD (~10 ms) into the page cache.',
      'Finally, the page table entry updates and the CPU resumes execution.',
    ],
    visualHint: {
      caption: 'Human-scaled latency comparison (if 1 CPU cycle ≈ 1 second):',
      steps: [
        'L1 cache reference (~1 ns) ≈ 1 second',
        'RAM access (~100 ns) ≈ 2 minutes',
        'NVMe SSD random read (~100 µs) ≈ 1 day',
        'HDD seek (~10 ms) ≈ 4 months',
        'Same-region datacenter RTT (~0.5 ms) ≈ 6 days',
        'Cross-continent RTT (~150 ms) ≈ 4.7 years',
      ],
    },
    practicalExample: {
      title: 'Why contiguous arrays beat linked lists on modern CPUs',
      description: 'Traversing a packed array triggers automatic hardware prefetching inside 64-byte cache lines; chasing scattered heap pointers causes repeated DRAM stalls.',
      language: 'ts',
      code: `// Cache-friendly: contiguous numbers fit ~8 values per 64-byte cache line
const values = new Float64Array(1_000_000);
let sum = 0;
for (let i = 0; i < values.length; i++) {
  sum += values[i];
}

// Rule of thumb for system reviews:
// Avoid N+1 network/DB round trips inside loops — batch into 1 query.
// 200 sequential 5 ms DB calls = 1,000 ms latency.
// 1 batched query = ~8 ms latency.`,
    },
    failureScenarios: [
      {
        title: 'Thrashing when working set exceeds RAM',
        cause: 'Active process memory outgrows physical DRAM, forcing constant swap/page faults to disk.',
        mitigation: 'Right-size RAM headroom, trim oversized caches, or shard datasets horizontally.',
      },
      {
        title: 'N+1 latency amplification',
        cause: 'A loop issues one synchronous network or DB call per item, turning 2 ms calls into multi-second tail latency.',
        mitigation: 'Batch reads (`WHERE id = ANY(...)`), use DataLoaders, or parallelize bounded fan-outs.',
      },
    ],
    alternatives: [
      {
        option: 'In-memory store (Redis/Valkey)',
        strengths: 'Sub-millisecond reads, high ops/sec',
        weaknesses: 'Expensive per GB, volatile without AOF/RDB',
        bestFor: 'Hot keys, rate limits, sessions',
      },
      {
        option: 'NVMe SSD database',
        strengths: 'Durable, high random IOPS, cheaper per GB',
        weaknesses: '10–50× higher latency than RAM',
        bestFor: 'Authoritative transactional workloads',
      },
      {
        option: 'Object storage (S3/GCS)',
        strengths: 'Very cheap, 11-nines durability, elastic',
        weaknesses: '20–100 ms TTFB, no in-place edits',
        bestFor: 'Media, backups, analytics Parquet files',
      },
    ],
    interviewQuestions: [
      {
        level: 'beginner',
        question: 'Why is reading 1 MB sequentially from disk much faster than reading 256 random 4 KB blocks?',
        guidance: 'Explain seek latency (HDD), controller prefetch/queue depth (SSD), and OS read-ahead.',
      },
      {
        level: 'intermediate',
        question: 'If an API makes 10 sequential calls to a microservice with 99.9% availability and 15 ms p95 latency, what happens?',
        guidance: 'Latency sums to ~150 ms; compounded availability drops to 0.999^10 ≈ 99.0% (~3.6 days/yr downtime).',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Roughly how much slower is a RAM access compared to an L1 CPU cache hit?',
        options: ['About 2× slower', 'About 100× slower', 'About 1,000,000× slower', 'They are the same speed'],
        correctIndex: 1,
        explanation: 'L1 cache hits take ~1 ns while DRAM fetches take ~80–100 ns — roughly two orders of magnitude slower.',
      },
      {
        id: 'q2',
        question: 'Which access pattern best avoids unnecessary disk I/O bottlenecks?',
        options: ['One query per list item inside a loop', 'Disabling OS page cache', 'Batching reads and preserving sequential locality', 'Using smaller random 512-byte writes'],
        correctIndex: 2,
        explanation: 'Batching slashes round-trip count while sequential locality lets the CPU prefetcher, OS page cache, and SSD controller maximize throughput.',
      },
    ],
    summaryPoints: [
      'Hardware latency spans seven orders of magnitude from L1 cache (~1 ns) to cross-continent RTT (~150 ms).',
      'Cache lines (64 B) and OS pages (4 KB) reward contiguous, batched access patterns.',
      'Use RAM for hot working sets, NVMe for durable random I/O, and object storage for large immutable blobs.',
    ],
    nextLessonId: 'estimation-littles-law',
    references: [
      {
        title: 'Latency Numbers Every Programmer Should Know (Colin Scott)',
        url: 'https://colin-scott.github.io/personal_website/research/interactive_latency.html',
        kind: 'tool',
        note: 'Interactive year-by-year hardware latency reference inspired by Jeff Dean.',
      },
      {
        title: 'What Every Programmer Should Know About Memory (Ulrich Drepper)',
        url: 'https://people.freebsd.org/~lstewart/articles/cpumemory.pdf',
        kind: 'paper',
        note: 'Classic deep dive into DRAM, CPU caches, TLB, and NUMA.',
      },
    ],
  },
  {
    id: 'estimation-littles-law',
    domainId: 'foundations-math',
    moduleId: 'm-hardware-basics',
    title: "Back-of-the-Envelope Estimation & Little's Law",
    summary:
      'Turn fuzzy product requirements into defensible QPS, bandwidth, storage, concurrency, and headroom numbers before drawing boxes.',
    difficulty: 'beginner',
    estimatedMinutes: 16,
    prerequisites: ['cpu-memory-storage'],
    relatedLessonIds: ['cpu-memory-storage', 'load-balancing-scaling', 'caching-eviction-stampedes'],
    learningObjectives: [
      'Convert DAU and usage patterns into average and peak RPS using 86,400 s/day.',
      "Apply Little's Law (L = λW) to size thread pools, connection pools, and replicas.",
      'Project multi-year storage with replication and compression factors.',
    ],
    tags: ['estimation', 'qps', 'littles-law', 'bandwidth', 'storage', 'math'],
    introduction:
      'Before choosing databases or splitting microservices, a good architect asks: "How big is this actually?" Back-of-the-envelope math keeps you from over-engineering a 20 RPS internal tool or under-provisioning a 50,000 RPS launch.',
    whyItMatters:
      'A single spreadsheet of rough numbers eliminates entire classes of wrong architectures. If writes are 12 RPS, a single Postgres instance easily handles it for years — no Kafka cluster or custom sharding required yet.',
    analogy:
      "Think of a coffee shop (Little's Law). If 2 customers arrive per minute (λ) and each order takes 5 minutes to serve (W), you will average L = 2 × 5 = 10 customers waiting inside at any moment.",
    technicalExplanation: [
      'There are 86,400 seconds in a day (~10^5 for quick mental math). Dividing daily requests by 86,400 yields average RPS; multiplying by a peak factor (typically 3×–10×) estimates spike load.',
      "Little's Law states L = λ · W: average concurrency (L) equals arrival rate (λ) times mean service time (W). Slow downstream dependencies multiply active connections even when request rate stays flat.",
      'Storage sizing multiplies daily writes × record size × compression factor × 365 × retention years × replication factor. Always separate raw write volume from replicated durable footprint.',
    ],
    internalWorking: [
      'Total daily requests = DAU × requests per user per day.',
      'Average RPS = total daily requests ÷ 86,400.',
      'Peak RPS = average RPS × peak multiplier (account for diurnal curves & launches).',
      "Required concurrency = Peak RPS × average latency in seconds (Little's Law).",
      'Ingress/egress Mbps = Peak RPS × payload KB × 8 ÷ 1,000.',
    ],
    visualHint: {
      caption: 'Quick mental math anchors:',
      steps: [
        '1 day = 86,400 s (≈ 100,000 s for rapid order-of-magnitude checks)',
        '1M req/day ≈ 12 avg req/s (≈ 36–60 peak req/s)',
        '100M req/day ≈ 1,157 avg req/s (≈ 3.5K–6K peak req/s)',
        '1 KB × 1M records/day ≈ 1 GB/day ≈ 365 GB/year (raw)',
      ],
    },
    practicalExample: {
      title: "Sizing connection pools with Little's Law",
      description: 'When DB query latency jumps from 10 ms to 200 ms at 500 RPS, active connections explode 20× — exhausting pools fast.',
      language: 'ts',
      code: `function requiredConcurrency(peakRps: number, avgLatencyMs: number): number {
  const latencySec = avgLatencyMs / 1000;
  return Math.ceil(peakRps * latencySec);
}

console.log(requiredConcurrency(500, 10));  // 5 concurrent DB connections
console.log(requiredConcurrency(500, 200)); // 100 concurrent DB connections!
// Queueing explodes non-linearly past ~70-80% server utilization.`,
    },
    failureScenarios: [
      {
        title: 'Using average RPS instead of peak RPS',
        cause: 'Ignoring diurnal spikes, regional overlap, or flash-sale bursts.',
        mitigation: 'Size critical paths for peak × failover headroom (typically 60–70% max target utilization).',
      },
      {
        title: 'Forgetting replication & WAL overhead',
        cause: 'Only counting logical JSON row size without indexes, WAL logs, and 3× replicas.',
        mitigation: 'Include replication factor and ~1.3–2× index/overhead margin in storage budgets.',
      },
    ],
    alternatives: [
      {
        option: 'Rough order-of-magnitude math',
        strengths: 'Fast (2 minutes), guides early architecture calls',
        weaknesses: 'Ignores tail distributions and hot keys',
        bestFor: 'RFCs, design reviews, interviews',
      },
      {
        option: 'Production load testing',
        strengths: 'Reveals GC pauses, lock contention, real p99',
        weaknesses: 'Requires staging parity and setup time',
        bestFor: 'Pre-launch sign-off and SLA validation',
      },
    ],
    interviewQuestions: [
      {
        level: 'beginner',
        question: 'A service has 10M DAU making 20 requests/day each. What is the rough average and 4× peak RPS?',
        guidance: '200M / 86,400 ≈ 2,315 avg RPS; 4× peak ≈ 9,260 RPS.',
      },
      {
        level: 'advanced',
        question: 'Why does latency rise sharply once CPU or connection utilization climbs past 80%?',
        guidance: 'M/M/1 queueing theory: wait time grows with ρ/(1−ρ), approaching infinity as utilization ρ → 1.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: "According to Little's Law (L = λW), a service handling 400 req/s with 50 ms average latency holds how many concurrent requests?",
        options: ['8 requests', '20 requests', '200 requests', '8,000 requests'],
        correctIndex: 1,
        explanation: 'L = 400 × 0.05 s = 20 concurrent in-flight requests.',
      },
      {
        id: 'q2',
        question: 'Why should you keep steady-state utilization below ~70% on latency-sensitive nodes?',
        options: ['Cloud providers shut nodes down at 75%', 'Queueing delay rises sharply near 100% utilization and failover adds load', 'RAM stops caching above 70%', 'TCP drops packets automatically'],
        correctIndex: 1,
        explanation: 'Near saturation, wait times spike non-linearly (ρ/(1−ρ)) and losing one AZ/replica shifts traffic onto survivors.',
      },
    ],
    summaryPoints: [
      'Always compute average RPS, peak RPS, ingress/egress bandwidth, and replicated multi-year storage.',
      "Little's Law (L = λW) links slow dependencies directly to pool exhaustion and cascading outages.",
      'Try the Capacity Estimator inside the Playground to test live formulas against your own topologies.',
    ],
    nextLessonId: 'processes-threads-virtual-memory',
    references: [
      {
        title: 'Designing Data-Intensive Applications (Martin Kleppmann)',
        url: 'https://dataintensive.net/',
        kind: 'book',
        note: 'Chapter 1 covers reliability, scalability, and latency percentiles.',
      },
      {
        title: 'Systems Performance (Brendan Gregg)',
        url: 'https://www.brendangregg.com/systems-performance-2nd-edition-book.html',
        kind: 'book',
        note: 'Definitive guide to queueing theory, USE method, and OS profiling.',
      },
    ],
  },
  {
    id: 'processes-threads-virtual-memory',
    domainId: 'os-languages',
    moduleId: 'm-os-core',
    title: 'Processes, Threads & Virtual Memory',
    summary:
      'Understand isolated address spaces, context switching, page tables, concurrency primitives, mutexes, and how deadlocks occur.',
    difficulty: 'beginner',
    estimatedMinutes: 18,
    prerequisites: ['cpu-memory-storage'],
    relatedLessonIds: ['cpu-memory-storage', 'acid-mvcc-isolation'],
    learningObjectives: [
      'Distinguish processes from threads in memory isolation and switch cost.',
      'Explain virtual memory, page tables, and TLB hits/misses.',
      'Identify the four Coffman conditions that cause deadlocks and how to break them.',
    ],
    tags: ['os', 'processes', 'threads', 'virtual-memory', 'deadlock', 'mutex'],
    introduction:
      'Operating systems let thousands of programs share a handful of CPU cores safely without overwriting each other’s memory. They pull off this illusion using two foundational abstractions: virtual memory and preemptive scheduling.',
    whyItMatters:
      'High-concurrency backend bugs — race conditions, lock contention, OOM kills, and mysterious tail-latency spikes — almost always trace back to thread scheduling, shared memory synchronization, or virtual memory pressure.',
    analogy:
      'A process is a separate house with its own locked walls and private kitchen (memory space). Threads are roommates sharing that same kitchen — fast to pass ingredients, but if two reach for the same pan without coordination, chaos follows.',
    technicalExplanation: [
      'Each process owns an isolated virtual address space mapped to physical RAM frames via multi-level page tables cached in the CPU’s TLB (Translation Lookaside Buffer).',
      'Threads share code, heap, and open file descriptors inside one process while keeping independent stacks and register states. Context switching between processes flushes more mapping context than switching sibling threads.',
      'Synchronization primitives (mutexes, semaphores, RW locks) protect critical sections. Holding locks across slow I/O stalls runnable threads; acquiring multiple locks in inconsistent orders triggers deadlocks.',
    ],
    internalWorking: [
      'Program allocates memory -> kernel reserves virtual pages lazily (demand paging).',
      'First write triggers a minor page fault -> OS assigns a physical frame and updates the page table.',
      'Scheduler allocates time slices (e.g., Round Robin / CFS) across runnable threads.',
      'Timer interrupt saves thread registers to its kernel stack, picks next runnable thread, and restores state.',
    ],
    visualHint: {
      caption: 'Four Coffman conditions required for a deadlock (break any one to prevent it):',
      steps: [
        '1. Mutual exclusion — resource held exclusively',
        '2. Hold and wait — holding lock A while requesting lock B',
        '3. No preemption — lock cannot be forcibly revoked',
        '4. Circular wait — Thread 1 waits on T2 while T2 waits on T1',
      ],
    },
    practicalExample: {
      title: 'Preventing deadlocks via consistent lock ordering',
      description: 'Sorting lock IDs breaks the circular-wait condition deterministically across every goroutine or thread.',
      language: 'ts',
      code: `async function transfer(fromId: string, toId: string, amount: number) {
  // Always acquire locks in canonical alphabetical order
  const [first, second] = fromId < toId ? [fromId, toId] : [toId, fromId];
  await withLock(first, async () => {
    await withLock(second, async () => {
      await applyBalanceDelta(fromId, -amount);
      await applyBalanceDelta(toId, amount);
    });
  });
}`,
    },
    failureScenarios: [
      {
        title: 'Thread-per-request exhaustion',
        cause: 'Spawning 10,000 OS threads wastes GBs on stacks and thrashes CPU caches during scheduling.',
        mitigation: 'Use event loops (Node/epoll), virtual threads (Java 21), goroutines, or bounded worker pools.',
      },
      {
        title: 'Lock convoy & priority inversion',
        cause: 'A hot global mutex serializes all cores while threads block waiting for the holder.',
        mitigation: 'Shard locks, shorten critical sections, or use lock-free atomics where valid.',
      },
    ],
    alternatives: [
      {
        option: 'Multi-process isolation',
        strengths: 'Crash isolation, simple reasoning, strong security boundary',
        weaknesses: 'Higher RAM overhead, IPC serialization cost',
        bestFor: 'Browsers, worker sandboxes, untrusted plugins',
      },
      {
        option: 'Async I/O + event loop',
        strengths: 'Tiny memory per socket, scales to 100K+ idle connections',
        weaknesses: 'CPU-bound work blocks the loop unless offloaded',
        bestFor: 'API gateways, chat servers, proxies',
      },
      {
        option: 'Green / virtual threads',
        strengths: 'Linear readable code with cheap user-space scheduling',
        weaknesses: 'Fewer mature profiling tools in older runtimes',
        bestFor: 'Go services, modern JVM backends',
      },
    ],
    interviewQuestions: [
      {
        level: 'beginner',
        question: 'What is the practical difference between a process and a thread?',
        guidance: 'Memory isolation, stack/heap ownership, crash blast radius, and context-switch overhead.',
      },
      {
        level: 'advanced',
        question: 'Why does the Linux OOM killer terminate processes even when free swap exists or disk is empty?',
        guidance: 'Address memory overcommit, cgroup container limits, RSS vs virtual size, and thrashing prevention.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which approach reliably eliminates circular-wait deadlocks when locking two accounts?',
        options: ['Increasing thread priority', 'Acquiring locks in a fixed global order', 'Adding sleep(10) between calls', 'Making the mutex recursive'],
        correctIndex: 1,
        explanation: 'Canonical lock ordering guarantees cycles can never form in the wait-for graph.',
      },
      {
        id: 'q2',
        question: 'What hardware structure speeds up virtual-to-physical address translation?',
        options: ['ALU', 'TLB (Translation Lookaside Buffer)', 'DMA controller', 'HDD platter'],
        correctIndex: 1,
        explanation: 'The TLB caches recent page-table translations so most memory accesses avoid extra RAM lookups.',
      },
    ],
    summaryPoints: [
      'Processes isolate memory; threads share heap inside a process for cheap communication.',
      'Virtual memory + TLB protect address spaces and enable demand paging.',
      'Break circular wait with consistent lock ordering and keep I/O out of critical sections.',
    ],
    nextLessonId: 'life-of-a-web-request',
    references: [
      {
        title: 'Operating Systems: Three Easy Pieces (OSTEP)',
        url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
        kind: 'book',
        note: 'Free gold-standard textbook covering virtualization, concurrency, and persistence.',
      },
    ],
  },
  {
    id: 'life-of-a-web-request',
    domainId: 'networking',
    moduleId: 'm-net-lifecycle',
    title: 'Life of a Web Request (DNS, TCP, TLS, HTTP)',
    summary:
      'Trace every round trip from typing a URL to rendering bytes: recursive DNS, TCP 3-way handshake, TLS 1.3, HTTP/2–3, and QUIC.',
    difficulty: 'beginner',
    estimatedMinutes: 18,
    prerequisites: ['cpu-memory-storage'],
    relatedLessonIds: ['api-idempotency-rate-limiting', 'load-balancing-scaling'],
    labId: 'networking',
    learningObjectives: [
      'Map every network hop and RTT from browser URL entry to first byte.',
      'Explain why TLS 1.3 and HTTP/3 (QUIC) slash connection setup latency.',
      'Identify where DNS TTLs, timeouts, and head-of-line blocking hurt reliability.',
    ],
    tags: ['dns', 'tcp', 'tls', 'http', 'http3', 'quic', 'networking'],
    introduction:
      'Opening a web page feels instantaneous, yet behind the scenes your browser negotiates naming, routing, reliable transport, encryption, and application framing — all in a fraction of a second.',
    whyItMatters:
      'When an API feels slow or sporadically times out, knowing which layer stalled (DNS resolution vs TCP SYN drop vs TLS handshake vs backend TTFB) turns hours of guessing into a 30-second diagnosis.',
    analogy:
      'Calling a business: DNS is looking up the phone number, TCP is confirming both sides can hear clearly, TLS is agreeing on a secret code, and HTTP is actually placing your order.',
    technicalExplanation: [
      'DNS resolves hostnames hierarchically (browser/OS cache → recursive resolver → root → TLD → authoritative server). TTL balances fast failover against lookup latency and load.',
      'TCP provides ordered, reliable byte streams using a 3-way handshake (SYN, SYN-ACK, ACK) and congestion control. A dropped packet stalls all subsequent bytes inside one TCP stream (head-of-line blocking).',
      'TLS 1.3 cuts encrypted handshake overhead to 1 RTT (and 0-RTT for resumed sessions with replay caveats). HTTP/3 moves transport to QUIC over UDP so independent streams never block each other on packet loss.',
    ],
    internalWorking: [
      '1. Browser checks local DNS cache, then queries recursive resolver -> returns IPv4/IPv6.',
      '2. TCP establishes connection via SYN -> SYN-ACK -> ACK (1 RTT).',
      '3. TLS 1.3 exchanges ECDHE key share + verifies certificate chain (1 RTT).',
      '4. Request reaches Anycast Edge CDN -> cache hit returns immediately, or forwards to Load Balancer → API Gateway → Service.',
      '5. Response streams back with compression (Brotli/gzip) and Keep-Alive reuses the socket.',
    ],
    visualHint: {
      caption: 'Cold-connection RTT budget (before HTTP/3 / Keep-Alive reuse):',
      steps: [
        'DNS lookup (uncached): 1–3 RTT',
        'TCP 3-way handshake: 1 RTT',
        'TLS 1.3 handshake: 1 RTT (TLS 1.2 needed 2 RTT)',
        'HTTP GET -> TTFB: 1 RTT + server processing time',
        'Total cold request: ~3–6 RTT + backend latency!',
      ],
    },
    practicalExample: {
      title: 'Inspecting per-phase latency directly with curl',
      description: 'Never guess whether a slow endpoint is DNS, TLS, or server processing — time each phase directly.',
      language: 'bash',
      code: `curl -o /dev/null -s -w \\
  "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s\\n" \\
  https://example.com/`,
    },
    failureScenarios: [
      {
        title: 'DNS cache staleness during failover',
        cause: 'Long TTLs keep clients sending traffic to a dead region IP even after health checks flip.',
        mitigation: 'Use short TTLs (30–60s) on failover records or Anycast routing.',
      },
      {
        title: 'TCP head-of-line blocking on lossy mobile links',
        cause: 'A single dropped packet stalls every multiplexed HTTP/2 stream on that connection.',
        mitigation: 'Enable HTTP/3 (QUIC) at the CDN/edge to isolate stream loss.',
      },
    ],
    alternatives: [
      {
        option: 'HTTP/1.1 + Keep-Alive',
        strengths: 'Simple, universally supported',
        weaknesses: 'Needs many parallel connections, header bloat',
        bestFor: 'Legacy internal tooling',
      },
      {
        option: 'HTTP/2 over TCP',
        strengths: 'Multiplexing, HPACK header compression',
        weaknesses: 'TCP-level head-of-line blocking on packet loss',
        bestFor: 'Low-loss datacenter & web traffic',
      },
      {
        option: 'HTTP/3 over QUIC (UDP)',
        strengths: 'Fast 1-RTT combined handshake, independent streams, connection migration',
        weaknesses: 'Some corporate firewalls throttle UDP',
        bestFor: 'Mobile and global public web edges',
      },
    ],
    interviewQuestions: [
      {
        level: 'beginner',
        question: 'Walk through what happens when a user enters a URL and hits Enter.',
        guidance: 'Cover DNS caches/hierarchy, TCP 3-way handshake, TLS 1.3 cert check, CDN/LB routing, HTTP request/response, and rendering.',
      },
      {
        level: 'advanced',
        question: 'Why does TLS 1.3 0-RTT create a security risk for state-changing requests?',
        guidance: 'Early data can be replayed by an attacker; allow 0-RTT only on strictly idempotent reads.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What major problem in HTTP/2 does HTTP/3 (QUIC) solve at the transport layer?',
        options: ['DNS caching', 'TCP head-of-line blocking across multiplexed streams', 'JSON parsing overhead', 'TLS certificate issuance'],
        correctIndex: 1,
        explanation: 'QUIC runs streams independently over UDP so one lost packet only pauses the affected stream.',
      },
      {
        id: 'q2',
        question: 'How many network round trips does a fresh TLS 1.3 handshake add after TCP connects?',
        options: ['0 RTT', '1 RTT', '3 RTT', '5 RTT'],
        correctIndex: 1,
        explanation: 'TLS 1.3 completes key agreement and authentication in 1 RTT (down from 2 RTT in TLS 1.2).',
      },
    ],
    summaryPoints: [
      'Connection reuse (Keep-Alive, pooling) and edge termination dramatically shrink cold RTT costs.',
      'TLS 1.3 trims handshake latency; HTTP/3 (QUIC) eliminates TCP-level stream blocking.',
      'Explore the interactive Request Lifecycle Lab in Labs to inspect every hop and inject packet loss.',
    ],
    nextLessonId: 'api-idempotency-rate-limiting',
    references: [
      {
        title: 'RFC 9110 — HTTP Semantics',
        url: 'https://www.rfc-editor.org/rfc/rfc9110',
        kind: 'rfc',
        note: 'Authoritative specification for HTTP methods, status codes, idempotency, and caching headers.',
      },
      {
        title: 'RFC 9000 — QUIC Transport Protocol',
        url: 'https://www.rfc-editor.org/rfc/rfc9000',
        kind: 'rfc',
        note: 'Defines QUIC streams, flow control, and connection migration underlying HTTP/3.',
      },
    ],
  },
  {
    id: 'api-idempotency-rate-limiting',
    domainId: 'backend-apis',
    moduleId: 'm-api-design',
    title: 'API Design, Idempotency & Rate Limiting',
    summary:
      'Design resilient APIs that survive network retries, prevent double-charges with idempotency keys, and defend backends with rate limiters.',
    difficulty: 'intermediate',
    estimatedMinutes: 17,
    prerequisites: ['life-of-a-web-request'],
    relatedLessonIds: ['load-balancing-scaling', 'caching-eviction-stampedes'],
    labId: 'load-balancing',
    learningObjectives: [
      'Choose REST vs gRPC based on latency, contract strictness, and client reach.',
      'Implement idempotent mutation endpoints safe under client retries.',
      'Compare Token Bucket, Leaky Bucket, Fixed Window, and Sliding Window rate limiters.',
    ],
    tags: ['api', 'rest', 'grpc', 'idempotency', 'rate-limiting', 'retries'],
    introduction:
      'On unreliable networks, a client never knows if a timed-out `POST /payments` failed before reaching the server or succeeded right before the response dropped. Well-designed APIs embrace retries safely through idempotency and protect availability through rate limiting.',
    whyItMatters:
      'Without idempotency, retries charge users twice or create duplicate orders. Without rate limits and jittered backoff, one noisy tenant or buggy retry loop can take down an entire multi-tenant platform.',
    analogy:
      'An idempotency key is like writing a unique confirmation code on a check: even if the bank sees two photocopies of the same check, it honors the payment exactly once.',
    technicalExplanation: [
      'Clients send an `Idempotency-Key` header (UUID) on mutating requests. The server stores key → response atomically inside the same database transaction as the mutation, returning the stored result on duplicates.',
      'Cursor pagination (`WHERE id > last_id LIMIT 50`) stays O(log N) and avoids duplicate/missing rows under concurrent inserts, unlike large `OFFSET` scans.',
      'Token Bucket rate limiters allow controlled bursts while enforcing an average refill rate; Sliding Window Log/Counter avoids boundary spikes of Fixed Window counters.',
    ],
    internalWorking: [
      'Client generates unique UUID key and sends `POST /v1/charges` with `Idempotency-Key: k`.',
      'Server begins DB transaction, checks unique constraint on `(tenant_id, idempotency_key)`.',
      'If already completed -> return cached HTTP status & body without re-executing side effects.',
      'If new -> insert placeholder row (`in_progress`), perform mutation, store final response JSON, commit.',
    ],
    visualHint: {
      caption: 'Token Bucket vs Fixed Window burst behavior:',
      steps: [
        'Fixed Window (100 req/min): 100 req at 00:59 + 100 req at 01:01 = 200 req in 2 seconds!',
        'Token Bucket (cap=20, refill=10/s): allows brief 20-req burst, then smoothly caps at 10/s.',
        'Return HTTP 429 Too Many Requests with Retry-After header when depleted.',
      ],
    },
    practicalExample: {
      title: 'Atomic Redis Token Bucket check (Lua script sketch)',
      description: 'Running read-modify-write inside a single Redis Lua script eliminates race conditions across API pods.',
      language: 'sql',
      code: `-- PostgreSQL idempotency ledger pattern
CREATE TABLE idempotency_keys (
  tenant_id       TEXT NOT NULL,
  key             TEXT NOT NULL,
  request_hash    TEXT NOT NULL,
  status_code     INT,
  response_body   JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, key)
);`,
    },
    failureScenarios: [
      {
        title: 'Retry storm magnifying an outage',
        cause: 'Every client retries immediately at the exact same interval after a 503 spike.',
        mitigation: 'Require exponential backoff with full jitter and respect `Retry-After` headers.',
      },
      {
        title: 'Same idempotency key reused with different payload',
        cause: 'Client bug reuses a UUID for a different amount or target account.',
        mitigation: 'Compare `request_hash` and return `422 Unprocessable Entity` on mismatch.',
      },
    ],
    alternatives: [
      {
        option: 'REST / JSON over HTTP',
        strengths: 'Readable, universal browser/SDK support, CDN-cacheable',
        weaknesses: 'Higher serialization overhead, looser schemas without OpenAPI',
        bestFor: 'Public APIs and web frontends',
      },
      {
        option: 'gRPC / Protobuf',
        strengths: 'Compact binary framing, strict contracts, bi-directional streaming',
        weaknesses: 'Poor direct browser support (needs gRPC-Web proxy)',
        bestFor: 'High-throughput service-to-service calls',
      },
    ],
    interviewQuestions: [
      {
        level: 'intermediate',
        question: 'How would you design a distributed rate limiter across 20 stateless API servers?',
        guidance: 'Centralized Redis Lua script (atomic) vs local token buckets synced periodically (lower latency, softer accuracy).',
      },
      {
        level: 'advanced',
        question: 'What happens if your rate limiter Redis cluster goes down?',
        guidance: 'Decide explicitly per endpoint: fail-open (preserve checkout availability) vs fail-closed (protect login/OTP from abuse).',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why is cursor pagination preferred over OFFSET pagination for large feeds?',
        options: ['It uses less JSON syntax', 'OFFSET forces the database to scan and discard prior rows', 'Cursors automatically cache in CDNs', 'OFFSET cannot be sorted'],
        correctIndex: 1,
        explanation: 'Large OFFSET values degrade linearly as Postgres/MySQL must walk and skip preceding index entries.',
      },
      {
        id: 'q2',
        question: 'What status code signals a client has exceeded its rate limit?',
        options: ['401 Unauthorized', '409 Conflict', '429 Too Many Requests', '502 Bad Gateway'],
        correctIndex: 2,
        explanation: 'HTTP 429 pairs with `Retry-After` so clients know to back off cleanly.',
      },
    ],
    summaryPoints: [
      'Always combine client retries with idempotency keys and exponential backoff + jitter.',
      'Prefer cursor pagination and explicit payload hash checks on idempotent endpoints.',
      'Decide fail-open vs fail-closed behavior before deploying distributed rate limiters.',
    ],
    nextLessonId: 'load-balancing-scaling',
    references: [
      {
        title: 'Stripe Engineering — Designing robust APIs with idempotency',
        url: 'https://stripe.com/blog/idempotency',
        kind: 'blog',
        note: 'Classic production walkthrough of atomic idempotency keys and recovery.',
      },
      {
        title: 'AWS Architecture Blog — Exponential Backoff And Jitter',
        url: 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/',
        kind: 'blog',
        note: 'Quantitative simulation showing why jitter eliminates retry waves.',
      },
    ],
  },
];
