import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const LLD_DESIGN_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-099',
    domainId: 'DOM-14',
    courseId: 'CRS-24',
    moduleId: 'MOD-24-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-045', 'LES-046', 'LES-050'],
    relatedLessonIds: ['LES-100', 'LES-101', 'LES-131'],
    prevLessonId: 'LES-098',
    nextLessonId: 'LES-100',
    tags: ['uml', 'class-diagram', 'sequence-diagram', 'state-machine', 'interfaces', 'lld', 'debugging'],
    title: 'UML Class Diagrams, Sequence Diagrams, Interfaces and State Machines',
    summary: 'Model domain entities, object relationships, call sequences, and state transitions clearly before writing code, using Banking, Library, E-Commerce Cart, and Notification examples.',
    outcomePreview: 'You will translate vague feature specs into compact UML-style class maps, sequence flows, and testable interface contracts.',
    whyItMatters: 'Drawing 3 boxes and 4 arrows catches missing ownership, circular dependencies, and impossible state transitions in 5 minutes instead of 3 days of painful refactoring.',
    learningObjectives: [
      'Model association, aggregation, composition, inheritance, and interface realization unambiguously.',
      'Trace cross-object timing and failure rollback using sequence diagrams.',
      'Apply systematic debugging checks (reproduce -> isolate -> inspect stack/heap/logs -> root cause) to broken object interactions.',
    ],
    prerequisiteReview: [
      { concept: 'OOP Relationships & Composition', recap: 'Prefer HAS-A delegation over brittle IS-A trees.', lessonId: 'LES-045' },
      { concept: 'Finite State Machines', recap: 'Explicit state tables eliminate illegal boolean combinations.', lessonId: 'LES-050' },
    ],
    coreExplanation: {
      intuition: 'UML is not bureaucracy for printing giant wall posters. It is a pencil sketch on a whiteboard confirming who owns what, who calls whom, and what happens when a step fails.',
      definition: 'Low-Level Design (LLD) maps requirements into concrete classes, interfaces, relationships, data structures, and concurrency guards. Class diagrams show static structure; sequence diagrams show message order over time; state machines show allowed lifecycle transitions.',
      keyTerms: [
        { term: 'Multiplicity (1, 0..1, 1..*)', meaning: 'Exact cardinality constraints (for example, one LibraryMember has 0..5 active Loans).' },
        { term: 'Ownership (Composition vs Aggregation)', meaning: 'Composition destroys children with the parent (Order -> OrderLines); Aggregation only references externally owned objects (Loan -> BookCopy).' },
        { term: 'Debug Isolation Loop', meaning: 'Reproduce deterministically -> capture minimal failing test -> inspect logs/stack trace/CPU/heap profile -> fix root cause -> add regression test.' },
      ],
      mechanics: [
        'Start every LLD session by circling nouns (candidate entities/value objects) and verbs (candidate methods/events).',
        'Sketch only classes that hold invariants or swap behavior; skip trivial 1-field wrapper boxes.',
        'For debugging object bugs (deadlocks, memory leaks, unexpected state): never guess randomly. Capture a reproducible input, inspect stack traces and heap snapshots/retainers, binary-search commits with git bisect, and verify one hypothesis at a time.',
      ],
      internalSteps: [
        'List core requirements and key invariants (limits, uniqueness, concurrency).',
        'Sketch entities, value objects, and small injected interfaces.',
        'Trace the primary happy path AND one failure path as a sequence diagram.',
        'Write down exact state transitions before generating implementation code.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les099-lib',
        kind: 'architecture',
        title: 'Library Management System static relationships',
        caption: 'Separating abstract Book catalog metadata from physical BookCopy items simplifies inventory and loans.',
        explanation: 'A member borrows a specific BookCopy, not the abstract ISBN title.',
        items: [
          { label: 'Book (ISBN)', detail: 'Title, author metadata (1)', tone: 'default' },
          { label: 'BookCopy', detail: 'copyId, status: AVAILABLE|LOANED (1..*)', tone: 'accent' },
          { label: 'Member', detail: 'memberId, activeLimit=5', tone: 'ok' },
          { label: 'Loan', detail: 'loanId, copyId, memberId, dueAt', tone: 'warn' },
        ],
      },
      {
        id: 'diag-les099-seq',
        kind: 'sequence',
        title: 'Borrowing a book copy with rollback safety',
        caption: 'Verify member limit and copy availability before creating the loan record.',
        explanation: 'Sequence diagrams make error branches and ordering bugs obvious immediately.',
        messages: [
          { from: 'Member', to: 'LibraryService', label: 'borrow(memberId, copyId)' },
          { from: 'LibraryService', to: 'Member', label: 'canBorrow()? (< 5 active)' },
          { from: 'LibraryService', to: 'BookCopy', label: 'markLoaned() [fail if not AVAILABLE]' },
          { from: 'LibraryService', to: 'LoanRepo', label: 'save(new Loan(...))' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Separating Book title from BookCopy physical item',
        scenario: 'A beginner puts isAvailable boolean directly on the Book class. Immediately the library buys 3 copies of the same textbook and the model breaks.',
        steps: [
          'Split Book (immutable catalog metadata keyed by ISBN) from BookCopy (physical barcode item with lifecycle status).',
          'Tie Loan to copyId rather than ISBN so each copy tracks due dates and damage independently.',
          'Tie Reservation queue to ISBN so any returned copy satisfies the earliest waiting member.',
        ],
        conclusion: 'Getting entity granularity right in the diagram prevents painful database migrations later.',
      },
    ],
    codeExamples: [
      {
        title: 'Library borrowing domain check enforcing copy & member invariants',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class Library {
  #copies = new Map();
  #loans = new Map();
  #maxPerMember = 2;

  addCopy(copyId, isbn) {
    this.#copies.set(copyId, { copyId, isbn, status: 'AVAILABLE' });
  }

  borrow(memberId, copyId) {
    const copy = this.#copies.get(copyId);
    if (!copy) return { ok: false, error: 'copy_not_found' };
    if (copy.status !== 'AVAILABLE') return { ok: false, error: 'already_loaned' };

    const active = [...this.#loans.values()].filter((l) => l.memberId === memberId && !l.returned);
    if (active.length >= this.#maxPerMember) return { ok: false, error: 'limit_reached' };

    copy.status = 'LOANED';
    const loan = { id: \`L-\${this.#loans.size + 1}\`, memberId, copyId, returned: false };
    this.#loans.set(loan.id, loan);
    return { ok: true, loanId: loan.id };
  }

  returnLoan(loanId) {
    const loan = this.#loans.get(loanId);
    if (!loan || loan.returned) return { ok: false, error: 'invalid_loan' };
    loan.returned = true;
    this.#copies.get(loan.copyId).status = 'AVAILABLE';
    return { ok: true };
  }
}

const lib = new Library();
lib.addCopy('C1', '978-013');
lib.addCopy('C2', '978-013');
lib.addCopy('C3', '978-020');

console.log('1:', JSON.stringify(lib.borrow('m1', 'C1')));
console.log('dup:', JSON.stringify(lib.borrow('m2', 'C1')));
console.log('2:', JSON.stringify(lib.borrow('m1', 'C2')));
console.log('over:', JSON.stringify(lib.borrow('m1', 'C3')));
lib.returnLoan('L-1');
console.log('after return:', JSON.stringify(lib.borrow('m1', 'C3')));`,
        explanation: [
          'Two copies share ISBN 978-013 yet track independent AVAILABLE/LOANED states.',
          'All invariant checks happen before mutating copy status or inserting a loan.',
          'Returning a loan atomically flips both loan.returned and copy.status.',
        ],
        expectedOutput: `1: {"ok":true,"loanId":"L-1"}
dup: {"ok":false,"error":"already_loaned"}
2: {"ok":true,"loanId":"L-2"}
over: {"ok":false,"error":"limit_reached"}
after return: {"ok":true,"loanId":"L-3"}`,
        executionVerified: true,
        complexity: { time: 'O(L) active loan scan (O(1) with per-member counter)', space: 'O(C + L)' },
      },
    ],
    practicalApplication: {
      summary: 'Compact UML sketches speed up team design reviews and LLD interviews dramatically.',
      realSystems: [
        { system: 'Inventory & Warehouse Management', howUsed: 'Separates SKU catalog definition from serialized physical units and reservation locks.' },
        { system: 'Sequence Diagrams in RFCs', howUsed: 'Highlights network hops, retries, and partial failure windows before writing distributed code.' },
      ],
    },
    tradeoffs: {
      benefits: ['Surfaces missing edge cases cheaply before implementation.', 'Creates shared mental model across backend, QA, and product.'],
      costsAndLimits: ['Stale hand-drawn UML diagrams mislead readers if never updated or replaced with lightweight text-based Mermaid in repo docs.'],
      whenToUse: ['Any multi-entity feature, new service boundary, or stateful workflow.'],
      whenNotToUse: ['Do not draw 20-class diagrams for a trivial CRUD table with zero invariants.'],
      alternatives: [
        { option: 'Mermaid text diagrams in Markdown', strengths: 'Version-controlled inside Git PRs', weaknesses: 'Auto-layout less customizable', bestFor: 'Living engineering documentation' },
      ],
    },
    commonMistakes: [
      { mistake: 'Drawing every private helper method in an overview diagram.', whyItHappens: 'Treating diagrams as code dumps.', howToAvoid: 'Show contracts, ownership, and key transitions only.' },
      { mistake: 'Conflating Book (catalog) with BookCopy (physical asset) or Order with Cart.', whyItHappens: 'Skipping multiplicity checks.', howToAvoid: 'Ask "can there be 3 of these simultaneously with different statuses?"' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'In a Library model, why should Loan reference copyId instead of ISBN?',
        options: ['ISBN strings are slow to hash', 'Multiple physical copies share one ISBN and have independent availability and due dates', 'SQL forbids string keys', 'UML forbids ISBN'],
        correctIndex: 1,
        explanation: 'Separating catalog metadata from physical inventory tracks each borrowable unit accurately.',
      },
      {
        id: 'q2',
        question: 'Which diagram best reveals ordering bugs and missing rollback steps across 4 services?',
        options: ['Pie chart', 'Sequence diagram', 'Heap dump', 'Flame graph'],
        correctIndex: 1,
        explanation: 'Sequence diagrams display message order, lifetimes, and synchronous/async calls explicitly.',
      },
    ],
    exercises: [
      {
        id: 'ex-les099-1',
        title: 'Sketch an E-Commerce Cart -> Order sequence',
        prompt: 'Write the 4 class responsibilities (Cart, Inventory, Payment, Order) and sequence of calls guaranteeing an item is not oversold if payment fails.',
        requirements: ['Include failure rollback step.', 'Use integer cents or reservation expiry.'],
        hints: ['Reserve stock with TTL -> charge -> confirm or release reservation.'],
        evaluationCriteria: ['No oversell window.', 'Clear release/compensation step on payment decline.'],
        solution: '1) Cart snapshots line items -> 2) Inventory reserves qty with 10m TTL -> 3) Payment charges idempotently -> 4a) On success, Order transitions to PAID and reservation commits; 4b) On failure, reservation releases immediately.',
      },
    ],
    interviewConnection: {
      summary: 'Sets the structure for the first 10 minutes of every LLD interview.',
      qbankSubjects: ['low-level-design', 'oop'],
      commonPrompts: [
        'Model a Library Management System or E-Commerce Cart and handle concurrent reservations.',
        'How do you debug an intermittent production memory leak or race condition?',
      ],
      followUps: ['What is the difference between a sequence diagram and a state machine diagram?', 'How do you track a CPU hotspot safely in production?'],
    },
    furtherLearning: [
      { title: 'LLD Walkthrough: Parking Lot, Elevator Scheduler and LRU/TTL Cache', reason: 'Apply UML and clean design to three classic systems.', lessonId: 'LES-100' },
    ],
    references: [
      { title: 'Mermaid Documentation: Class & Sequence Diagrams', url: 'https://mermaid.js.org/syntax/classDiagram.html', kind: 'doc', note: 'Lightweight version-controlled UML diagram syntax.' },
      { title: 'Node.js Documentation: Debugging and Profiling', url: 'https://nodejs.org/en/learn/getting-started/debugging', kind: 'doc', note: 'Practical guide to inspector breakpoints, CPU profiles, and heap snapshots.' },
    ],
  },
  {
    id: 'LES-100',
    domainId: 'DOM-14',
    courseId: 'CRS-24',
    moduleId: 'MOD-24-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-027', 'LES-046', 'LES-099'],
    relatedLessonIds: ['LES-101', 'LES-080'],
    prevLessonId: 'LES-099',
    nextLessonId: 'LES-101',
    tags: ['lld', 'parking-lot', 'elevator', 'lru-cache', 'ttl', 'strategy', 'data-structures'],
    title: 'LLD Walkthrough: Parking Lot, Elevator Scheduler and LRU/TTL Cache',
    summary: 'Design three classic object-oriented systems cleanly: extensible Parking Lot fee/spot allocation, starvation-free Elevator scheduling, and O(1) LRU + TTL Cache.',
    outcomePreview: 'You will implement an O(1) LRU+TTL Cache using JS Map insertion order and explain clean class boundaries for Parking Lot and Elevator.',
    whyItMatters: 'LLD problems test whether you can turn ambiguous real-world rules into small, cohesive classes with predictable time complexity and clean concurrency edges.',
    learningObjectives: [
      'Design a Parking Lot separating Floor, Spot, Ticket, SpotAllocator Strategy, and PricingStrategy.',
      'Explain SCAN/LOOK elevator scheduling to prevent starvation compared to naive nearest-car greedy dispatch.',
      'Implement an O(1) LRU Cache with injectable clock and TTL expiry for deterministic unit tests.',
    ],
    prerequisiteReview: [
      { concept: 'Hash Tables', recap: 'O(1) key lookup backs caches and active ticket registries.', lessonId: 'LES-027' },
    ],
    coreExplanation: {
      intuition: 'Good LLD avoids cramming everything into one giant Manager class. Each decision that changes independently (which spot fits, how fees compute, which elevator answers) becomes its own tiny swappable policy.',
      definition: 'Parking Lot pairs size-matching Spot allocation with injectable fee calculation. Elevator Scheduler dispatches cars using directional sweep (LOOK/SCAN) plus load balancing. LRU+TTL Cache pairs hash-map lookup with doubly-linked recency order and an injectable clock for expiry.',
      keyTerms: [
        { term: 'LOOK / SCAN Scheduling', meaning: 'Serve all requests in the current travel direction before reversing, preventing far floors from starving.' },
        { term: 'Injectable Clock', meaning: 'Passing now = () => Date.now() makes TTL expiry tests instant and deterministic with zero sleep().' },
        { term: 'Lazy vs Active TTL Expiry', meaning: 'Lazy deletes expired keys on read; active background sweeps free RAM held by cold unread keys.' },
      ],
      mechanics: [
        'Parking Lot concurrency: two entrance gates can race for the last compact spot. Wrap findAndOccupy() in a per-floor lock or atomic DB conditional update (UPDATE spots SET occupied = true WHERE id = ? AND occupied = false).',
        'JS Map preserves insertion order in O(1), acting as a built-in hash table + linked list for LRU. Deleting and re-inserting moves a key to most-recently-used; map.keys().next().value returns the oldest key to evict.',
      ],
      internalSteps: [
        'Clarify scale, concurrency, and extension points first.',
        'Choose the core O(1) or O(log n) data structure before wrapping classes.',
        'Inject volatile collaborators (clock, pricing policy, display observer).',
        'Verify boundary cases: full lot, expired entry, simultaneous access.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les100-lru',
        kind: 'memory',
        title: 'LRU + TTL Cache eviction ordering',
        caption: 'Map iteration order keeps least-recently-used at the head and newest at the tail.',
        explanation: 'Every get() refreshes position to tail and checks expiresAt <= clock().',
        items: [
          { label: 'HEAD (Evict First)', detail: 'k1 (exp 120s)', tone: 'danger' },
          { label: 'MIDDLE', detail: 'k3 (exp 300s)', tone: 'default' },
          { label: 'TAIL (Most Recent)', detail: 'k2 (exp 180s)', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Tracing LRU+TTL eviction with injectable clock',
        scenario: 'Capacity 2, TTL 100ms. Set a=1 (t=0), set b=2 (t=10), get a (t=20), set c=3 (t=30), then advance clock to t=120.',
        steps: [
          'get("a") at t=20 promotes "a" behind "b", so "b" is now oldest.',
          'set("c", 3) at t=30 evicts "b" because capacity is 2.',
          'At t=120, "a" expired (100 <= 120) so get("a") deletes lazily and returns null; "c" expires at 130 so remains valid.',
        ],
        conclusion: 'Injectable clock proves TTL behavior accurately in under 1 millisecond.',
      },
    ],
    codeExamples: [
      {
        title: 'O(1) LRU + TTL Cache with injectable clock (zero sleep needed in tests)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class LruTtlCache {
  #map = new Map();
  constructor(capacity, ttlMs, now = () => Date.now()) {
    if (capacity < 1) throw new Error('capacity must be >= 1');
    this.capacity = capacity;
    this.ttlMs = ttlMs;
    this.now = now;
  }

  get(key) {
    const entry = this.#map.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= this.now()) {
      this.#map.delete(key);
      return null;
    }
    this.#map.delete(key);
    this.#map.set(key, entry); // promote to MRU tail
    return entry.value;
  }

  set(key, value) {
    if (this.#map.has(key)) this.#map.delete(key);
    else if (this.#map.size >= this.capacity) {
      const oldestKey = this.#map.keys().next().value;
      this.#map.delete(oldestKey);
    }
    this.#map.set(key, { value, expiresAt: this.now() + this.ttlMs });
  }

  keys() { return [...this.#map.keys()]; }
}

let fakeTime = 0;
const cache = new LruTtlCache(2, 100, () => fakeTime);
cache.set('a', 1);
fakeTime = 10; cache.set('b', 2);
fakeTime = 20; console.log('get a:', cache.get('a')); // promotes a
fakeTime = 30; cache.set('c', 3); // evicts b
console.log('keys after c:', cache.keys().join(','));
fakeTime = 120; console.log('a expired:', cache.get('a'), '| c alive:', cache.get('c'));`,
        explanation: [
          'Delete-then-set on JS Map moves any accessed key to MRU tail in O(1) amortized time.',
          'Injecting now() turns slow flaky sleep(100) tests into instant deterministic unit tests.',
        ],
        expectedOutput: `get a: 1
keys after c: a,c
a expired: null | c alive: 3`,
        executionVerified: true,
        complexity: { time: 'O(1) get and set', space: 'O(capacity)' },
        commonWrongCode: {
          code: `// Wrong: sorting all entries on eviction = O(n log n) per set()!
const oldest = [...entries].sort((a, b) => a.lastUsed - b.lastUsed)[0];`,
          whyItFails: 'Turns a hot-path O(1) cache write into an expensive sort under high QPS.',
        },
      },
    ],
    practicalApplication: {
      summary: 'These exact structures power edge caches, building access software, and multi-tenant throttlers.',
      realSystems: [
        { system: 'Redis & Memcached', howUsed: 'Pair hash tables with sampled LRU/LFU eviction and lazy+active TTL cleanup.' },
        { system: 'Disk/OS Page Replacement', howUsed: 'Approximates LRU with clock/second-chance lists to avoid global lock contention.' },
      ],
    },
    tradeoffs: {
      benefits: ['O(1) predictability.', 'Injectable policies make adding EV spots or dynamic surge pricing clean.'],
      costsAndLimits: ['Pure lazy TTL leaves expired cold keys in RAM until eviction pressure hits.'],
      whenToUse: ['Bounded in-process caches with strict memory caps.'],
      whenNotToUse: ['Unbounded caching of large blobs across multi-node clusters without shared invalidation.'],
      alternatives: [
        { option: 'LFU / TinyLFU', strengths: 'Resists one-time scan pollution', weaknesses: 'Slightly higher bookkeeping', bestFor: 'Large CDN/DB read caches' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using setTimeout() per cache entry to expire keys.', whyItHappens: 'Trying to be eager.', howToAvoid: 'Stores millions of timer handles and leaks memory; use lazy read checks + bounded periodic sweeps.' },
      { mistake: 'Ignoring gate-level concurrency in Parking Lot.', whyItHappens: 'Designing single-threaded happy paths only.', howToAvoid: 'Reserve spot atomically via lock or conditional SQL UPDATE.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does injecting a clock function into LruTtlCache improve testability?',
        options: ['It speeds up production RAM', 'It lets tests verify exact TTL boundaries instantaneously with zero sleep() flakiness', 'It removes Map overhead', 'It prevents eviction'],
        correctIndex: 1,
        explanation: 'Deterministic fake clocks eliminate timing races and slow test suites.',
      },
      {
        id: 'q2',
        question: 'Which elevator scheduling strategy avoids starving distant top-floor callers?',
        options: ['Always jump to the newest button', 'LOOK / SCAN directional sweep', 'Random floor choice', 'Serve floor 1 only'],
        correctIndex: 1,
        explanation: 'Sweeping requests in the active travel direction before reversing bounds maximum wait time.',
      },
    ],
    exercises: [
      {
        id: 'ex-les100-1',
        title: 'Evict expired keys before live keys in set()',
        prompt: 'Explain and sketch how LruTtlCache.set() can check if the oldest entry is expired or sweep expired entries before evicting a fresh live item.',
        requirements: ['Keep typical path fast.', 'Avoid O(n) scan on every single write under high QPS.'],
        hints: ['Bound the cleanup sample (e.g., inspect up to 4 oldest keys) just like Redis active expiration.'],
        evaluationCriteria: ['Maintains O(1) bounded work.', 'Avoids needlessly dropping live keys when expired ones sit at head.'],
        solution: 'In set(), check entry at map.keys().next().value; if expired, delete it and reuse the slot. If checking a small bounded sample of K=4 keys, drop expired ones first before evicting the live LRU head.',
      },
    ],
    interviewConnection: {
      summary: 'Three of the most frequently practiced Low-Level Design interview problems.',
      qbankSubjects: ['low-level-design', 'dsa'],
      commonPrompts: [
        'Design an extensible Parking Lot supporting bikes, cars, EV chargers, and hourly/daily pricing.',
        'Implement a thread-safe LRU Cache with TTL expiry in O(1) time.',
      ],
      followUps: ['How would you switch LRU to LFU without changing callers?', 'How do multiple elevator cars avoid rushing to the same hall call?'],
    },
    furtherLearning: [
      { title: 'LLD Walkthrough: Rate Limiter, Logger, Splitwise and Booking Engine', reason: 'Apply concurrency and double-entry balance logic next.', lessonId: 'LES-101' },
    ],
    references: [
      { title: 'Redis Documentation: Key Eviction Policies', url: 'https://redis.io/docs/latest/develop/reference/eviction/', kind: 'doc', note: 'How Redis combines lazy checks and sampled active TTL sweeps.' },
      { title: 'MDN: JavaScript Map', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map', kind: 'doc', note: 'Guaranteed insertion-order iteration semantics powering O(1) LRU.' },
    ],
  },
  {
    id: 'LES-101',
    domainId: 'DOM-14',
    courseId: 'CRS-24',
    moduleId: 'MOD-24-01',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-037', 'LES-100'],
    relatedLessonIds: ['LES-086', 'LES-146', 'LES-151'],
    prevLessonId: 'LES-100',
    nextLessonId: 'LES-102',
    tags: ['lld', 'rate-limiter', 'logger', 'splitwise', 'booking-engine', 'token-bucket', 'concurrency'],
    title: 'LLD Walkthrough: Rate Limiter, Logger, Splitwise and Booking Engine',
    summary: 'Design four production-grade LLD components: injectable-clock Token Bucket Rate Limiter, async-safe Logger with sinks, Splitwise net-balance settler, and race-safe Ticket Booking Engine.',
    outcomePreview: 'You will build a working Token Bucket + Splitwise minimum-cash-flow settler and design double-booking prevention with holds.',
    whyItMatters: 'Each of these four problems exposes a real engineering failure mode: burst throttling, logging backpressure blocking hot paths, rounding-safe ledger balances, and concurrent seat double-booking.',
    learningObjectives: [
      'Implement a Token Bucket rate limiter with continuous refill and injectable clock.',
      'Separate Logger filtering, formatting, and pluggable output sinks (Strategy/Observer) while bounding async buffers.',
      'Compute net balances in Splitwise preserving zero-sum invariant in integer cents.',
      'Prevent double booking using temporary seat holds with expiry and atomic conditional updates.',
    ],
    prerequisiteReview: [
      { concept: 'Race Conditions & Mutexes', recap: 'Read-then-write updates require atomicity when concurrent requests touch the same key.', lessonId: 'LES-037' },
    ],
    coreExplanation: {
      intuition: 'Every good LLD problem guards one core invariant: Rate Limiter guards tokens >= 0. Logger guards caller latency from slow disk writes. Splitwise guards sum(balances) === 0. Booking Engine guards at most one active hold/booking per seat.',
      definition: 'Token Bucket grants smooth average rate plus controlled burst capacity. Pluggable Logger separates level filter, formatter, and sink writers. Splitwise reduces pairwise debts into net per-user balances settled greedily between max debtor and max creditor. Booking Engine manages AVAILABLE -> HELD (TTL) -> CONFIRMED transitions atomically.',
      keyTerms: [
        { term: 'Zero-Sum Ledger Invariant', meaning: 'Every expense adds to the payer and subtracts equal integer shares from participants so sum(allBalances) === 0.' },
        { term: 'Seat Hold TTL', meaning: 'Temporary reservation lock giving users time to complete payment without holding seats forever if they close the tab.' },
        { term: 'Bounded Log Sink', meaning: 'Drop or sample low-severity debug logs when disk/network sinks fall behind rather than crashing the API with OOM.' },
      ],
      mechanics: [
        'In Splitwise, beware integer division remainders ($10.00 / 3 = 333, 333, 334 cents). Always assign remainder cents deterministically so the ledger remains strictly zero-sum.',
        'In a Ticket Booking Engine, NEVER do SELECT status -> if available -> UPDATE in two separate non-atomic calls without locking. Use a conditional UPDATE (WHERE status = AVAILABLE OR hold_expires_at < NOW()) or unique constraint.',
      ],
      internalSteps: [
        'Name the single invariant that must never break under load.',
        'Model units in integers (cents, milliseconds, tokens).',
        'Decouple sink/store adapters behind narrow interfaces.',
        'Test concurrent or boundary edge cases explicitly.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les101-booking',
        kind: 'state',
        title: 'Race-safe Ticket Seat Hold Lifecycle',
        caption: 'Atomic conditional transitions guarantee one winner per seat.',
        explanation: 'Expired holds automatically become claimable again without stuck seats.',
        items: [
          { label: 'AVAILABLE', detail: 'atomic hold(user, 10m)', tone: 'ok' },
          { label: 'HELD (user, exp)', detail: 'pay() -> CONFIRMED | expire -> AVAILABLE', tone: 'warn' },
          { label: 'CONFIRMED', detail: 'Terminal issued ticket', tone: 'accent' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Handling $10.00 split among 3 friends without losing 1 cent',
        scenario: 'Alice pays 1000 cents split among Alice, Bob, and Carol.',
        steps: [
          'Base share = Math.floor(1000 / 3) = 333 cents; remainder = 1000 % 3 = 1 cent.',
          'Assign shares: Alice 334, Bob 333, Carol 333 -> sum = 1000 exact.',
          'Net balances: Alice +666, Bob -333, Carol -333 -> sum = 0 exact.',
        ],
        conclusion: 'Deterministic remainder distribution prevents phantom cents from corrupting reconciliation.',
      },
    ],
    codeExamples: [
      {
        title: 'Token Bucket Rate Limiter + Zero-Sum Splitwise Debt Settler',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class TokenBucket {
  constructor(capacity, refillPerSec, now = () => Date.now()) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
    this.now = now;
    this.buckets = new Map();
  }
  allow(key, cost = 1) {
    const t = this.now();
    const cur = this.buckets.get(key) ?? { tokens: this.capacity, lastMs: t };
    const elapsedSec = Math.max(0, (t - cur.lastMs) / 1000);
    const refilled = Math.min(this.capacity, cur.tokens + elapsedSec * this.refillPerSec);
    if (refilled < cost) {
      this.buckets.set(key, { tokens: refilled, lastMs: t });
      return false;
    }
    this.buckets.set(key, { tokens: refilled - cost, lastMs: t });
    return true;
  }
}

function settleSplitwise(expenses) {
  const bal = new Map();
  const add = (u, delta) => bal.set(u, (bal.get(u) ?? 0) + delta);
  for (const { payer, amountCents, participants } of expenses) {
    const base = Math.floor(amountCents / participants.length);
    const rem = amountCents % participants.length;
    add(payer, amountCents);
    participants.forEach((p, idx) => add(p, -(base + (idx < rem ? 1 : 0))));
  }
  const creditors = [];
  const debtors = [];
  for (const [u, v] of bal.entries()) {
    if (v > 0) creditors.push({ u, amt: v });
    else if (v < 0) debtors.push({ u, amt: -v });
  }
  const transfers = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amt, creditors[j].amt);
    transfers.push(\`\${debtors[i].u}->\${creditors[j].u}:\${pay}\`);
    debtors[i].amt -= pay;
    creditors[j].amt -= pay;
    if (debtors[i].amt === 0) i++;
    if (creditors[j].amt === 0) j++;
  }
  const zeroSum = [...bal.values()].reduce((s, v) => s + v, 0);
  return { zeroSum, transfers };
}

let t = 0;
const rl = new TokenBucket(2, 1, () => t);
const rlResults = [rl.allow('u1'), rl.allow('u1'), rl.allow('u1')];
t = 1000;
rlResults.push(rl.allow('u1'));

const settled = settleSplitwise([
  { payer: 'Alice', amountCents: 1000, participants: ['Alice', 'Bob', 'Carol'] },
]);

console.log('rateLimit:', rlResults.join(','));
console.log('splitwise:', JSON.stringify(settled));`,
        explanation: [
          'TokenBucket refills proportionally to elapsed seconds, capped at burst capacity, with injectable clock.',
          'settleSplitwise distributes remainder cents deterministically so zeroSum is strictly 0.',
        ],
        expectedOutput: `rateLimit: true,true,false,true
splitwise: {"zeroSum":0,"transfers":["Bob->Alice:333","Carol->Alice:333"]}`,
        executionVerified: true,
        complexity: { time: 'O(1) rate check; O(E * P + U) settle', space: 'O(U) users / keys' },
      },
    ],
    practicalApplication: {
      summary: 'Combines concurrency, math invariants, and clean interfaces in daily backend infrastructure.',
      realSystems: [
        { system: 'API Gateways (Kong / Envoy)', howUsed: 'Distributed Token Bucket limits backed by Redis Lua scripts prevent cross-node race errors.' },
        { system: 'Ticketing Platforms', howUsed: 'Virtual queues + short TTL seat holds absorb flash-sale contention without overselling.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero-sum integer accounting eliminates penny drift.', 'Pluggable Logger sinks avoid stalling request threads.'],
      costsAndLimits: ['Greedy settlement is fast and clean, though exact global minimum transfer count on arbitrary graphs is NP-hard.'],
      whenToUse: ['Always validate atomic conditional transitions and exact integer money math.'],
      whenNotToUse: ['Never use in-memory TokenBucket alone across 10 horizontally scaled API pods unless sticky or backed by Redis.'],
      alternatives: [
        { option: 'Sliding Window Log', strengths: 'Exact per-window count', weaknesses: 'Higher memory storing timestamps', bestFor: 'Low-rate strict security endpoints (login/OTP)' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using floating point dollars (10 / 3 = 3.3333333) in Splitwise.', whyItHappens: 'Skipping integer cents.', howToAvoid: 'Store cents + deterministic remainder distribution.' },
      { mistake: 'Check-then-act seat booking without atomic lock/conditional UPDATE.', whyItHappens: 'Testing sequentially with 1 user only.', howToAvoid: 'Use atomic DB predicate or distributed lock with fencing token.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why must Splitwise distribute remainder cents explicitly when splitting $10.00 three ways?',
        options: ['JSON forbids decimals', 'To preserve the strict zero-sum invariant so total owed equals total paid', 'To speed up sorting', 'To avoid hash collisions'],
        correctIndex: 1,
        explanation: 'Dropping fractional cents silently breaks ledger reconciliation.',
      },
      {
        id: 'q2',
        question: 'What happens if a Logger writes synchronously to a slow disk on every HTTP request?',
        options: ['Throughput doubles', 'Tail latency spikes and request threads block behind disk stalls', 'Logs compress automatically', 'GC stops running'],
        correctIndex: 1,
        explanation: 'Production loggers buffer writes asynchronously with bounded drop policies for low-severity logs.',
      },
    ],
    exercises: [
      {
        id: 'ex-les101-1',
        title: 'Add Logger level filter and pluggable sinks',
        prompt: 'Design a minimal createLogger({ level, sinks }) supporting DEBUG/INFO/WARN/ERROR where each sink receives structured JSON entries and errors in one sink do not crash other sinks.',
        requirements: ['Order levels numerically.', 'Isolate sink failures with try/catch.'],
        hints: ['const RANK = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };'],
        evaluationCriteria: ['Low-priority logs dropped early.', 'Faulty sink does not break healthy sinks or caller.'],
        solution: 'Filter by RANK[msgLevel] >= RANK[level] before formatting JSON; loop sinks inside try/catch so one failed sink never aborts the request or remaining sinks.',
      },
    ],
    interviewConnection: {
      summary: 'Covers four core LLD & backend interview prompts in one reusable framework.',
      qbankSubjects: ['low-level-design', 'high-level-design', 'sre'],
      commonPrompts: [
        'Design a Ticket Booking Engine ensuring zero double-bookings during flash sales.',
        'Design a configurable async Logger with level filtering and multiple sinks.',
      ],
      followUps: ['How does Redis execute Token Bucket atomically?', 'Why is exact minimum cash flow NP-complete?'],
    },
    furtherLearning: [
      { title: 'Monoliths, Modular Monoliths, Microservices, SOA and Hexagonal Architecture', reason: 'Zoom out from classes to complete application boundaries.', lessonId: 'LES-131' },
    ],
    references: [
      { title: 'PostgreSQL Documentation: Explicit Locking & Conditional Updates', url: 'https://www.postgresql.org/docs/current/explicit-locking.html', kind: 'doc', note: 'Atomic patterns preventing concurrent double-booking.' },
      { title: 'IETF Token Bucket / RateLimit Concepts (RFC draft context & Envoy docs)', url: 'https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/other_features/local_rate_limiting', kind: 'doc', note: 'Real-world proxy token bucket mechanics.' },
    ],
  },
];
