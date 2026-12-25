import type { QBankQuestion } from '@/domain/qbank-schema';

export const PROGRAMMING_LANGUAGES_QUESTIONS: QBankQuestion[] = [
  {
    id: 'pl-0001',
    slug: 'stack-vs-heap-memory-allocation',
    title: 'Stack vs Heap Memory Allocation',
    prompt: 'What is the difference between stack memory and heap memory during program execution?',
    subject: 'programming-languages',
    topic: 'Memory and GC',
    subtopic: 'Stack vs Heap',
    difficulty: 'beginner',
    questionType: 'comparison',
    requiredKnowledge: ['Functions', 'Variables'],
    companies: ['apple', 'qualcomm', 'intel', 'microsoft', 'bloomberg'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'The stack stores function call frames, local primitive variables, and return addresses in strict last-in, first-out order and cleans them up automatically when a function returns. The heap stores dynamically sized or long-lived objects shared across function calls and requires explicit freeing or garbage collection.',
      simpleExplanation: 'Think of the stack as a neat pile of cafeteria trays. When a function starts, you put a tray on top; when it finishes, you lift that tray straight off. The heap is a warehouse where you ask the manager for a box of any size that stays around until you explicitly tell the manager you are done.',
      technicalExplanation: 'Allocating on the stack is just moving the CPU stack pointer register by a fixed offset, taking roughly one cycle with great cache locality. Heap allocators maintain free lists or slab arenas, deal with fragmentation, and require thread synchronization. Because stack space per thread is small and bounded (often 1 to 8 MB), deep unbounded recursion triggers a stack overflow.',
      realWorldExample: 'In Go and Rust, escape analysis decides whether a small struct can safely stay on the fast stack or must escape to the heap because a caller stores a reference beyond the function return.',
      comparison: {
        labelA: 'Stack',
        labelB: 'Heap',
        rows: [
          { dimension: 'Allocation speed', optionA: 'Very fast (pointer bump)', optionB: 'Slower (allocator bookkeeping)' },
          { dimension: 'Lifetime', optionA: 'Bound to function call frame', optionB: 'Until freed or garbage collected' },
          { dimension: 'Size limit', optionA: 'Small per thread (MBs)', optionB: 'Large (up to available RAM)' },
          { dimension: 'Thread sharing', optionA: 'Private to one thread', optionB: 'Shared across threads' },
        ],
      },
      commonMistakes: [
        'Returning a pointer or reference to a local stack variable in C or C++, creating dangling undefined behavior.',
        'Assuming garbage-collected languages never leak memory (holding unused references in global maps leaks heap memory).',
      ],
      edgeCases: [
        'Recursive graph traversals on skewed trees of depth 100,000 can crash with stack overflow unless rewritten iteratively with an explicit heap stack.',
      ],
      interviewReadyAnswer: 'The stack holds short-lived function frames and local variables in LIFO order, making allocation and cleanup nearly free but bounded in size. The heap holds dynamic or shared objects whose lifetimes outlive a single call, managed manually or by a garbage collector.',
      followUps: [
        {
          question: 'What is escape analysis in compilers like Go or the JVM?',
          answer: 'Escape analysis checks whether an object reference leaves the scope of the creating function. If it never escapes, the compiler keeps the object on the stack (or in registers), avoiding heap allocation and GC pressure.',
        },
        {
          question: 'How can a language with garbage collection still leak memory?',
          answer: 'If application code keeps inserting objects into a long-lived static array, event listener list, or unbounded cache map, the garbage collector treats those objects as still reachable and never reclaims them.',
        },
      ],
      relatedLessonIds: ['processes-threads-virtual-memory'],
      relatedQuestionIds: ['pl-0002'],
      references: [],
    },
  },
  {
    id: 'pl-0002',
    slug: 'garbage-collection-mark-and-sweep',
    title: 'How Tracing Garbage Collection Works',
    prompt: 'How does a mark-and-sweep garbage collector reclaim unused memory, and why does reference counting struggle with cycles?',
    subject: 'programming-languages',
    topic: 'Memory and GC',
    subtopic: 'Garbage Collection',
    difficulty: 'intermediate',
    questionType: 'technical_explanation',
    requiredKnowledge: ['Heap memory', 'Object graphs'],
    companies: ['google', 'meta', 'microsoft', 'oracle', 'yahoo'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Mark-and-sweep starts from GC roots (stack locals, globals, CPU registers), marks every reachable object in the graph, and then sweeps away unmarked objects as free memory. Unlike simple reference counting, tracing naturally collects isolated cycles of objects that point to each other.',
      simpleExplanation: 'Reference counting gives every object a sticky note showing how many people point to it. If two objects only point at each other and nobody else points at either one, their notes stay at 1 forever even though they are unreachable. Tracing starts from your active hands and follows every string; anything not touched gets cleaned up.',
      technicalExplanation: 'Modern collectors (JVM G1/ZGC, V8 Orinoco, Go GC) combine tracing with generational collection based on the weak generational hypothesis: most objects die young. Young objects live in small nursery spaces swept frequently with copying collectors. Objects surviving several cycles get promoted to old generation, collected less often using concurrent tri-color marking to avoid long stop-the-world pauses.',
      realWorldExample: 'Java and Node.js services sometimes show periodic p99 latency spikes caused by major GC pauses when allocating thousands of short-lived JSON buffers per second inside hot API loops.',
      commonMistakes: [
        'Confusing reachability with usefulness (reachable stale cache entries are never freed by GC).',
        'Assuming garbage collection pauses are eliminated forever; heavy allocation rates still burn CPU and hurt tail latency.',
      ],
      edgeCases: [
        'Languages using reference counting (like Swift ARC or CPython) require weak references to break parent-child cycles, and CPython adds a periodic cycle detector.',
      ],
      interviewReadyAnswer: 'A tracing mark-and-sweep collector walks from active roots (stacks and globals) to mark reachable objects, then frees everything unmarked. It handles cyclic references cleanly, unlike pure reference counting. Production runtimes optimize pauses using generational spaces and concurrent marking.',
      followUps: [
        {
          question: 'What is the weak generational hypothesis?',
          answer: 'Empirically, most allocated objects (temporary strings, request DTOs, iterators) become unreachable almost immediately. Collecting a small young generation frequently recovers huge memory cheaply without scanning long-lived caches.',
        },
        {
          question: 'How do stop-the-world GC pauses affect distributed locks?',
          answer: 'If a worker holding a TTL-based distributed lock pauses for 10 seconds during GC, another worker may acquire the lock and write concurrently. Storage-enforced fencing tokens protect against this exact failure.',
        },
      ],
      relatedLessonIds: ['consensus-raft-split-brain'],
      relatedQuestionIds: ['pl-0001'],
      references: [],
    },
  },
  {
    id: 'pl-0003',
    slug: 'javascript-event-loop-microtasks-vs-macrotasks',
    title: 'Event Loop: Microtasks vs Macrotasks',
    prompt: 'In JavaScript and Node.js, why do Promise callbacks execute before `setTimeout(fn, 0)`?',
    subject: 'programming-languages',
    topic: 'Event Loops',
    subtopic: 'Microtask Queue',
    difficulty: 'intermediate',
    questionType: 'coding',
    language: 'typescript',
    requiredKnowledge: ['Promises', 'Async/await'],
    companies: ['meta', 'netflix', 'airbnb', 'stripe', 'adobe'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'After each call stack clears, the JavaScript runtime drains the entire microtask queue (resolved Promise `.then`/`.catch`/await continuations) before moving on to the next macrotask such as `setTimeout` or I/O callbacks.',
      simpleExplanation: 'Think of the call stack as your current task, microtasks as urgent follow-up notes you finish before leaving your desk, and macrotasks (`setTimeout`) as the next calendar appointment. Even a timer set to 0 milliseconds must wait until all urgent follow-ups finish.',
      technicalExplanation: 'Single-threaded JS runtimes run an event loop cycle: execute one synchronous script or macrotask until the call stack empties, then drain every queued microtask (including new microtasks enqueued during that drain), then allow browser paint or poll the next macrotask phase in Node.js (libuv timers, pending callbacks, poll, check).',
      realWorldExample: 'Accidentally chaining infinite recursive resolved Promises starves timers, network callbacks, and browser rendering completely, freezing the UI even though the CPU stays busy.',
      codeExample: {
        language: 'typescript',
        title: 'Execution order trace',
        code: `console.log('1: sync start');

setTimeout(() => console.log('4: setTimeout macrotask'), 0);

Promise.resolve().then(() => {
  console.log('3: promise microtask');
});

console.log('2: sync end');`,
        expectedOutput: `1: sync start
2: sync end
3: promise microtask
4: setTimeout macrotask`,
        explanation: 'Synchronous logs run first, followed immediately by the drained microtask queue (Promise), and finally the macrotask timer callback.',
        complexity: 'Time: O(1) scheduling overhead per callback.',
        edgeCases: ['In Node.js, `process.nextTick` runs in an even earlier queue before Promise microtasks.'],
      },
      commonMistakes: [
        'Thinking `setTimeout(fn, 0)` runs immediately or in parallel on a separate thread.',
        'Running heavy synchronous loops (like sorting 5 million items or regex backtracking) on the event loop thread, starving every incoming HTTP request.',
      ],
      edgeCases: [
        'In Node.js, an HTTP server running `async` handlers still blocks completely if a single handler executes synchronous CPU-heavy hashing (`crypto.pbkdf2Sync`). Always use async worker-pool variants.',
      ],
      interviewReadyAnswer: 'JavaScript executes synchronous code first, then completely drains the microtask queue (Promises and `await` continuations) before picking the next macrotask like `setTimeout` or an I/O event. Therefore a resolved Promise always beats `setTimeout(fn, 0)`.',
      followUps: [
        {
          question: 'What happens if you run a CPU-heavy image resize inside an Express route handler?',
          answer: 'Because the main event loop thread cannot process timers, I/O, or other requests until that synchronous function returns, every other user stalls. Offload CPU-heavy work to worker threads or a background job queue.',
        },
        {
          question: 'Does `async/await` make JavaScript multithreaded?',
          answer: 'No. `async/await` is syntax over Promises that pauses a single function cleanly and yields control back to the event loop while the OS or thread pool handles underlying I/O.',
        },
      ],
      relatedLessonIds: [],
      relatedQuestionIds: ['os-0006'],
      references: [],
    },
  },
];
