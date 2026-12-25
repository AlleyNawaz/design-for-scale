import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const OS_CONCURRENCY_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-035', domainId: 'DOM-06', courseId: 'CRS-08', moduleId: 'MOD-08-01',
    lessonType: 'os', difficulty: 'Intermediate', estimatedMinutes: 60, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-007', 'LES-016'], relatedLessonIds: ['LES-036', 'LES-037', 'LES-040'],
    prevLessonId: 'LES-034', nextLessonId: 'LES-036', legacyLessonId: 'processes-threads-virtual-memory',
    tags: ['kernel', 'user-space', 'syscall', 'process', 'thread', 'context-switch'],
    title: 'Kernel Space, User Space, System Calls, Processes and Threads',
    summary: 'Trace privilege rings, syscall traps, isolated process address spaces, shared-memory threads, and context-switch overhead.',
    outcomePreview: 'You will explain why a crashed thread can kill its whole process while a crashed process stays isolated.',
    whyItMatters: 'Every server scales across processes, threads, or async event loops. Understanding isolation and context-switch costs explains why 10,000 OS threads thrash memory and CPU while epoll handles idle sockets effortlessly.',
    learningObjectives: [
      'Distinguish restricted user space from privileged kernel space and trace a syscall trap.',
      'Compare isolated process memory against threads sharing one heap and file descriptor table.',
      'Explain why switching processes costs more than switching threads (page-table / TLB impact).',
    ],
    prerequisiteReview: [{ concept: 'CPU Registers & Stack Frames', recap: 'Context switching saves and restores PC, SP, and registers.', lessonId: 'LES-007' }],
    coreExplanation: {
      intuition: 'A process is a locked apartment with its own kitchen and furniture (isolated virtual memory). Threads are roommates sharing that same apartment: they pass notes on the kitchen table (heap) instantly, yet one roommate burning the kitchen down impacts everyone inside.',
      definition: 'The OS enforces hardware privilege separation: user-space apps request disk, network, or process resources via controlled traps called system calls. A process owns an isolated virtual address space (PCB); threads share that address space while keeping separate stacks and registers (TCB).',
      keyTerms: [
        { term: 'System Call', meaning: 'Controlled CPU trap switching from user mode to kernel mode to perform privileged I/O or scheduling.' },
        { term: 'PCB / TCB', meaning: 'Process/Thread Control Block storing PID, state, page-table pointer, and saved CPU registers.' },
        { term: 'Context Switch', meaning: 'Saving one task registers to RAM, restoring another task state (plus TLB churn across processes).' },
      ],
      mechanics: [
        'Every thread allocates its own private call stack (~1 to 8 MB reserved virtual space) so local variables never collide.',
        'Switching threads inside the same process keeps the same page table (warm TLB), costing less than switching processes.',
        'Hardware timers interrupt running threads preemptively so no single infinite loop freezes the entire machine.',
      ],
      internalSteps: [
        'User code invokes wrapper (e.g., read(fd, buf, n)).',
        'CPU switches ring 3 -> ring 0 via syscall trap instruction.',
        'Kernel validates fd and pointer bounds, performs/queues I/O, copies result back.',
        'Kernel returns to user space (sysret) resuming the instruction after syscall.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les035-pt', kind: 'comparison', title: 'Process vs Thread Resource Sharing',
        caption: 'Know exactly what is isolated versus shared to predict bugs and switch costs.',
        explanation: 'Shared heap enables fast communication yet introduces race conditions requiring synchronization.',
        table: {
          headers: ['Resource', 'Separate Processes', 'Threads in Same Process'],
          rows: [
            ['Virtual Address Space / Heap', 'Isolated (copy-on-write on fork)', 'Shared'],
            ['Call Stack & Registers', 'Private per process', 'Private per thread'],
            ['Open File Descriptors', 'Independent (inherited on fork)', 'Shared'],
            ['Fault Isolation', 'Crash contained', 'Uncaught crash kills entire process'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why a browser runs multiple tab processes instead of 1 giant multi-threaded process',
        scenario: 'One buggy web page triggers a renderer crash or infinite memory leak.',
        steps: [
          'Single-process design: one crashed tab destroys all 25 open tabs.',
          'Multi-process sandboxing: each origin runs in its own isolated OS process.',
          'Crashing one renderer isolates impact to that single tab while others keep working safely.',
        ],
        conclusion: 'Choose processes for fault/security isolation; choose threads for low-overhead shared-memory parallelism.',
      },
    ],
    codeExamples: [
      {
        title: 'Checking current process PID, parent PID, and runtime info',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `console.log('has pid:', typeof process.pid === 'number' && process.pid > 0);
console.log('has ppid:', typeof process.ppid === 'number' && process.ppid > 0);
console.log('arch:', process.arch, '| rss MB > 0:', process.memoryUsage().rss > 0);`,
        explanation: ['process.pid and ppid come straight from kernel syscalls (getpid/getppid).', 'RSS measures physical RAM frames currently mapped to this process.'],
        expectedOutput: `has pid: true
has ppid: true
arch: arm64 | rss MB > 0: true`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Isolation vs concurrency choices shape every modern runtime and server.',
      realSystems: [
        { system: 'PostgreSQL vs MySQL', howUsed: 'PostgreSQL spawns one backend process per client connection (strong isolation); MySQL uses threads inside one process.' },
        { system: 'Chromium / Modern Browsers', howUsed: 'Site-isolated processes protect sensitive tabs from crashes and speculative side-channel reads.' },
      ],
    },
    tradeoffs: {
      benefits: ['Hardware-enforced protection prevents buggy apps from corrupting the kernel or sibling processes.'],
      costsAndLimits: ['Frequent syscalls and excessive context switches burn CPU cycles on mode transitions and cache/TLB misses.'],
      whenToUse: ['Processes for crash/security boundaries; bounded thread pools for CPU-bound shared work.'],
      whenNotToUse: ['Never spawn 1 OS thread per idle WebSocket across 100k clients (use async epoll/kqueue).'],
      alternatives: [
        { option: 'Processes', strengths: 'Crash & security isolation', weaknesses: 'Higher RAM & IPC overhead', bestFor: 'Browser tabs, Postgres workers' },
        { option: 'Threads + Event Loop', strengths: 'Cheap shared memory / huge I/O scale', weaknesses: 'Race bugs & shared blast radius', bestFor: 'High-concurrency APIs' },
      ],
    },
    commonMistakes: [
      { mistake: 'Confusing concurrent I/O with spawning thousands of OS threads.', whyItHappens: 'Equating every simultaneous connection with one OS thread.', howToAvoid: 'Use async non-blocking I/O or lightweight goroutines/virtual threads.' },
      { mistake: 'Calling read()/write() one byte at a time inside tight loops.', whyItHappens: 'Triggers millions of expensive user->kernel syscall traps.', howToAvoid: 'Always wrap streams in buffered readers/writers (4 KB to 64 KB chunks).' },
    ],
    quiz: [
      { id: 'q1', question: 'Which resource is PRIVATE to each thread inside the same multi-threaded process?', options: ['Heap memory', 'Call stack and CPU registers', 'Open file descriptor table', 'Global variables'], correctIndex: 1, explanation: 'Threads share heap, globals, and open FDs, while each thread keeps its own private stack and registers.' },
      { id: 'q2', question: 'Why is a syscall slower than a normal user-space function call?', options: ['Disks spin on every call', 'CPU must cross privilege boundaries, save state, validate args in kernel mode, and switch back', 'Memory wipes on return', 'Strings re-encode'], correctIndex: 1, explanation: 'Privilege mode transitions and kernel validation cost orders of magnitude more cycles than a plain CALL/RET.' },
    ],
    exercises: [
      {
        id: 'ex-les035-1', title: 'Select process vs thread architecture',
        prompt: 'Choose multi-process or multi-threaded for: (1) sandboxed PDF parser running untrusted uploads, (2) parallel matrix math sharing a 4 GB array.',
        requirements: ['Justify using isolation vs memory copy cost.'],
        hints: ['Untrusted parser crashes should not kill the API server.'],
        evaluationCriteria: ['Accurate choice + rationale for both.'],
        solution: '1) PDF parser: separate sandboxed process (contains crashes and exploit blast radius).\n2) Matrix math: threads sharing the 4 GB array (zero 4 GB copy overhead).',
      },
    ],
    interviewConnection: {
      summary: 'Foundational OS interview opener separating crisp mental models from vague buzzwords.',
      qbankSubjects: ['operating-systems'],
      commonPrompts: ['Explain the difference between a process and a thread.', 'What happens during a system call and context switch?'],
      followUps: ['Why does switching processes impact the TLB more than switching threads?'],
    },
    furtherLearning: [
      { title: 'CPU Scheduling Algorithms, Preemption and Throughput vs Latency', reason: 'See how the kernel chooses which runnable thread gets the CPU next.', lessonId: 'LES-036' },
      { title: 'Virtual Memory, Page Tables, TLB, Page Faults and Replacement', reason: 'Inspect how per-process address isolation works in hardware.', lessonId: 'LES-040' },
    ],
    references: [
      { title: 'OSTEP Chapter 4-6: Processes & Direct Execution', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf', kind: 'book', note: 'Free textbook chapter detailing traps, syscalls, and context switches.' },
      { title: 'Linux man-pages: syscalls(2)', url: 'https://man7.org/linux/man-pages/man2/syscalls.2.html', kind: 'doc', note: 'Official catalog of Linux system calls.' },
    ],
  },
  {
    id: 'LES-036', domainId: 'DOM-06', courseId: 'CRS-08', moduleId: 'MOD-08-01',
    lessonType: 'os', difficulty: 'Intermediate', estimatedMinutes: 55, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-035'], relatedLessonIds: ['LES-037'],
    prevLessonId: 'LES-035', nextLessonId: 'LES-037', labId: 'os-scheduling',
    tags: ['scheduling', 'round-robin', 'sjf', 'mlfq', 'cfs', 'preemption'],
    title: 'CPU Scheduling Algorithms, Preemption and Throughput vs Latency',
    summary: 'Compute turnaround and waiting times across FCFS, SJF, Round Robin, and MLFQ, and see how real schedulers balance fairness against interactive latency.',
    outcomePreview: 'You will compute scheduler metrics accurately and diagnose why convoy effects stall interactive requests.',
    whyItMatters: 'One greedy CPU loop inside an async worker or misconfigured container quota stalls every other task waiting in the run queue, spiking p99 tail latency across healthy endpoints.',
    learningObjectives: [
      'Calculate waiting time and turnaround time for FCFS, SJF, and Round Robin.',
      'Explain the convoy effect and why preemptive short time slices improve interactive response.',
      'Describe how MLFQ and Linux fair scheduling prioritize I/O-bound interactive tasks automatically.',
    ],
    prerequisiteReview: [{ concept: 'Processes & Context Switch', recap: 'Timer interrupts allow the kernel to preempt running threads.', lessonId: 'LES-035' }],
    coreExplanation: {
      intuition: 'Imagine a grocery checkout lane. Letting one customer with 200 items go first stalls ten people holding just milk (convoy effect). Round Robin gives each person 1 minute at a time so quick errands finish promptly while big carts still make steady progress.',
      definition: 'CPU schedulers pick which Ready task runs next. Turnaround = Completion - Arrival; Waiting = Turnaround - Burst. Preemptive schedulers (Round Robin, MLFQ, Linux CFS/EEVDF) interrupt running tasks when time slices expire or higher-priority work wakes.',
      keyTerms: [
        { term: 'Convoy Effect', meaning: 'Short interactive jobs pile up behind one long CPU-heavy task under non-preemptive FCFS.' },
        { term: 'Time Quantum', meaning: 'Slice length (e.g., 4 to 20 ms) before Round Robin rotates to the next ready task.' },
        { term: 'Starvation', meaning: 'Low-priority task waits indefinitely while higher-priority jobs keep arriving.' },
      ],
      mechanics: [
        'Too tiny quantum (e.g., 0.1 ms) wastes CPU constantly context switching.',
        'Too huge quantum (e.g., 5 s) degrades Round Robin back into sluggish FCFS.',
        'MLFQ starts jobs high priority and demotes CPU hogs while keeping brief I/O-bound jobs responsive (with periodic priority boost preventing starvation!).',
      ],
      internalSteps: [
        'Ready task arrives and joins scheduler queue.',
        'Timer interrupt decrements remaining time quantum.',
        'On expiration or blocking I/O syscall, scheduler saves context and dispatches next runnable task.',
      ],
      formulasOrRules: ['Turnaround = Completion - Arrival', 'Waiting = Turnaround - Burst'],
    },
    diagrams: [
      {
        id: 'diag-les036-sched', kind: 'comparison', title: 'Scheduling algorithms trade-offs',
        caption: 'No single scheduler wins every metric simultaneously (throughput vs response vs fairness).',
        explanation: 'Real OS schedulers combine fair accounting with interactive sleep boosts.',
        table: {
          headers: ['Algorithm', 'Preemptive?', 'Main Strength', 'Key Risk'],
          rows: [
            ['FCFS', 'No', 'Zero switch overhead', 'Severe convoy effect'],
            ['SJF / SRTF', 'No / Yes', 'Optimal avg wait time', 'Needs unknown burst times; starves long jobs'],
            ['Round Robin', 'Yes', 'Fair & low response latency', 'Bad quantum hurts throughput/lag'],
            ['MLFQ / CFS', 'Yes', 'Balances I/O & CPU tasks', 'Needs boost/fairness tuning'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'FCFS convoy vs Round Robin (quantum = 2) on bursts [10, 2, 2] arriving at t=0',
        scenario: 'Three jobs arrive together: J1=10, J2=2, J3=2.',
        steps: [
          'FCFS order J1->J2->J3: completion times [10, 12, 14]; waits [0, 10, 12] -> avg wait = 7.33.',
          'Round Robin (q=2): J1(0-2), J2(2-4 done!), J3(4-6 done!), J1(6-14 done!).',
          'RR completion times [14, 4, 6]; waits [4, 2, 4] -> avg wait = 3.33 (much snappier for short jobs!).',
        ],
        conclusion: 'Preemption cuts average wait dramatically for mixed short/long workloads.',
      },
    ],
    codeExamples: [
      {
        title: 'Round Robin scheduler wait-time simulator',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function roundRobin(bursts, quantum) {
  const rem = [...bursts];
  const finish = new Array(bursts.length).fill(0);
  const q = bursts.map((_, i) => i);
  let t = 0;
  for (let head = 0; head < q.length; head++) {
    const i = q[head];
    const slice = Math.min(quantum, rem[i]);
    rem[i] -= slice;
    t += slice;
    if (rem[i] > 0) q.push(i);
    else finish[i] = t;
  }
  const waits = finish.map((f, i) => f - bursts[i]);
  const avg = waits.reduce((a, b) => a + b, 0) / waits.length;
  return { finish, waits, avgWait: Number(avg.toFixed(2)) };
}

console.log(roundRobin([10, 2, 2], 2));`,
        explanation: ['Uses a queue head cursor for O(1) rotation.', 'Matches our hand-traced worked example exactly (avgWait 3.33).'],
        expectedOutput: `{ finish: [ 14, 4, 6 ], waits: [ 4, 2, 4 ], avgWait: 3.33 }`,
        executionVerified: true,
        complexity: { time: 'O(total bursts / quantum)', space: 'O(n + total slices)' },
      },
    ],
    practicalApplication: {
      summary: 'Scheduling dynamics show up inside OS kernels, Kubernetes CPU limits, and async runtimes.',
      realSystems: [
        { system: 'Linux EEVDF / CFS', howUsed: 'Tracks virtual CPU time so interactive and batch services share cores fairly without starvation.' },
        { system: 'Kubernetes CFS Quota Throttling', howUsed: 'Setting tiny CPU limits (e.g., 100m) can pause a multi-threaded pod mid-period, spiking p99 latency.' },
      ],
    },
    tradeoffs: {
      benefits: ['Preemption prevents runaway tasks from freezing interactive systems.'],
      costsAndLimits: ['Every forced preemption pays context-switch and cache-coldness costs.'],
      whenToUse: ['Use cooperative async for I/O waiting; preemptive fairness for mixed CPU tasks.'],
      whenNotToUse: ['Do not set overly strict tiny CPU limits on latency-sensitive web APIs without measuring throttling.'],
      alternatives: [
        { option: 'Cooperative (Node JS event loop)', strengths: 'Zero lock/switch cost', weaknesses: 'One sync CPU loop blocks ALL users', bestFor: 'Fast I/O multiplexing' },
        { option: 'Preemptive OS threads', strengths: 'Survives slow CPU tasks', weaknesses: 'Switch & lock overhead', bestFor: 'General multi-tasking' },
      ],
    },
    commonMistakes: [
      { mistake: 'Blocking a single-threaded event loop (Node/Redis) with heavy regex or giant JSON parse.', whyItHappens: 'No preemption exists inside user-space JS event loop turns.', howToAvoid: 'Offload heavy CPU jobs to worker threads or background queues.' },
      { mistake: 'Forgetting starvation risks in strict static priority scheduling.', whyItHappens: 'Low-priority jobs never run during steady high-priority load.', howToAvoid: 'Apply aging / periodic priority boosts.' },
    ],
    quiz: [
      { id: 'q1', question: 'What happens in Round Robin if the time quantum is set absurdly small (e.g., 1 microsecond)?', options: ['Speed triples', 'Context-switch overhead eats most CPU time, crashing real throughput', 'RAM doubles', 'Jobs vanish'], correctIndex: 1, explanation: 'Constant register save/restore and cache thrashing leave little time for actual work.' },
      { id: 'q2', question: 'How does MLFQ prevent long-running jobs from starving forever?', options: ['Deletes them', 'Periodically boosts all jobs back to top priority', 'Disables interrupts', 'Uses HDD swap'], correctIndex: 1, explanation: 'Periodic priority boosting guarantees every ready job receives fair progress.' },
    ],
    exercises: [
      {
        id: 'ex-les036-1', title: 'Compute FCFS vs SJF wait times',
        prompt: 'Jobs [8, 2, 1] all arrive at t=0. Calculate average waiting time for FCFS and non-preemptive SJF.',
        requirements: ['Show wait times for all 3 jobs under both algorithms.'],
        hints: ['SJF orders [1, 2, 8].'],
        evaluationCriteria: ['Accurate 6.0 vs 1.33 averages.'],
        solution: 'FCFS [8, 2, 1]: waits [0, 8, 10] -> avg = 6.0.\nSJF [1, 2, 8]: waits [0, 1, 3] -> avg = 1.33 (optimal avg wait when bursts are known).',
      },
    ],
    interviewConnection: {
      summary: 'Connects directly to Node/Redis event-loop stalls and Kubernetes CPU throttling.',
      qbankSubjects: ['operating-systems', 'sre'],
      commonPrompts: ['Explain Round Robin quantum trade-offs.', 'What is the convoy effect?'],
      followUps: ['Why can a strict Kubernetes CPU limit cause latency spikes even at low average CPU %?'],
    },
    furtherLearning: [{ title: 'Concurrency vs Parallelism, Race Conditions, Mutexes and Semaphores', reason: 'Keep shared data safe once threads interleave.', lessonId: 'LES-037' }],
    references: [
      { title: 'OSTEP Chapter 7-8: CPU Scheduling & MLFQ', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-mlfq.pdf', kind: 'book', note: 'Clear rules and starvation fixes in MLFQ.' },
      { title: 'Linux Kernel Docs: Scheduler Design', url: 'https://docs.kernel.org/scheduler/', kind: 'doc', note: 'Official documentation for Linux scheduling.' },
    ],
  },
  {
    id: 'LES-037', domainId: 'DOM-06', courseId: 'CRS-08', moduleId: 'MOD-08-02',
    lessonType: 'os', difficulty: 'Intermediate', estimatedMinutes: 65, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-035'], relatedLessonIds: ['LES-038', 'LES-062'],
    prevLessonId: 'LES-036', nextLessonId: 'LES-038', labId: 'os-scheduling',
    tags: ['concurrency', 'parallelism', 'race-condition', 'mutex', 'semaphore', 'cas'],
    title: 'Concurrency vs Parallelism, Race Conditions, Mutexes and Semaphores',
    summary: 'See why non-atomic `count++` loses updates, and pick mutexes, spinlocks, RW locks, semaphores, or atomic CAS correctly.',
    outcomePreview: 'You will spot read-modify-write race windows immediately and select the minimal safe synchronization primitive.',
    whyItMatters: 'Race conditions vanish under quiet dev testing and trigger silently under peak production load, causing oversold inventory, double withdrawals, and corrupted in-memory state.',
    learningObjectives: [
      'Distinguish concurrency (dealing with many interleaved tasks) from parallelism (running on multiple cores simultaneously).',
      'Trace an interleaved read-modify-write race losing an update.',
      'Compare mutexes, read-write locks, semaphores, condition variables, and atomic Compare-and-Swap (CAS).',
    ],
    prerequisiteReview: [{ concept: 'Threads Sharing Heap', recap: 'Threads interleave unpredictably on shared memory unless synchronized.', lessonId: 'LES-035' }],
    coreExplanation: {
      intuition: 'A mutex is a single bathroom key: only the holder enters the critical section, and everyone else waits until the key returns. A counting semaphore is a parking garage gate holding N passes (limiting up to N concurrent database connections).',
      definition: 'A race condition occurs when correctness depends on unpredictable thread interleaving across shared mutable state. Mutexes enforce strict mutual exclusion (ownership tied to locking thread); semaphores maintain a counter allowing up to N concurrent entries.',
      keyTerms: [
        { term: 'Critical Section', meaning: 'Code region reading/modifying shared state that must not interleave unsafely.' },
        { term: 'Mutex', meaning: 'Binary ownership lock: only the thread that locked it unlocks it.' },
        { term: 'Semaphore', meaning: 'Counter-based permit gate (e.g., max 10 concurrent DB queries); supports signaling across threads.' },
        { term: 'Compare-and-Swap (CAS)', meaning: 'Single atomic CPU instruction swapping value only if memory still equals expected old value.' },
      ],
      mechanics: [
        'count++ compiles to 3 separate steps: LOAD count -> ADD 1 -> STORE count. Two threads both reading 0 store 1, silently losing 1 update!',
        'Spinlocks burn CPU looping (good only for sub-microsecond critical sections on multicore); mutexes put waiting threads to sleep in the kernel.',
        'Condition variables always wait inside a `while (!ready)` loop (never `if`) to guard against spurious wakeups.',
      ],
      internalSteps: [
        'Thread A loads balance = 100.',
        'Preempted! Thread B loads balance = 100, subtracts 60, stores 40.',
        'Thread A resumes with stale 100, subtracts 60, stores 40 -> both $60 withdrawals succeeded out of $100!',
      ],
    },
    diagrams: [
      {
        id: 'diag-les037-race', kind: 'comparison', title: 'Choosing the right synchronization primitive',
        caption: 'Over-locking destroys throughput; under-locking destroys correctness.',
        explanation: 'Prefer message passing or immutable data first; when shared state is required, pick the narrowest safe primitive.',
        table: {
          headers: ['Primitive', 'Ownership', 'Max Holders', 'Best For'],
          rows: [
            ['Atomic / CAS', 'Lock-free', '1 instruction', 'Counters, flags, state numbers'],
            ['Mutex', 'Locking thread', '1', 'Short shared struct mutations'],
            ['RW Lock', 'Readers/Writer', 'N readers OR 1 writer', '95%+ reads, rare writes'],
            ['Semaphore', 'None (permit count)', 'K permits', 'Throttling DB/API concurrency'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Fixing a lost-update counter across 2 concurrent workers',
        scenario: 'Both threads read count=10, increment, and write back.',
        steps: [
          'Unsynchronized: T1 reads 10, T2 reads 10, T1 writes 11, T2 writes 11 (lost +1!).',
          'Protected by mutex/atomic CAS: T1 acquires lock -> reads 10 -> writes 11 -> releases. T2 acquires -> reads 11 -> writes 12.',
        ],
        conclusion: 'Every check-then-act or read-modify-write across shared state must execute atomically.',
      },
    ],
    codeExamples: [
      {
        title: 'Atomic compare-and-swap (CAS) retry loop vs lost update trace',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `// Demonstrates lost update vs atomic check-and-set simulation
let balance = 100;
function withdrawWithCAS(amount, readSnapshot) {
  if (readSnapshot < amount) return { ok: false, reason: 'Insufficient funds' };
  if (balance !== readSnapshot) return { ok: false, reason: 'CAS retry needed (stale)' };
  balance -= amount;
  return { ok: true, balance };
}

const snapA = balance; // 100
const snapB = balance; // 100 (concurrent read!)
console.log('Worker B:', withdrawWithCAS(60, snapB));
console.log('Worker A:', withdrawWithCAS(60, snapA));`,
        explanation: ['Worker B commits first, dropping balance from 100 to 40.', 'Worker A stale snapshot (100 != 40) is rejected safely instead of double-spending.'],
        expectedOutput: `Worker B: { ok: true, balance: 40 }
Worker A: { ok: false, reason: 'CAS retry needed (stale)' }`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Synchronization maps cleanly onto both OS threads and database concurrency.',
      realSystems: [
        { system: 'Connection Pool Semaphores', howUsed: 'Cap active database queries so bursts wait briefly instead of crashing Postgres.' },
        { system: 'Optimistic Locking in SQL', howUsed: '`UPDATE items SET qty=qty-1, ver=ver+1 WHERE id=$1 AND ver=$2` applies the exact CAS pattern durably.' },
      ],
    },
    tradeoffs: {
      benefits: ['Prevents silent corruption and financial double-spends deterministically.'],
      costsAndLimits: ['Locks serialize execution (hurting multicore scale) and introduce deadlock risks if multiple locks are held.'],
      whenToUse: ['Smallest critical section protecting genuinely shared mutable state.'],
      whenNotToUse: ['Never hold a mutex while making a slow HTTP or disk network call!'],
      alternatives: [
        { option: 'Immutable / Message Passing', strengths: 'Zero race bugs by design', weaknesses: 'Small allocation copy', bestFor: 'Channels, Go/Actor pipelines' },
        { option: 'Mutex / Lock', strengths: 'Direct in-place safety', weaknesses: 'Contention & deadlock risk', bestFor: 'Compact shared structs' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using `if (!ready) wait()` instead of `while (!ready) wait()` with condition variables.', whyItHappens: 'Forgetting spurious wakeups or stolen signals.', howToAvoid: 'Always re-check predicate inside a while loop.' },
      { mistake: 'Holding a mutex across an external network call.', whyItHappens: 'Blocks every other thread for 200 ms+ whenever the remote API slows.', howToAvoid: 'Copy state needed, unlock, run network call, re-lock briefly to apply result.' },
    ],
    quiz: [
      { id: 'q1', question: 'What key difference separates a mutex from a counting semaphore?', options: ['Mutex is faster on HDD', 'Mutex enforces ownership by 1 locking thread; a semaphore tracks up to N permits without ownership', 'Semaphores cannot block', 'Mutex allows 5 threads'], correctIndex: 1, explanation: 'Only the owner thread unlocks a mutex, whereas semaphores throttle pools of K permits and allow cross-thread signaling.' },
      { id: 'q2', question: 'Why is `counter++` NOT thread-safe without locking or atomics?', options: ['CPUs skip increments', 'It executes separate load, add, and store steps that can interleave across threads', 'Integers are immutable', 'Cache flushes automatically'], correctIndex: 1, explanation: 'Two threads can load the same stale value and overwrite each other.' },
    ],
    exercises: [
      {
        id: 'ex-les037-1', title: 'Spot the check-then-act race',
        prompt: 'Code runs `if (cache.has(k)) return cache.get(k);` in a multi-threaded runtime where eviction can delete k in between. Explain the bug and fix.',
        requirements: ['Explain TOCTOU window.', 'Provide atomic single-call fix.'],
        hints: ['Check-then-use creates Time-of-Check to Time-of-Use (TOCTOU).'],
        evaluationCriteria: ['Identifies TOCTOU race and atomic lookup/lock fix.'],
        solution: 'Between has(k) and get(k), another thread may evict k causing undefined/null crash. Fix: fetch atomically in one call (`const v = cache.get(k); if (v !== undefined) return v;`) or guard with mutex.',
      },
    ],
    interviewConnection: {
      summary: 'Mutex vs semaphore, race conditions, and optimistic CAS show up across OS, backend, and DB rounds.',
      qbankSubjects: ['operating-systems', 'dbms-sql'],
      commonPrompts: ['Mutex vs semaphore vs spinlock?', 'Explain TOCTOU and how to fix check-then-act races.'],
      followUps: ['How does a hardware atomic CAS prevent ABA issues? (tagged version counters)'],
    },
    furtherLearning: [{ title: 'Deadlocks, Livelocks, Starvation and Lock-Ordering Prevention', reason: 'Fix what breaks when threads acquire multiple locks.', lessonId: 'LES-038' }],
    references: [
      { title: 'OSTEP Chapter 28-31: Locks, CVs & Semaphores', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf', kind: 'book', note: 'Clear implementation details of mutexes, spinlocks, and semaphores.' },
      { title: 'POSIX Threads (pthreads) Man Page', url: 'https://man7.org/linux/man-pages/man7/pthreads.7.html', kind: 'doc', note: 'Authoritative Unix threading and synchronization reference.' },
    ],
  },
  {
    id: 'LES-038', domainId: 'DOM-06', courseId: 'CRS-08', moduleId: 'MOD-08-02',
    lessonType: 'os', difficulty: 'Intermediate', estimatedMinutes: 55, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-037'], relatedLessonIds: ['LES-062'],
    prevLessonId: 'LES-037', nextLessonId: 'LES-039', labId: 'os-scheduling',
    tags: ['deadlock', 'coffman', 'livelock', 'starvation', 'lock-ordering'],
    title: 'Deadlocks, Livelocks, Starvation and Lock-Ordering Prevention',
    summary: 'Verify all four Coffman conditions and eliminate deadlocks deterministically using global canonical lock ordering.',
    outcomePreview: 'You will spot circular wait deadlocks in bank-transfer code and prevent them cleanly with zero runtime deadlock risk.',
    whyItMatters: 'Deadlocks freeze both OS worker threads and PostgreSQL/MySQL payment transactions permanently until a watchdog aborts one transaction.',
    learningObjectives: [
      'List and test all four Coffman conditions required for deadlock.',
      'Eliminate circular wait cleanly via canonical lock ordering (e.g., sort account IDs).',
      'Distinguish deadlock (blocked forever) from livelock (busy retrying forever) and starvation.',
    ],
    prerequisiteReview: [{ concept: 'Mutexes', recap: 'Threads holding one mutex while requesting another risk circular wait.', lessonId: 'LES-037' }],
    coreExplanation: {
      intuition: 'Two cars enter opposite sides of a one-lane bridge. Neither can reverse (no preemption), each holds its lane (hold and wait), only one fits per spot (mutual exclusion), and each waits for the other to move (circular wait). Deadlock lasts forever unless one backs up or a traffic rule sets priority.',
      definition: 'Deadlock occurs if and only if all 4 Coffman conditions hold simultaneously: (1) Mutual Exclusion, (2) Hold and Wait, (3) No Preemption, (4) Circular Wait. Breaking ANY ONE prevents deadlock completely.',
      keyTerms: [
        { term: 'Circular Wait', meaning: 'Cycle T1 waits for T2 ... Tk waits for T1 inside the wait-for graph.' },
        { term: 'Livelock', meaning: 'Threads keep actively changing state/retrying yet make zero forward progress (e.g., unjittered polite collision backoff).' },
        { term: 'Canonical Lock Ordering', meaning: 'Always acquire locks in strictly ascending ID order, making cycles mathematically impossible.' },
      ],
      mechanics: [
        'Transfer(A -> B) locking A then B deadlocks with concurrent Transfer(B -> A) locking B then A.',
        'Locking `min(A, B)` then `max(A, B)` forces BOTH transfers to acquire the lower ID first -> zero cycle possible!',
        'Databases detect wait-for cycles automatically in background threads and abort one victim transaction (SQL error 40P01 in Postgres).',
      ],
      internalSteps: [
        'Sort target resource IDs strictly: first = min(a, b), second = max(a, b).',
        'Acquire lock(first), then lock(second).',
        'Perform transfer, then release lock(second), lock(first).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les038-cycle', kind: 'state', title: 'Deadlock cycle vs ordered acquisition',
        caption: 'Breaking Circular Wait destroys deadlock cleanly without complex rollback logic.',
        explanation: 'Wait-for cycles only form when threads acquire shared resources in inconsistent orders.',
        items: [
          { label: 'T1 holds A -> wants B', detail: 'Waits forever', tone: 'danger' },
          { label: 'T2 holds B -> wants A', detail: 'Waits forever (CYCLE)', tone: 'danger' },
          { label: 'Fix: min(A,B) -> max(A,B)', detail: 'Both wait on A first (NO cycle)', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Two concurrent bank transfers deadlocking vs sorted lock fix',
        scenario: 'Thread 1 transfers $50 from Acct 101 to Acct 205 while Thread 2 transfers $20 from Acct 205 to Acct 101.',
        steps: [
          'Naive: T1 locks 101, T2 locks 205. T1 waits for 205, T2 waits for 101 -> deadlocked permanently.',
          'Ordered fix: both sort [101, 205]. Whichever grabs 101 first proceeds to grab 205, finishes, and unlocks both.',
        ],
        conclusion: 'Total ordering over lock IDs breaks circular wait unconditionally.',
      },
    ],
    codeExamples: [
      {
        title: 'Canonical lock ordering helper preventing self-deadlock and cycles',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function orderedLockOrder(fromId, toId) {
  if (fromId === toId) return [fromId]; // avoid self-deadlock on non-reentrant lock!
  return fromId < toId ? [fromId, toId] : [toId, fromId];
}

console.log('101->205:', orderedLockOrder(101, 205));
console.log('205->101:', orderedLockOrder(205, 101));
console.log('101->101:', orderedLockOrder(101, 101));`,
        explanation: ['Both directions return identical acquisition order [101, 205].', 'Handling fromId === toId also avoids locking the same non-reentrant mutex twice.'],
        expectedOutput: `101->205: [ 101, 205 ]
205->101: [ 101, 205 ]
101->101: [ 101 ]`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Deadlock avoidance applies directly in SQL row locking and microservice resource locks.',
      realSystems: [
        { system: 'PostgreSQL Multi-Row Updates', howUsed: 'Detects wait-for cycles and aborts one transaction so callers retry safely with backoff.' },
        { system: 'Banking & Inventory Transfers', howUsed: '`SELECT ... FROM accounts WHERE id IN ($1, $2) ORDER BY id FOR UPDATE` locks rows in ascending order.' },
      ],
    },
    tradeoffs: {
      benefits: ['Canonical lock ordering adds near-zero overhead and eliminates cyclic deadlocks statically.'],
      costsAndLimits: ['Hard when the full set of required locks is not known upfront (fallback: timeouts + jittered retries).'],
      whenToUse: ['Whenever locking 2+ known rows, accounts, or mutexes.'],
      whenNotToUse: ['Do not retry aborted deadlocks instantly without random jitter (triggers livelock!).'],
      alternatives: [
        { option: 'Lock ordering', strengths: 'Prevents deadlocks statically', weaknesses: 'Needs upfront lock IDs', bestFor: 'Transfers, multi-mutex updates' },
        { option: 'Timeout + jitter retry', strengths: 'Works dynamically', weaknesses: 'Wastes work on aborts', bestFor: 'DB deadlock recovery' },
      ],
    },
    commonMistakes: [
      { mistake: 'Forgetting self-transfer (transfer A -> A) acquires a non-reentrant lock twice.', whyItHappens: 'Assuming fromId !== toId always.', howToAvoid: 'Guard `if (fromId === toId) return;` or deduplicate lock IDs.' },
      { mistake: 'Retrying deadlocked requests in a tight zero-delay loop.', whyItHappens: 'Turns deadlock into livelock burning 100% CPU.', howToAvoid: 'Retry with exponential backoff + random jitter and a max-attempt cap.' },
    ],
    quiz: [
      { id: 'q1', question: 'Which Coffman condition does canonical lock ordering break?', options: ['Mutual exclusion', 'Circular wait', 'No preemption', 'CPU cache'], correctIndex: 1, explanation: 'If every thread acquires locks in strictly ascending order, no cycle can ever form.' },
      { id: 'q2', question: 'How does livelock differ from deadlock?', options: ['Livelock uses zero CPU', 'Livelock threads remain actively running and reacting yet make zero progress', 'Livelock only occurs on SSDs', 'No difference'], correctIndex: 1, explanation: 'Deadlocked threads sleep forever; livelocked threads actively retry/yield in lockstep without finishing.' },
    ],
    exercises: [
      {
        id: 'ex-les038-1', title: 'Write a deadlock-free SQL transfer lock query',
        prompt: 'Write the PostgreSQL locking query securing accounts $1 and $2 safely regardless of argument order.',
        requirements: ['Enforce deterministic ascending lock order.', 'Prevent double-lock if $1 = $2.'],
        hints: ['ORDER BY id FOR UPDATE.'],
        evaluationCriteria: ['Deterministic ascending row lock order.'],
        solution: 'SELECT id, balance FROM accounts WHERE id IN ($1, $2) ORDER BY id ASC FOR UPDATE;\n-- SQL IN() deduplicates if $1 = $2 and ORDER BY prevents opposite lock order.',
      },
    ],
    interviewConnection: {
      summary: 'Classic OS and backend transaction safety question.',
      qbankSubjects: ['operating-systems', 'dbms-sql'],
      commonPrompts: ['Name the 4 Coffman conditions.', 'How do you fix deadlocks in a bank transfer API?'],
      followUps: ['How does PostgreSQL recover if two apps still create a deadlock? (aborts victim with 40P01)'],
    },
    furtherLearning: [{ title: 'Signals, Inter-Process Communication (Pipes, Shared Memory, Sockets)', reason: 'Finish CRS-08 with safe cross-process messaging.', lessonId: 'LES-039' }],
    references: [
      { title: 'OSTEP Chapter 32: Common Concurrency Bugs', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf', kind: 'book', note: 'Covers atomicity bugs, order violations, and deadlocks.' },
      { title: 'PostgreSQL Docs: Deadlocks', url: 'https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-DEADLOCKS', kind: 'doc', note: 'Official database deadlock detection and retry guidance.' },
    ],
  },
  {
    id: 'LES-039', domainId: 'DOM-06', courseId: 'CRS-08', moduleId: 'MOD-08-02',
    lessonType: 'os', difficulty: 'Intermediate', estimatedMinutes: 50, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-035'], relatedLessonIds: ['LES-079', 'LES-107'],
    prevLessonId: 'LES-038', nextLessonId: 'LES-040',
    tags: ['ipc', 'signals', 'sigterm', 'sigkill', 'pipes', 'shared-memory', 'sockets'],
    title: 'Signals, Inter-Process Communication (Pipes, Shared Memory, Sockets)',
    summary: 'Connect isolated processes safely with pipes, Unix sockets, shared memory, or queues, and drain servers gracefully on SIGTERM.',
    outcomePreview: 'You will explain why SIGTERM beats SIGKILL for zero-downtime deploys and choose the right IPC channel.',
    whyItMatters: 'Every Kubernetes pod shutdown sends SIGTERM before escalating to SIGKILL. Services that ignore SIGTERM drop live user payments mid-flight.',
    learningObjectives: [
      'Contrast catchable SIGTERM against uncatchable SIGKILL for graceful server shutdown.',
      'Compare pipes, Unix domain sockets, shared memory, and message queues on speed and complexity.',
      'Outline a safe shutdown drain sequence (stop accepting new, finish in-flight, close DB, exit 0).',
    ],
    prerequisiteReview: [{ concept: 'Process Isolation', recap: 'Isolated processes cannot read each other RAM without explicit OS IPC.', lessonId: 'LES-035' }],
    coreExplanation: {
      intuition: 'Signals are quick tap-on-the-shoulder notifications (SIGTERM = "please finish up and leave"; SIGKILL = "ejected immediately"). IPC mechanisms are different mail chutes between locked apartments: pipes for simple 1-way notes, Unix sockets for structured local conversations, shared memory for ultra-fast shared whiteboards.',
      definition: 'IPC lets separate OS processes exchange data across address-space walls. POSIX signals deliver asynchronous integer events (like SIGINT Ctrl+C, SIGTERM stop, SIGKILL immediate kernel termination).',
      keyTerms: [
        { term: 'SIGTERM (15)', meaning: 'Polite catchable shutdown signal allowing request draining and cleanup.' },
        { term: 'SIGKILL (9)', meaning: 'Immediate kernel termination; cannot be caught, blocked, or ignored.' },
        { term: 'Unix Domain Socket', meaning: 'Local bidirectional stream socket skipping TCP/IP network headers via filesystem path.' },
      ],
      mechanics: [
        'Shared memory is fastest (zero kernel copy per message) yet demands manual mutex/ring-buffer synchronization.',
        'Unix sockets reuse familiar socket APIs without TCP loopback overhead, ideal for reverse-proxy-to-app hops.',
        'Always cap graceful shutdown drain below orchestrator grace window (e.g., 25s inside Kubernetes 30s terminationGracePeriodSeconds).',
      ],
      internalSteps: [
        'Orchestrator sends SIGTERM to server PID.',
        'Readiness probe flips unhealthy so Load Balancer stops routing new traffic.',
        'Server waits for in-flight requests to finish (up to timeout), closes DB pools, exits 0.',
        'If still alive after grace period, kernel sends SIGKILL.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les039-ipc', kind: 'comparison', title: 'Local IPC mechanisms compared',
        caption: 'Balance copy speed against synchronization and framing complexity.',
        explanation: 'Default to Unix sockets or pipes unless profiling proves memcpy is the bottleneck.',
        table: {
          headers: ['IPC Channel', 'Speed', 'Direction', 'Best Use'],
          rows: [
            ['Anonymous Pipe', 'Fast (kernel buf)', '1-way parent/child', 'Shell pipelines (|)'],
            ['Unix Domain Socket', 'Very fast (no TCP)', '2-way multi-client', 'Local DB / Nginx / Docker daemon'],
            ['Shared Memory', 'Fastest (zero copy)', '2-way (needs sync)', 'High-freq media / IPC rings'],
            ['Message Queue', 'Fast', 'Structured msgs', 'Decoupled local tasks'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Zero-downtime HTTP shutdown timeline during a deploy',
        scenario: 'Pod has active requests finishing in ~2 seconds; K8s grace period is 30 seconds.',
        steps: [
          't=0s: Pod receives SIGTERM -> mark /readyz 503 and call server.close() (stop accepting new sockets).',
          't=2s: Active in-flight HTTP requests finish cleanly with 200 OK.',
          't=2.1s: Close Postgres pool and exit code 0 cleanly (never triggers SIGKILL).',
        ],
        conclusion: 'Graceful drain removes user-facing 502 errors during rolling deploys.',
      },
    ],
    codeExamples: [
      {
        title: 'Graceful SIGTERM shutdown handler state machine',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `let ready = true;
const active = 2;
function onSigterm() {
  ready = false; // stop load balancer traffic first
  console.log('SIGTERM received | ready:', ready, '| draining:', active);
  // In real server: server.close(() => db.end().then(() => process.exit(0)))
  console.log('In-flight drained -> closing DB pool -> exit(0)');
}
onSigterm();`,
        explanation: ['Flipping readiness false stops new traffic before closing sockets.', 'Always include a hard timeout timer calling process.exit(1) if a connection hangs forever.'],
        expectedOutput: `SIGTERM received | ready: false | draining: 2
In-flight drained -> closing DB pool -> exit(0)`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'IPC and signal discipline are mandatory for cloud-native backends.',
      realSystems: [
        { system: 'Docker Engine & Local Postgres', howUsed: 'Listen on Unix sockets (/var/run/docker.sock) for fast local auth-aware IPC.' },
        { system: 'Kubernetes Rolling Updates', howUsed: 'Always deliver SIGTERM before SIGKILL after terminationGracePeriodSeconds.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero dropped requests on deploy; fast local communication without TCP overhead.'],
      costsAndLimits: ['Unix sockets work only on the same machine; shared memory risks race bugs without strict locks.'],
      whenToUse: ['SIGTERM drain on every HTTP/worker service; Unix sockets for same-host proxies.'],
      whenNotToUse: ['Do not use kill -9 (SIGKILL) as your first shutdown command during normal restarts.'],
      alternatives: [
        { option: 'Unix Socket', strengths: 'Fast, secure file perms', weaknesses: 'Same host only', bestFor: 'Sidecar/proxy to app' },
        { option: 'TCP Loopback', strengths: 'Works unchanged across hosts', weaknesses: 'Slightly extra header overhead', bestFor: 'Distributed services' },
      ],
    },
    commonMistakes: [
      { mistake: 'Running shell wrapper (`sh -c "node app.js"`) as PID 1 in Docker without `exec`.', whyItHappens: 'sh may swallow SIGTERM instead of forwarding it to Node, forcing 30s freeze then SIGKILL.', howToAvoid: 'Use exec form (`CMD ["node", "app.js"]`) or tini init wrapper.' },
      { mistake: 'Expecting code to catch SIGKILL (kill -9).', whyItHappens: 'Kernel destroys the process instantly without invoking user handlers.', howToAvoid: 'Always send SIGTERM first.' },
    ],
    quiz: [
      { id: 'q1', question: 'Which signal CANNOT be caught or handled by application code?', options: ['SIGTERM', 'SIGINT', 'SIGKILL', 'SIGHUP'], correctIndex: 2, explanation: 'SIGKILL (9) terminates the process immediately inside the kernel so apps can never refuse shutdown.' },
      { id: 'q2', question: 'Why might a containerized Node app hang for 30 seconds on deploy and drop requests?', options: ['RAM expired', 'PID 1 shell swallowed SIGTERM instead of forwarding it to the Node process', 'DNS broke', 'SSD filled'], correctIndex: 1, explanation: 'Use Docker exec-form CMD so the app receives SIGTERM directly as PID 1.' },
    ],
    exercises: [
      {
        id: 'ex-les039-1', title: 'Write a 4-step graceful shutdown checklist',
        prompt: 'Order these safely on SIGTERM: close DB pool, exit 0, reject new /readyz probes, finish in-flight HTTP requests.',
        requirements: ['Justify why DB pool stays open until in-flight requests complete.'],
        hints: ['Stop new traffic -> wait -> cleanup -> exit.'],
        evaluationCriteria: ['Exact safe ordering and DB pool rationale.'],
        solution: '1) Flip /readyz unhealthy (stop new traffic).\n2) Finish in-flight HTTP requests (with hard timeout < grace window).\n3) Close DB pool (must stay open during step 2!).\n4) Exit 0 cleanly.',
      },
    ],
    interviewConnection: {
      summary: 'High-signal production engineering question in backend, DevOps, and SRE interviews.',
      qbankSubjects: ['operating-systems', 'cloud-devops'],
      commonPrompts: ['Difference between SIGTERM and SIGKILL?', 'How do you guarantee zero dropped requests during Kubernetes deploys?'],
      followUps: ['When does shared memory outperform Unix domain sockets?'],
    },
    furtherLearning: [{ title: 'Virtual Memory, Page Tables, TLB, Page Faults and Replacement', reason: 'Enter CRS-09 to explore memory, filesystems, and Linux containers.', lessonId: 'LES-040' }],
    references: [
      { title: 'Kubernetes Docs: Pod Lifecycle Termination', url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination', kind: 'doc', note: 'Exact SIGTERM -> grace -> SIGKILL sequence.' },
      { title: 'Linux man-pages: signal(7)', url: 'https://man7.org/linux/man-pages/man7/signal.7.html', kind: 'doc', note: 'Official POSIX signal numbers and catchability rules.' },
    ],
  },
];
