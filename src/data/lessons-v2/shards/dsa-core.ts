import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const DSA_CORE_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-025',
    domainId: 'DOM-05',
    courseId: 'CRS-06',
    moduleId: 'MOD-06-01',
    lessonType: 'algorithm',
    difficulty: 'Beginner',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-021'],
    relatedLessonIds: ['LES-026', 'LES-027', 'LES-028'],
    prevLessonId: 'LES-022',
    nextLessonId: 'LES-026',
    tags: ['algorithm', 'big-o', 'big-omega', 'big-theta', 'complexity', 'amortized'],
    title: 'Big O, Big Omega, Big Theta and Amortized Complexity',
    summary:
      'Define what an algorithm is, measure how runtime and memory scale using asymptotic bounds (O, Omega, Theta), and explain why dynamic array append is O(1) amortized.',
    outcomePreview:
      'You will classify loop/recursion scaling accurately without guessing and spot when O(n) beats O(n^2) at real traffic.',
    whyItMatters:
      'Benchmarking an algorithm on 10 test items hides disaster. An O(n^2) check finishes in 0.1 ms for 10 items yet locks up a server for seconds on 100,000 items. Asymptotic analysis predicts growth before shipping.',
    learningObjectives: [
      'Distinguish Big O (upper bound), Big Omega (lower bound), and Big Theta (tight bound).',
      'Separate time complexity from auxiliary space complexity (including recursion stack).',
      'Explain amortized O(1) append when a dynamic array doubles capacity on overflow.',
    ],
    prerequisiteReview: [
      { concept: 'Sums & Recurrences', recap: 'Nested pairs sum to n(n-1)/2 = O(n^2); halving loops run log2(n) times.', lessonId: 'LES-021' },
    ],
    coreExplanation: {
      intuition:
        'An algorithm is a finite, unambiguous recipe transforming inputs into outputs. Big O measures how the recipe effort grows as the guest list doubles, ignoring constant kitchen prep time like turning on the oven.',
      definition:
        'Big O gives an asymptotic upper bound (grows no faster than); Big Omega gives a lower bound (at least as fast as); Big Theta gives a tight bound (both upper and lower match up to constants). Amortized analysis averages occasional expensive resizes across a sequence of operations.',
      keyTerms: [
        { term: 'Algorithm', meaning: 'Finite, well-defined step sequence solving a computational problem reliably.' },
        { term: 'Big O / Omega / Theta', meaning: 'Upper, lower, and tight asymptotic growth bounds ignoring constants and low-order terms.' },
        { term: 'Amortized O(1)', meaning: 'Average cost per operation over N operations is constant even if a rare resize costs O(N).' },
      ],
      mechanics: [
        'Always drop lower-order terms and constant multipliers: 3n^2 + 50n + 120 simplifies to O(n^2).',
        'Warning: constants STILL matter in real hardware! A cache-friendly O(n) array scan can beat a pointer-chasing O(log n) lookup for small n (< 64).',
        'Dynamic array doubling across N appends copies 1 + 2 + 4 + ... + N/2 < N extra elements total -> total work < 2N -> O(1) amortized per append.',
      ],
      internalSteps: [
        'Count loop iterations as a function of input size n.',
        'Include hidden work inside called helpers (e.g., array.includes inside a loop is O(n^2)!).',
        'Add auxiliary memory allocated (arrays, hash maps, recursion frames).',
      ],
      formulasOrRules: ['O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n)'],
    },
    diagrams: [
      {
        id: 'diag-les025-growth',
        kind: 'comparison',
        title: 'Operation count growth across input size n',
        caption: 'Shows why choosing the right growth class beats buying a 10x faster CPU.',
        explanation: 'At n = 1,000,000, O(n^2) performs a trillion steps while O(n log n) performs ~20 million (50,000x fewer).',
        table: {
          headers: ['Complexity', 'n = 100', 'n = 10,000', 'n = 1,000,000'],
          rows: [
            ['O(1)', '1', '1', '1'],
            ['O(log n)', '~7', '~14', '~20'],
            ['O(n)', '100', '10,000', '1,000,000'],
            ['O(n log n)', '~700', '~133,000', '~20,000,000'],
            ['O(n^2)', '10,000', '100,000,000', '1,000,000,000,000'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Detecting duplicate IDs: brute force O(n^2) vs Set O(n)',
        scenario: 'Check whether an array of 50,000 user IDs contains any duplicate.',
        steps: [
          'Brute force compares every pair (i, j): 50,000 * 49,999 / 2 ≈ 1.25 billion comparisons.',
          'Hash-Set pass inserts each ID once, returning true immediately if seen.has(id): max 50,000 ops (~25,000x fewer), paying O(n) extra space.',
        ],
        conclusion: 'Trading O(n) memory for a hash set turns quadratic slowness into linear speed.',
      },
    ],
    codeExamples: [
      {
        title: 'Comparing O(n^2) brute force vs O(n) Set duplicate detection',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function hasDuplicateNaive(arr) {
  let ops = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      ops += 1;
      if (arr[i] === arr[j]) return { found: true, ops };
    }
  }
  return { found: false, ops };
}

function hasDuplicateSet(arr) {
  const seen = new Set();
  let ops = 0;
  for (const x of arr) {
    ops += 1;
    if (seen.has(x)) return { found: true, ops };
    seen.add(x);
  }
  return { found: false, ops };
}

const sample = Array.from({ length: 200 }, (_, i) => i);
console.log('naive:', hasDuplicateNaive(sample));
console.log('set:', hasDuplicateSet(sample));`,
        explanation: [
          'With no duplicates (worst case), naive performs 200 * 199 / 2 = 19,900 comparisons.',
          'Set checks each item once (200 ops), using O(n) extra memory.',
        ],
        expectedOutput: `naive: { found: false, ops: 19900 }
set: { found: false, ops: 200 }`,
        executionVerified: true,
        complexity: { time: 'Naive O(n^2) | Set O(n)', space: 'Naive O(1) | Set O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'Complexity thinking protects API p99 latency under traffic spikes and adversarial payloads.',
      realSystems: [
        { system: 'ReDoS & Quadratic JSON Validation', howUsed: 'Hidden O(n^2) loops or catastrophic regex backtracking turn tiny 20 KB requests into full CPU outages.' },
        { system: 'Database Joins', howUsed: 'Choosing Hash Join O(n + m) over Nested Loop O(n * m) prevents multi-minute queries.' },
      ],
    },
    tradeoffs: {
      benefits: ['Hardware-independent growth prediction before production traffic arrives.'],
      costsAndLimits: ['Ignores constant factors, CPU cache locality, disk I/O, and network RTT.'],
      whenToUse: ['Comparing candidate algorithms for growing inputs (n > 1,000) and spotting DoS loops.'],
      whenNotToUse: ['Never ignore cache locality or optimize tiny fixed arrays (e.g., 5 config flags).'],
      alternatives: [
        { option: 'Hash Set dedupe', strengths: 'O(n) time', weaknesses: 'O(n) extra memory', bestFor: 'Fast large-input dedupe' },
        { option: 'Sort + adjacent scan', strengths: 'O(1) extra space (in-place)', weaknesses: 'O(n log n) time, mutates order', bestFor: 'Tight-RAM environments' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Confusing Big O (upper bound) with worst case.',
        whyItHappens: 'People treat both words as identical.',
        howToAvoid: 'Say which scenario you are bounding (best/average/worst case) AND which notation (O/Omega/Theta).',
      },
      {
        mistake: 'Forgetting built-in helpers like .includes(), .indexOf(), or .shift() inside a loop.',
        whyItHappens: 'One line looks like O(1) visually even though it scans/shifts N items.',
        howToAvoid: 'Check documented complexity of every standard-library method inside loops.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which statement explains why dynamic array append (push) is O(1) amortized?',
        options: [
          'Arrays never resize',
          'Doubling capacity makes expensive O(n) copies happen exponentially rarely, averaging O(1) per append',
          'CPU skips copying',
          'Resizing deletes half the array',
        ],
        correctIndex: 1,
        explanation: 'Total copy work across N appends sums 1 + 2 + 4 + ... < 2N, yielding constant average cost per push.',
      },
      {
        id: 'q2',
        question: 'What is the time complexity of `for (const x of arr) { if (other.includes(x)) ... }` when both arrays have length N?',
        options: ['O(1)', 'O(N)', 'O(N log N)', 'O(N^2)'],
        correctIndex: 3,
        explanation: 'Array.includes scans linearly O(N) on every outer iteration, giving O(N * N) = O(N^2).',
      },
    ],
    exercises: [
      {
        id: 'ex-les025-1',
        title: 'Classify 4 code snippets',
        prompt: 'Give tight time and auxiliary space complexity for: (1) nested loop where j starts at i, (2) halving n by 2 each iteration, (3) cloning an array into a Set, (4) summing 10 fixed items.',
        requirements: ['Provide both time and auxiliary space for each.'],
        hints: ['Fixed 10 items does not grow with N.'],
        evaluationCriteria: ['All 4 time + space bounds correct.'],
        solution: '1) Time O(n^2), Space O(1).\n2) Time O(log n), Space O(1).\n3) Time O(n), Space O(n).\n4) Time O(1), Space O(1).',
      },
    ],
    interviewConnection: {
      summary: 'Every single DSA interview requires stating and defending time and auxiliary space complexity cleanly.',
      qbankSubjects: ['dsa'],
      commonPrompts: ['Explain O, Omega, and Theta.', 'Why is array doubling amortized O(1)?'],
      followUps: ['When can O(n) beat O(log n) in real hardware? (small n / contiguous cache locality)'],
    },
    furtherLearning: [
      { title: 'Dynamic Arrays, Linked Lists, Stacks, Queues and Deques', reason: 'Apply complexity analysis directly to linear data structures.', lessonId: 'LES-026' },
      { title: 'Hash Tables, Hash Functions, Collision Handling and Sets/Maps', reason: 'See how Set.has() achieves O(1) average lookup.', lessonId: 'LES-027' },
    ],
    references: [
      { title: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/', kind: 'guide', note: 'Quick comparison chart for common structures and sorting bounds.' },
      { title: 'CLRS: Growth of Functions (Ch. 3)', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', kind: 'book', note: 'Rigorous formal definitions of O, Omega, and Theta.' },
    ],
  },
  {
    id: 'LES-026',
    domainId: 'DOM-05',
    courseId: 'CRS-06',
    moduleId: 'MOD-06-01',
    lessonType: 'algorithm',
    difficulty: 'Beginner',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-016', 'LES-025'],
    relatedLessonIds: ['LES-027', 'LES-028'],
    prevLessonId: 'LES-025',
    nextLessonId: 'LES-027',
    tags: ['dynamic-array', 'linked-list', 'stack', 'queue', 'circular-buffer', 'deque'],
    title: 'Dynamic Arrays, Linked Lists, Stacks, Queues and Deques',
    summary:
      'Compare contiguous dynamic arrays with pointer-linked lists on real CPU caches, and implement O(1) stacks, circular queues, and deques.',
    outcomePreview:
      'You will avoid hidden O(n) queue shifts (arr.shift()) and pick arrays vs linked lists with real cache awareness.',
    whyItMatters:
      'Using JS array.shift() or Python list.pop(0) to dequeue inside a BFS or worker loop turns O(n) algorithms into slow O(n^2) stalls. Knowing memory layout keeps linear structures genuinely fast.',
    learningObjectives: [
      'Compare insert/delete/lookup complexity AND CPU cache locality of arrays vs linked lists.',
      'Explain LIFO (stack) vs FIFO (queue) vs double-ended deque semantics.',
      'Implement a fixed-capacity circular queue wrapping head/tail indices in O(1).',
    ],
    prerequisiteReview: [
      { concept: 'Complexity & Amortized Append', recap: 'Doubling dynamic arrays keeps append O(1) amortized.', lessonId: 'LES-025' },
    ],
    coreExplanation: {
      intuition:
        'An array is like seats bolted in one cinema row: jump straight to seat #42 instantly, but inserting a new person in front forces everyone behind to stand up and shift right. A linked list is a treasure hunt: each clue points to the next scattered room; swapping a clue locally is cheap, but reaching room #42 means walking through rooms 1..41.',
      definition:
        'A dynamic array stores contiguous elements with spare capacity. A linked list stores nodes connected via pointers. A stack serves Last-In-First-Out (LIFO); a queue serves First-In-First-Out (FIFO); a deque allows O(1) push/pop at both ends.',
      keyTerms: [
        { term: 'LIFO (Stack)', meaning: 'Push/pop from one top end (call stack, undo history, bracket matching).' },
        { term: 'FIFO (Queue)', meaning: 'Enqueue at back, dequeue from front (BFS, job queues, print spooler).' },
        { term: 'Circular Queue', meaning: 'Fixed array wrapping head and tail pointers via modulo so dequeue is O(1).' },
      ],
      mechanics: [
        'Despite theoretical O(1) mid-list insertion, finding that node takes O(n) and pointer-chasing causes DRAM cache misses.',
        'Doubly linked lists power LRU caches cleanly when paired with a Hash Map holding direct node pointers (avoiding O(n) scan!).',
        'Circular buffers eliminate per-node allocation and shift overhead for bounded FIFO queues.',
      ],
      internalSteps: [
        'Circular enqueue: write buf[tail] = val; tail = (tail + 1) % cap; size++.',
        'Circular dequeue: val = buf[head]; head = (head + 1) % cap; size--.',
        'Check size === cap (full) and size === 0 (empty) cleanly.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les026-ring',
        kind: 'memory',
        title: 'Circular buffer wrapping head and tail inside fixed array',
        caption: 'No shifting ever happens when dequeuing from the front.',
        explanation: 'head moves right on dequeue and tail moves right on enqueue, both wrapping back to index 0 using % capacity.',
        items: [
          { label: '[0] = D', detail: 'wrapped tail-1', tone: 'accent' },
          { label: '[1] = empty', detail: 'free slot', tone: 'default' },
          { label: '[2] = B', detail: 'head (next out)', tone: 'ok' },
          { label: '[3] = C', detail: 'queued item', tone: 'accent' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Why arr.shift() ruins BFS performance on 100,000 nodes',
        scenario: 'A graph BFS uses a plain JS array and calls queue.shift() on every pop.',
        steps: [
          'Every shift() removes index 0 and shifts every remaining element left by 1.',
          'For 50,000 queued items, total shifts approximate O(n^2) (~1.25 billion element moves).',
          'Switching to a head pointer or circular buffer makes every dequeue strictly O(1).',
        ],
        conclusion: 'Never use array.shift() / list.pop(0) as a high-throughput FIFO queue.',
      },
    ],
    codeExamples: [
      {
        title: 'O(1) bounded circular queue in JavaScript',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class CircularQueue {
  constructor(cap) {
    this.buf = new Array(cap);
    this.head = 0;
    this.tail = 0;
    this.size = 0;
  }
  enqueue(val) {
    if (this.size === this.buf.length) throw new Error('Queue full');
    this.buf[this.tail] = val;
    this.tail = (this.tail + 1) % this.buf.length;
    this.size += 1;
  }
  dequeue() {
    if (this.size === 0) return undefined;
    const val = this.buf[this.head];
    this.buf[this.head] = undefined;
    this.head = (this.head + 1) % this.buf.length;
    this.size -= 1;
    return val;
  }
}

const q = new CircularQueue(3);
q.enqueue('A'); q.enqueue('B'); q.enqueue('C');
console.log(q.dequeue());
q.enqueue('D'); // wraps into slot 0!
console.log(q.dequeue(), q.dequeue(), q.dequeue());`,
        explanation: [
          'Clearing this.buf[this.head] = undefined lets GC reclaim dequeued objects immediately.',
          'Slot 0 is reused seamlessly when D wraps around via % cap.',
        ],
        expectedOutput: `A
B C D`,
        executionVerified: true,
        complexity: { time: 'O(1) enqueue & dequeue', space: 'O(capacity)' },
        commonWrongCode: {
          code: `const next = queue.shift(); // O(n) every time!`,
          whyItFails: 'Shifts all remaining elements left on every dequeue.',
        },
      },
    ],
    practicalApplication: {
      summary: 'Linear structures form the backbone of runtimes, caches, and async schedulers.',
      realSystems: [
        { system: 'LRU Cache', howUsed: 'Combines a doubly linked list with a Hash Map for O(1) lookup, promotion, and eviction.' },
        { system: 'Linux / Networking Ring Buffers', howUsed: 'Fixed lock-free circular buffers shuttle incoming NIC packets with zero malloc churn.' },
      ],
    },
    tradeoffs: {
      benefits: ['Arrays maximize CPU cache speed; linked lists allow O(1) splice when you already hold a node pointer.'],
      costsAndLimits: ['Fixed circular buffers reject writes when full unless resized or applying backpressure.'],
      whenToUse: ['Default to dynamic arrays; use ring buffers/collections.deque for FIFO queues; doubly linked lists when splicing via map pointers.'],
      whenNotToUse: ['Avoid singly linked lists for random indexing or general-purpose caches on modern CPUs.'],
      alternatives: [
        { option: 'Dynamic Array', strengths: 'O(1) index, best cache locality', weaknesses: 'O(n) front delete/mid insert', bestFor: 'Default list & stack' },
        { option: 'Doubly Linked List', strengths: 'O(1) delete given pointer', weaknesses: 'Extra 2 pointers/node, cache misses', bestFor: 'LRU cache internals' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Using Python list.pop(0) or JS array.shift() for queues.',
        whyItHappens: 'Convenient API hides O(n) element shifting.',
        howToAvoid: 'Use collections.deque in Python or a ring buffer / head index in JS.',
      },
      {
        mistake: 'Forgetting to handle empty or single-node edge cases in linked list deletion.',
        whyItHappens: 'head and tail pointers both need updating when the sole node is removed.',
        howToAvoid: 'Use sentinel dummy head/tail nodes to simplify pointer edge cases.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which data structure supports O(1) dequeue from the front AND zero element shifting?',
        options: ['Array using shift()', 'Circular Queue (ring buffer)', 'Sorted array', 'Binary search tree'],
        correctIndex: 1,
        explanation: 'A circular queue advances head modulo capacity, leaving all other items untouched.',
      },
      {
        id: 'q2',
        question: 'Why does iterating an array beat a linked list of identical length on modern CPUs?',
        options: [
          'Arrays use fewer values',
          'Contiguous layout hits 64-byte cache lines and hardware prefetchers',
          'Linked lists require disk reads',
          'Arrays never allocate RAM',
        ],
        correctIndex: 1,
        explanation: 'Adjacent array elements travel together inside CPU cache lines, avoiding DRAM pointer-chasing stalls.',
      },
    ],
    exercises: [
      {
        id: 'ex-les026-1',
        title: 'Balanced brackets validator using a Stack',
        prompt: 'Trace `isValidBrackets("({[]})")` and `isValidBrackets("([)]")` using a LIFO stack.',
        requirements: ['Show stack contents after each character.'],
        hints: ['On closing bracket, check top of stack matches its opening partner.'],
        evaluationCriteria: ['Accurate LIFO trace for both strings.'],
        solution: '"({[]})": push (, push {, push [, pop [, pop {, pop ( -> empty stack -> true.\n"([)]": push (, push [, see ) -> top is [ != ( -> false immediately.',
      },
    ],
    interviewConnection: {
      summary: 'Stack/queue/linked-list questions test pointer hygiene, edge cases, and cache-aware judgment.',
      qbankSubjects: ['dsa', 'low-level-design'],
      commonPrompts: ['Implement a queue using two stacks.', 'Design an O(1) LRU Cache (Hash Map + Doubly Linked List).'],
      followUps: ['Why do real LRU caches avoid scanning a list to find keys?'],
    },
    furtherLearning: [
      { title: 'Hash Tables, Hash Functions, Collision Handling and Sets/Maps', reason: 'Learn how hash maps pair with arrays/lists for O(1) key lookup.', lessonId: 'LES-027' },
      { title: 'Binary Search, Sorting Algorithms and Divide-and-Conquer', reason: 'Exploit sorted contiguous arrays for O(log n) search.', lessonId: 'LES-028' },
    ],
    references: [
      { title: 'Python Docs: collections.deque', url: 'https://docs.python.org/3/library/collections.html#collections.deque', kind: 'doc', note: 'Standard O(1) double-ended queue implementation.' },
      { title: 'Wikipedia: Circular buffer', url: 'https://en.wikipedia.org/wiki/Circular_buffer', kind: 'guide', note: 'Head/tail pointer mechanics and full/empty rules.' },
    ],
  },
  {
    id: 'LES-027',
    domainId: 'DOM-05',
    courseId: 'CRS-06',
    moduleId: 'MOD-06-01',
    lessonType: 'algorithm',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-025', 'LES-026'],
    relatedLessonIds: ['LES-029', 'LES-090'],
    prevLessonId: 'LES-026',
    nextLessonId: 'LES-028',
    labId: 'dsa-hashing',
    tags: ['hash-table', 'hash-map', 'collision', 'chaining', 'open-addressing', 'rehashing'],
    title: 'Hash Tables, Hash Functions, Collision Handling and Sets/Maps',
    summary:
      'Look inside dictionaries and HashMaps: hash functions, modulo bucketing, separate chaining vs open addressing, load factor, resizing, and hash-flooding DoS defenses.',
    outcomePreview:
      'You will explain why hash lookups average O(1) yet degrade to O(n) under heavy collisions, and pick safe immutable keys.',
    whyItMatters:
      'Hash maps are the workhorse of nearly every backend service and coding interview. Knowing how collisions and resizing work explains latency spikes, memory overhead, and why mutable keys corrupt lookups.',
    learningObjectives: [
      'Trace put/get through hash(key) -> bucket index -> collision resolution.',
      'Compare separate chaining against open addressing (linear probing) on cache locality and deletions.',
      'Explain load factor, automatic rehashing, and why randomized hash seeds block collision DoS attacks.',
    ],
    prerequisiteReview: [
      { concept: 'Modulo & Pigeonhole Principle', recap: 'Mapping arbitrary keys into M buckets guarantees collisions once items exceed M.', lessonId: 'LES-021' },
    ],
    coreExplanation: {
      intuition:
        'A hash table works like a labeled mailroom with 1,000 pigeonholes. Instead of scanning every letter to find "Alice", a deterministic rule hashes "Alice" straight to slot #412. If "Bob" happens to land in #412 too (collision), a short backup list or nearby slot resolves it cleanly.',
      definition:
        'A hash table pairs a deterministic hash function with a bucket array of size M. Keys map to bucket `hash(key) % M`. When two distinct keys share a bucket (collision), engines use either separate chaining (bucket holds a small list) or open addressing (probe forward to the next empty slot).',
      keyTerms: [
        { term: 'Load Factor (alpha)', meaning: 'Ratio N / M (stored entries / bucket count); triggers resize when threshold exceeded (e.g., 0.75).' },
        { term: 'Separate Chaining', meaning: 'Each bucket stores a linked list or small tree of colliding entries.' },
        { term: 'Open Addressing', meaning: 'All entries live inside one flat array; linear probing scans slot +1, +2 on collision (uses tombstones on delete).' },
        { term: 'Hash-Flooding DoS', meaning: 'Attacker sends crafted keys colliding in one bucket, degrading map to O(n^2) total work.' },
      ],
      mechanics: [
        'Average lookup/insert/delete is O(1) when hash spreads uniformly and load factor stays bounded.',
        'When N/M hits ~0.75, allocate a 2x array and rehash EVERY existing key into its new modulo slot (O(n) pause once, O(1) amortized).',
        'Runtimes like Python and Rust seed their map hash functions randomly per process startup (SipHash) to defeat hash-flooding attacks.',
      ],
      internalSteps: [
        'Compute deterministic hash integer h = hash(key).',
        'Map to bucket idx = h % capacity.',
        'Walk bucket chain (or probe sequence) checking exact key equality.',
        'If load factor exceeds threshold after insert, double array and reinsert all entries.',
      ],
      formulasOrRules: ['Load factor alpha = stored_entries / bucket_count', 'Time: O(1) average, O(n) worst case on pathological collisions'],
    },
    diagrams: [
      {
        id: 'diag-les027-buckets',
        kind: 'memory',
        title: 'Separate chaining handling a collision at bucket 2',
        caption: 'Two distinct keys ("cat", "act") hash to slot 2 and coexist inside a short bucket list.',
        explanation: 'Equality comparison always verifies exact key match inside the bucket so collisions never return the wrong value.',
        items: [
          { label: 'Bucket [0]', detail: 'empty', tone: 'default' },
          { label: 'Bucket [1]', detail: '["dog" -> 7]', tone: 'ok' },
          { label: 'Bucket [2]', detail: '["cat" -> 3] -> ["act" -> 9] (collision)', tone: 'warn' },
          { label: 'Bucket [3]', detail: '["sun" -> 5]', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Tracing why deleting from linear probing needs tombstones',
        scenario: 'Keys K1 and K2 both hash to slot 2. K1 sits at slot 2; K2 probes to slot 3.',
        steps: [
          'If we delete K1 and leave slot 2 totally empty, a later lookup for K2 hashes to 2, sees empty, and falsely concludes K2 does not exist!',
          'Marking slot 2 with a DELETED tombstone lets lookups continue probing to slot 3 and find K2.',
          'Rehashing eventually clears accumulated tombstones.',
        ],
        conclusion: 'Open addressing trades extra deletion care for strong flat-array cache locality.',
      },
    ],
    codeExamples: [
      {
        title: 'Minimal hash map with separate chaining and auto-resize',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class SimpleHashMap {
  constructor(cap = 4) {
    this.buckets = Array.from({ length: cap }, () => []);
    this.size = 0;
  }
  _idx(key) {
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    return h % this.buckets.length;
  }
  set(key, val) {
    const b = this.buckets[this._idx(key)];
    for (const pair of b) {
      if (pair[0] === key) { pair[1] = val; return; }
    }
    b.push([key, val]);
    this.size += 1;
    if (this.size / this.buckets.length > 0.75) this._resize();
  }
  get(key) {
    const found = this.buckets[this._idx(key)].find((p) => p[0] === key);
    return found ? found[1] : undefined;
  }
  _resize() {
    const old = this.buckets;
    this.buckets = Array.from({ length: old.length * 2 }, () => []);
    this.size = 0;
    for (const b of old) for (const [k, v] of b) this.set(k, v);
  }
}

const m = new SimpleHashMap();
for (const [k, v] of [['a', 1], ['b', 2], ['c', 3], ['d', 4]]) m.set(k, v);
console.log('buckets:', m.buckets.length, '| size:', m.size, '| get c:', m.get('c'));`,
        explanation: [
          '>>> 0 forces an unsigned 32-bit hash so bucket index is never negative.',
          'Inserting the 4th item pushes load factor 4/4 = 1.0 > 0.75, doubling buckets from 4 to 8.',
        ],
        expectedOutput: `buckets: 8 | size: 4 | get c: 3`,
        executionVerified: true,
        complexity: { time: 'O(1) avg get/set, O(n) worst', space: 'O(n + buckets)' },
      },
    ],
    practicalApplication: {
      summary: 'Hash maps drive caches, indexes, JSON objects, compilers, and DB hash joins.',
      realSystems: [
        { system: 'Redis / Memcached', howUsed: 'Core key-value dictionary supports O(1) average lookup with incremental rehashing to prevent stop-the-world stalls.' },
        { system: 'Java HashMap (Java 8+)', howUsed: 'Upgrades long collision chains (> 8 nodes) into balanced Red-Black trees guaranteeing O(log n) worst-case lookup.' },
      ],
    },
    tradeoffs: {
      benefits: ['Unmatched O(1) average lookup/insert/delete on arbitrary keys.'],
      costsAndLimits: ['No sorted range queries (cannot efficiently ask keys BETWEEN 10 AND 50); extra spare bucket RAM.'],
      whenToUse: ['Exact-key lookup, frequency counts, memoization, deduplication, joins on IDs.'],
      whenNotToUse: ['Sorted iteration or range scans (use a sorted array or balanced B+Tree/Red-Black tree).'],
      alternatives: [
        { option: 'Hash Map', strengths: 'O(1) average exact lookup', weaknesses: 'No range order, worst-case collision', bestFor: 'Caches, dicts, counters' },
        { option: 'Balanced Tree / B+Tree', strengths: 'O(log n) worst case, sorted ranges', weaknesses: 'Slightly slower exact lookup', bestFor: 'DB indexes, ordered maps' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Using a mutable array/object as a key (or mutating fields used in hashCode).',
        whyItHappens: 'After mutation, lookup hashes to a different bucket and loses the stored entry.',
        howToAvoid: 'Use immutable primitives/strings or frozen value objects as keys.',
      },
      {
        mistake: 'Treating hash collision as impossible.',
        whyItHappens: 'Assuming 32-bit hash means unique buckets.',
        howToAvoid: 'Always compare full keys inside the bucket after matching hash.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does resizing a hash table require rehashing every existing key instead of simply appending empty buckets?',
        options: [
          'Old keys are encrypted',
          'Bucket positions depend on hash(key) % capacity, which changes when capacity doubles',
          'Arrays cannot grow',
          'Garbage collection deletes old keys',
        ],
        correctIndex: 1,
        explanation: 'Changing the divisor from M to 2M alters the remainder slot for roughly half of stored keys.',
      },
      {
        id: 'q2',
        question: 'Why do modern Python and Rust runtimes randomize hash seeds per process?',
        options: [
          'To compress strings better',
          'To block attackers from crafting keys that all collide into one bucket (hash-flooding DoS)',
          'To keep keys sorted alphabetically',
          'To support floats',
        ],
        correctIndex: 1,
        explanation: 'Per-process secret hash seeds prevent attackers from precomputing colliding payloads targeting O(n^2) slowdown.',
      },
    ],
    exercises: [
      {
        id: 'ex-les027-1',
        title: 'Choose Hash Map vs Balanced Tree',
        prompt: 'Pick Hash Map or Balanced Tree/B+Tree for: (1) session token lookup, (2) finding all invoices between Jan 1 and Jan 31, (3) counting word frequencies.',
        requirements: ['Justify each choice using lookup/range complexity.'],
        hints: ['Ask whether the query asks exact match or ordered range.'],
        evaluationCriteria: ['Accurate structure choice and complexity reasoning.'],
        solution: '1) Session lookup: Hash Map (exact match, O(1) avg).\n2) Invoice date range: B+Tree (sorted leaves allow fast range scan).\n3) Word counts: Hash Map (exact word updates, O(1) avg).',
      },
    ],
    interviewConnection: {
      summary: 'Hash map internals rank among the top CS fundamentals questions across junior through senior loops.',
      qbankSubjects: ['dsa', 'security'],
      commonPrompts: ['How does a HashMap handle collisions?', 'What happens when load factor crosses threshold?', 'Why can hash maps NOT run range queries?'],
      followUps: ['How does Java 8 mitigate long chains? (treeify into Red-Black tree)'],
    },
    furtherLearning: [
      { title: 'Binary Search, Sorting Algorithms and Divide-and-Conquer', reason: 'Exploit sorted arrays when you need O(log n) search without hash overhead.', lessonId: 'LES-028' },
      { title: 'Two Pointers, Sliding Window, Prefix Sums and Bit Manipulation', reason: 'Combine prefix sums with hash maps to solve subarray problems in O(n).', lessonId: 'LES-029' },
    ],
    references: [
      { title: 'Wikipedia: Hash table', url: 'https://en.wikipedia.org/wiki/Hash_table', kind: 'guide', note: 'Covers chaining, linear probing, Robin Hood hashing, and resizing.' },
      { title: 'PEP 456: SipHash randomized hashing in Python', url: 'https://peps.python.org/pep-0456/', kind: 'standard', note: 'Real production design mitigating hash-flooding DoS attacks.' },
    ],
  },
  {
    id: 'LES-028',
    domainId: 'DOM-05',
    courseId: 'CRS-06',
    moduleId: 'MOD-06-02',
    lessonType: 'algorithm',
    difficulty: 'Intermediate',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-026'],
    relatedLessonIds: ['LES-027', 'LES-029'],
    prevLessonId: 'LES-027',
    nextLessonId: 'LES-029',
    labId: 'dsa-hashing',
    tags: ['binary-search', 'sorting', 'mergesort', 'quicksort', 'timsort', 'stability'],
    title: 'Binary Search, Sorting Algorithms and Divide-and-Conquer',
    summary:
      'Write overflow-safe binary search (including lower/upper bounds) and compare Merge Sort, Quick Sort, Heap Sort, Timsort, and Counting Sort across stability and memory.',
    outcomePreview:
      'You will eliminate binary search off-by-one bugs and choose the right sorting algorithm based on memory, stability, and nearly-sorted data.',
    whyItMatters:
      'Databases rely on external merge sort for huge spills; Python and JS runtimes use adaptive Timsort. Binary search applies far beyond sorted arrays: bisecting versions (git bisect), thresholds, and capacity answers.',
    learningObjectives: [
      'Write overflow-safe binary search returning exact index or insertion boundary (lower bound).',
      'Compare Merge Sort, Quick Sort, Heap Sort, and Counting Sort on time, space, and stability.',
      'Explain why stability matters when sorting multi-column tables (e.g., sort by name then date).',
    ],
    prerequisiteReview: [
      { concept: 'Recurrences & Arrays', recap: 'T(n) = T(n/2) + O(1) gives O(log n); T(n) = 2T(n/2) + O(n) gives O(n log n).', lessonId: 'LES-021' },
    ],
    coreExplanation: {
      intuition:
        'Binary search mimics finding a word in a paper dictionary: open to the middle, instantly discard the irrelevant half, and repeat. Sorting organizes messy input once so thousands of future lookups run fast.',
      definition:
        'Binary search halves a monotonic search space [lo, hi] each step in O(log n). A stable sort preserves the relative order of equal keys. Divide-and-conquer splits inputs, solves subproblems recursively, and merges results.',
      keyTerms: [
        { term: 'Stable Sort', meaning: 'Equal keys keep their original relative order after sorting.' },
        { term: 'Lower Bound', meaning: 'First index where arr[i] >= target (essential when duplicates exist).' },
        { term: 'Timsort', meaning: 'Hybrid Merge + Insertion Sort tuned to exploit already-sorted runs in real data.' },
      ],
      mechanics: [
        'Use mid = lo + Math.floor((hi - lo) / 2) to prevent 32-bit overflow in (lo + hi).',
        'QuickSort runs fast in-place with strong cache locality, but naive first-element pivot hits O(n^2) on already sorted data (use random/median-of-3 pivot).',
        'Comparison sorts cannot beat Omega(n log n) worst case; Counting/Radix sort reach O(n + k) only for bounded integer/string keys.',
      ],
      internalSteps: [
        'Binary search lower-bound: initialize lo = 0, hi = arr.length (half-open!).',
        'While lo < hi: compute mid; if arr[mid] < target -> lo = mid + 1; else hi = mid.',
        'When loop exits (lo === hi), lo is the exact first index >= target.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les028-sorts',
        kind: 'comparison',
        title: 'Sorting algorithms trade-off matrix',
        caption: 'No single sort wins every metric; pick based on stability, RAM, and key domain.',
        explanation: 'Real standard libraries pick hybrids (Timsort or Introsort) to combine fast cache behavior with O(n log n) worst-case safety.',
        table: {
          headers: ['Algorithm', 'Best / Avg / Worst', 'Extra Space', 'Stable?'],
          rows: [
            ['Merge Sort', 'n log n / n log n / n log n', 'O(n)', 'Yes'],
            ['Quick Sort', 'n log n / n log n / n^2', 'O(log n) stack', 'No'],
            ['Heap Sort', 'n log n / n log n / n log n', 'O(1)', 'No'],
            ['Timsort', 'n / n log n / n log n', 'O(n)', 'Yes'],
            ['Counting Sort', 'n + k / n + k / n + k', 'O(n + k)', 'Yes'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Lower bound on duplicates: [2, 4, 4, 4, 9], target = 4',
        scenario: 'Standard binary search might land on index 2 (middle 4) instead of the FIRST 4.',
        steps: [
          'lo=0, hi=5 -> mid=2 (arr[2]=4 >= 4) -> hi=2.',
          'lo=0, hi=2 -> mid=1 (arr[1]=4 >= 4) -> hi=1.',
          'lo=0, hi=1 -> mid=0 (arr[0]=2 < 4) -> lo=1.',
          'Loop stops: lo === hi === 1 (first index of 4!).',
        ],
        conclusion: 'Half-open [lo, hi) lower bound cleanly finds first match or insertion point with zero off-by-one ambiguity.',
      },
    ],
    codeExamples: [
      {
        title: 'Overflow-safe lower-bound binary search + Merge Sort',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function lowerBound(arr, target) {
  let lo = 0, hi = arr.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) out.push(left[i++]);
    else out.push(right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}

const sorted = mergeSort([9, 4, 2, 4, 4]);
console.log('sorted:', sorted, '| first 4 at:', lowerBound(sorted, 4), '| insert 5 at:', lowerBound(sorted, 5));`,
        explanation: [
          'left[i] <= right[j] (not <) preserves stability when equal elements tie.',
          'lowerBound works identically whether target exists (returns first occurrence) or not (returns insertion slot).',
        ],
        expectedOutput: `sorted: [ 2, 4, 4, 4, 9 ] | first 4 at: 1 | insert 5 at: 4`,
        executionVerified: true,
        complexity: { time: 'lowerBound O(log n) | mergeSort O(n log n)', space: 'O(1) | O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'Sorting and binary search appear across databases, version control, and UI tables.',
      realSystems: [
        { system: 'git bisect', howUsed: 'Binary searches commit history to pinpoint the exact commit that broke a test in log2(commits) runs.' },
        { system: 'Database External Merge Sort', howUsed: 'Sorts spilled disk chunks larger than RAM safely in O(n log n) predictable time.' },
      ],
    },
    tradeoffs: {
      benefits: ['O(log n) lookup handles billions of items in ~30 comparisons; stable sorts preserve prior secondary ordering.'],
      costsAndLimits: ['Sorting costs O(n log n) upfront; unstable sorts reorder ties unexpectedly.'],
      whenToUse: ['Repeated lookups on static sorted data; Merge Sort for linked lists, stability, or disk spills.'],
      whenNotToUse: ['Never sort an array just to find its max/min once (single linear scan is O(n)).'],
      alternatives: [
        { option: 'Binary search', strengths: 'O(log n), zero extra RAM', weaknesses: 'Requires monotonic/sorted order', bestFor: 'Static sorted arrays, thresholds' },
        { option: 'Hash Map', strengths: 'O(1) avg exact lookup', weaknesses: 'No range queries', bestFor: 'Dynamic exact-key lookup' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Setting hi = mid - 1 in a half-open [lo, hi) loop or looping infinitely when mid rounds down.',
        whyItHappens: 'Mixing closed [lo, hi] and half-open [lo, hi) invariants.',
        howToAvoid: 'Stick to one invariant strictly: [lo, hi) with lo = mid + 1 and hi = mid.',
      },
      {
        mistake: 'Sorting strings or numbers in JS with bare arr.sort() (lexicographic!).',
        whyItHappens: 'JS [10, 2].sort() returns [10, 2] because it compares "10" < "2" as strings.',
        howToAvoid: 'Always pass comparator: arr.sort((a, b) => a - b).',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What does `[10, 2, 1].sort()` return in JavaScript with no comparator argument?',
        options: ['[1, 2, 10]', '[1, 10, 2]', '[10, 2, 1]', 'Throws TypeError'],
        correctIndex: 1,
        explanation: 'Without a comparator, JavaScript converts elements to UTF-16 strings and sorts "1" < "10" < "2".',
      },
      {
        id: 'q2',
        question: 'Which comparison sort guarantees O(n log n) worst-case time AND stability?',
        options: ['Naive Quick Sort', 'Heap Sort', 'Merge Sort', 'Bubble Sort'],
        correctIndex: 2,
        explanation: 'Merge Sort always runs in O(n log n) and preserves equal-element order when picking left <= right.',
      },
    ],
    exercises: [
      {
        id: 'ex-les028-1',
        title: 'Binary search on the answer space',
        prompt: 'Explain how binary search can find the minimum shipping capacity C needed to ship all packages in <= D days even though no sorted array of capacities exists in memory.',
        requirements: ['Define monotonic predicate ok(C).', 'State lo, hi bounds and time complexity.'],
        hints: ['If capacity C works, does C+1 also work? Yes (monotonic false...false, true...true!).'],
        evaluationCriteria: ['Clear monotonicity proof and O(n log(sum - max)) complexity.'],
        solution: 'Define ok(C): greedy check if packages fit in <= D days with cap C (O(n)). Because ok(C) transitions monotonically from false to true, binary search lo = max(weights) to hi = sum(weights) finds minimum valid C in O(n log(sum - max)).',
      },
    ],
    interviewConnection: {
      summary: 'Binary search on answer and sorting stability appear heavily across mid-to-senior coding loops.',
      qbankSubjects: ['dsa'],
      commonPrompts: ['Why does Quick Sort degrade to O(n^2) on sorted input?', 'What does stable sorting mean and why care?'],
      followUps: ['How does Timsort speed up nearly-sorted real datasets?'],
    },
    furtherLearning: [
      { title: 'Two Pointers, Sliding Window, Prefix Sums and Bit Manipulation', reason: 'Master the final core linear optimization patterns of CRS-06.', lessonId: 'LES-029' },
      { title: 'Binary Trees, BSTs, AVL Trees and Red-Black Trees', reason: 'Move sorting guarantees into dynamic insert/delete trees.', lessonId: 'LES-030' },
    ],
    references: [
      { title: 'MDN: Array.prototype.sort()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort', kind: 'doc', note: 'Documents lexicographic default and stability guarantees.' },
      { title: 'Python Timsort Design Notes', url: 'https://bugs.python.org/file4451/timsort.txt', kind: 'guide', note: 'Original technical notes behind Timsort real-world performance.' },
    ],
  },
  {
    id: 'LES-029',
    domainId: 'DOM-05',
    courseId: 'CRS-06',
    moduleId: 'MOD-06-02',
    lessonType: 'algorithm',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-027', 'LES-028'],
    relatedLessonIds: ['LES-030', 'LES-086'],
    prevLessonId: 'LES-028',
    nextLessonId: null,
    tags: ['two-pointers', 'sliding-window', 'prefix-sum', 'bit-manipulation', 'bitmask'],
    title: 'Two Pointers, Sliding Window, Prefix Sums and Bit Manipulation',
    summary:
      'Convert quadratic subarray and pair loops into clean single-pass O(n) solutions using two pointers, sliding windows, prefix sums + hash maps, and bitwise masks.',
    outcomePreview:
      'You will recognize which linear pattern fits a problem shape instantly and use bitmasks cleanly for compact flags.',
    whyItMatters:
      'These four patterns eliminate the majority of brute-force nested loops in both production log/metrics analytics (sliding rate windows, cumulative sums) and technical interviews.',
    learningObjectives: [
      'Choose two pointers vs sliding window vs prefix sum + hash map based on input constraints (e.g., negatives!).',
      'Compute arbitrary range sums in O(1) after an O(n) prefix-sum build.',
      'Use bitwise AND, OR, XOR, and shifts for compact flag checks and power-of-two tests.',
    ],
    prerequisiteReview: [
      { concept: 'Hash Maps & Binary Logic', recap: 'Prefix sums pair with Hash Maps; bitmasks use boolean gates directly.', lessonId: 'LES-027' },
    ],
    coreExplanation: {
      intuition:
        'A sliding window acts like a camera frame sliding across a parade: when one person enters on the right and one exits on the left, you update the running total by +entering - exiting instead of recounting everyone inside the frame.',
      definition:
        'Two pointers move inward or together over sorted/linear data. Sliding window maintains a valid contiguous subarray [left, right] in O(n) when expanding/shrinking changes a property monotonically. Prefix sum stores cumulative totals P[i] so sum(l..r) = P[r+1] - P[l].',
      keyTerms: [
        { term: 'Sliding Window', meaning: 'Dynamic [left, right] subarray maintaining invariant in O(n) (requires monotonic add/remove, e.g., non-negative numbers).' },
        { term: 'Prefix Sum', meaning: 'Cumulative sum array answering range-sum queries in O(1) (works WITH negative numbers!).' },
        { term: 'Bitmask', meaning: 'Single integer storing compact boolean flags (bit i = 1 << i).' },
      ],
      mechanics: [
        'Sliding window BREAKS on subarray-sum problems containing negative numbers because shrinking left does not guarantee the sum shrinks.',
        'Prefix sum + Hash Map (`seen.get(curSum - k)`) handles negative numbers and zeros cleanly in O(n) time!',
        'Bitwise power-of-two check: `n > 0 && (n & (n - 1)) === 0` clears the lowest set bit.',
      ],
      internalSteps: [
        'Read constraints: sorted pair -> two pointers; non-negative contiguous -> sliding window.',
        'Negative numbers + target subarray sum -> prefix sum + frequency Hash Map.',
        'Compact boolean toggles -> bitmask flags (1 << k).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les029-match',
        kind: 'comparison',
        title: 'Pattern selection guide (avoiding the negative-number trap)',
        caption: 'Match exact problem constraints to the right linear optimization.',
        explanation: 'Using sliding window blindly when negative numbers exist is one of the most common interview mistakes.',
        table: {
          headers: ['Problem Shape', 'Constraint', 'Right Pattern', 'Time / Space'],
          rows: [
            ['Pair sum = target', 'Sorted array', 'Two Pointers', 'O(n) / O(1)'],
            ['Longest subarray sum <= K', 'Non-negative only', 'Sliding Window', 'O(n) / O(1)'],
            ['Count subarrays sum === K', 'Negatives allowed', 'Prefix Sum + Map', 'O(n) / O(n)'],
            ['Compact permission flags', 'Up to 32/53 flags', 'Bitmask', 'O(1) / O(1)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Counting subarrays equal to K with negatives: [1, -1, 1, 1], K = 1',
        scenario: 'Sliding window fails here because -1 lowers the sum non-monotonically.',
        steps: [
          'Seed map with prefixSum 0 seen once: { 0: 1 }.',
          'Walk array tracking sum: 1 -> (sum-K=0, +1 match), 0 -> (-1, 0), 1 -> (0, +2 matches), 2 -> (1, +2 matches).',
          'Total matching subarrays = 1 + 0 + 2 + 2 = 5: indices [0..0], [0..2], [1..3], [2..2], and [3..3].',
        ],
        conclusion: 'Never trust mental counts on tricky negatives without tracing prefix map counts carefully or running unit tests.',
      },
    ],
    codeExamples: [
      {
        title: 'Prefix sum + Map subarray count and bitmask flags',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function countSubarraysSumK(nums, k) {
  const counts = new Map([[0, 1]]);
  let sum = 0, total = 0;
  for (const x of nums) {
    sum += x;
    total += counts.get(sum - k) ?? 0;
    counts.set(sum, (counts.get(sum) ?? 0) + 1);
  }
  return total;
}

console.log('subarrays sum=1:', countSubarraysSumK([1, -1, 1, 1], 1));

const READ = 1 << 0, WRITE = 1 << 1, EXEC = 1 << 2;
const perms = READ | WRITE;
console.log('canWrite:', (perms & WRITE) !== 0, '| canExec:', (perms & EXEC) !== 0);`,
        explanation: [
          'Seeding Map with [[0, 1]] counts subarrays starting at index 0.',
          'Bitwise OR (|) grants permissions; bitwise AND (&) checks one flag in O(1).',
        ],
        expectedOutput: `subarrays sum=1: 5
canWrite: true | canExec: false`,
        executionVerified: true,
        complexity: { time: 'O(n)', space: 'O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'Windowing, prefix sums, and bitmasks power real rate limiters, analytics, and OS permissions.',
      realSystems: [
        { system: 'Sliding Window Rate Limiters', howUsed: 'Track request counts inside moving time windows without resetting abruptly at minute boundaries.' },
        { system: 'Unix Permissions & Feature Flags', howUsed: 'Store r/w/x flags compactly inside one integer bitmask.' },
      ],
    },
    tradeoffs: {
      benefits: ['Turns slow O(n^2) loops into crisp single-pass O(n) algorithms.'],
      costsAndLimits: ['Prefix-sum Map trades O(n) memory for negative-number correctness; JS bitwise ops truncate to 32-bit signed integers!'],
      whenToUse: ['Contiguous subarrays, range sums, sorted pair scans, compact low-level flags.'],
      whenNotToUse: ['Never use 32-bit JS bitwise shifts for > 31 flags (use BigInt or Set).'],
      alternatives: [
        { option: 'Sliding Window', strengths: 'O(1) extra space', weaknesses: 'Fails with negative numbers for sum checks', bestFor: 'Substrings, positive arrays' },
        { option: 'Prefix Sum + Map', strengths: 'Works with negatives & zeros', weaknesses: 'O(n) extra space', bestFor: 'Exact target subarray counts' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Using sliding window on arrays with negative numbers for target sum.',
        whyItHappens: 'Forgetting shrinking the left edge can actually INCREASE the sum.',
        howToAvoid: 'Check constraints immediately: if negatives exist, reach for prefix sum + Hash Map.',
      },
      {
        mistake: 'Using > 31 flags in JS bitwise operations (overflows signed 32-bit int).',
        whyItHappens: 'JS converts operands to 32-bit signed ints for |, &, <<.',
        howToAvoid: 'Switch to BigInt bitmasks or a readable boolean object/Set.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does standard sliding window fail to find subarrays summing to K when the array includes negative numbers?',
        options: [
          'Arrays cannot hold negative numbers',
          'Shrinking the window no longer monotonically decreases the sum',
          'Hash maps reject negatives',
          'Big O becomes O(1)',
        ],
        correctIndex: 1,
        explanation: 'Removing a negative element increases the remaining sum, breaking the monotonic shrink/expand invariant.',
      },
      {
        id: 'q2',
        question: 'Which expression checks whether positive integer n is a power of two?',
        options: ['n % 2 === 0', 'n > 0 && (n & (n - 1)) === 0', 'n ^ 1 === 0', 'n | 1 === 0'],
        correctIndex: 1,
        explanation: 'Powers of two contain exactly one 1 bit; subtracting 1 flips it to 0 and lower bits to 1, so AND equals 0.',
      },
    ],
    exercises: [
      {
        id: 'ex-les029-1',
        title: 'Choose the right pattern for 3 subarray prompts',
        prompt: 'Pick Two Pointers, Sliding Window, or Prefix Sum + Map for: (1) Longest substring without repeating chars, (2) Count subarrays with sum 0 (positives + negatives), (3) Two numbers summing to target in sorted array.',
        requirements: ['State pattern + time/space for each.'],
        hints: ['Check whether shrinking preserves uniqueness/sum monotonicity.'],
        evaluationCriteria: ['Accurate pattern selection on all 3.'],
        solution: '1) Longest unique substring: Sliding Window + Set, O(n) / O(alphabet).\n2) Subarrays sum 0 with negatives: Prefix Sum + Map, O(n) / O(n).\n3) Sorted pair sum: Two Pointers (left/right inward), O(n) / O(1).',
      },
    ],
    interviewConnection: {
      summary: 'High-frequency coding pattern cluster covering a huge share of medium array/string interviews.',
      qbankSubjects: ['dsa', 'api-design'],
      commonPrompts: ['Subarray sum equals K.', 'Longest substring without repeating characters.', 'Container with most water (two pointers).'],
      followUps: ['How does sliding window log differ from fixed window counter in rate limiters?'],
    },
    furtherLearning: [
      { title: 'Binary Trees, BSTs, AVL Trees and Red-Black Trees', reason: 'Continue into CRS-07 non-linear data structures and graphs.', lessonId: 'LES-030' },
      { title: 'Idempotency Keys, Rate Limiting Algorithms and Signed Webhooks', reason: 'Apply sliding windows inside production API rate limiters.', lessonId: 'LES-086' },
    ],
    references: [
      { title: 'MDN: Bitwise Operators in JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#bitwise_shift_operators', kind: 'doc', note: 'Details 32-bit signed truncation behavior for bitwise ops.' },
      { title: 'LeetCode Guide: Prefix Sums & Sliding Window', url: 'https://en.wikipedia.org/wiki/Prefix_sum', kind: 'guide', note: 'Formal definition of scan/prefix-sum arrays.' },
    ],
  },
];
