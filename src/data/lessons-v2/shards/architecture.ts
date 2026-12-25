import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const ARCHITECTURE_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-008',
    domainId: 'DOM-02',
    courseId: 'CRS-02',
    moduleId: 'MOD-02-01',
    lessonType: 'programming',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-007'],
    relatedLessonIds: ['LES-016', 'LES-017'],
    prevLessonId: 'LES-007',
    nextLessonId: 'LES-009',
    tags: ['assembly', 'stack-frame', 'calling-convention', 'registers'],
    title: 'Assembly Fundamentals, Calling Conventions and Stack Frames',
    summary:
      'Read basic function prologues, argument registers, return addresses, and stack-frame teardown to understand stack traces, debugging, and recursion overflow.',
    outcomePreview:
      'You will trace how nested function calls push and pop stack frames and explain how a calling convention prevents register clobbering.',
    whyItMatters:
      'Whenever a crash prints a stack trace or a debugger inspects local variables, you are looking directly at stack frames created by calling conventions. Knowing this turns segfaults and stack overflows into concrete memory pictures.',
    learningObjectives: [
      'Identify the roles of the stack pointer (SP), frame/base pointer (FP), return address, and callee-saved registers.',
      'Trace push/pop frame growth during nested function calls.',
      'Explain why an infinite recursion exhausts stack space with zero heap allocations.',
    ],
    prerequisiteReview: [
      { concept: 'CPU Registers & PC', recap: 'The CPU runs instructions addressed by PC using tiny fast registers.', lessonId: 'LES-007' },
    ],
    coreExplanation: {
      intuition:
        'A stack frame is like a sticky note placed on top of a pile every time you start a sub-task. You write down where you were on the previous task (return address) plus your local scratch numbers. When you finish, you lift off the top note and resume the exact line underneath.',
      definition:
        'Assembly language gives human-readable mnemonics (MOV, ADD, CALL, RET) for binary machine opcodes. A calling convention (ABI rule) specifies which registers pass arguments, which register holds the return value, and which side must save registers across calls.',
      keyTerms: [
        { term: 'Stack Frame', meaning: 'Slice of stack memory owned by one active function call (locals, saved regs, return address).' },
        { term: 'Stack Pointer (SP)', meaning: 'Register pointing to the current top of the call stack (grows downward on x86-64/ARM64).' },
        { term: 'Calling Convention', meaning: 'Agreed ABI contract so separately compiled functions can call each other safely.' },
        { term: 'Return Address', meaning: 'Address of the instruction immediately after CALL so RET resumes properly.' },
      ],
      mechanics: [
        'On x86-64 System V ABI (Linux/macOS), the first 6 integer arguments travel in registers (rdi, rsi, rdx, rcx, r8, r9) before spilling onto the stack.',
        'CALL pushes the return address (or saves it into the Link Register LR on ARM64) and jumps PC to the callee.',
        'Stack memory is typically fixed per thread (1 to 8 MB), so deep call chains hit the guard page and crash immediately.',
      ],
      internalSteps: [
        'Caller places arguments in ABI registers and executes CALL target.',
        'Prologue saves caller frame pointer/return address and subtracts local frame size from SP.',
        'Function executes body using registers and frame-offset locals.',
        'Epilogue restores SP and saved registers, puts result in return register, and executes RET.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les008-frames',
        kind: 'memory',
        title: 'Call stack growing downward: main() -> calc() -> add()',
        caption: 'Each nested call reserves a fresh frame below the caller frame.',
        explanation: 'When add() returns, SP jumps back up to calc(), instantly freeing add() local variables with zero garbage collection.',
        items: [
          { label: 'High Addr: main()', detail: 'locals + saved regs', tone: 'default' },
          { label: 'Mid Addr: calc()', detail: 'ret addr -> main + locals', tone: 'accent' },
          { label: 'Low Addr (SP): add()', detail: 'ret addr -> calc + x,y', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Estimating recursion depth before stack overflow',
        scenario: 'A thread has an 8 MB stack and a recursive function allocates 1 KB per frame (locals, buffers, saved regs).',
        steps: [
          'Available stack bytes = 8 * 1,024 = 8,192 KB.',
          'Maximum safe frame count = 8,192 / 1 = ~8,000 nested calls (slightly less with guard/runtime frames).',
          'Passing a 20,000-element chain into that recursive function triggers stack overflow even with gigabytes of free RAM.',
        ],
        conclusion: 'Frame size multiplied by call depth directly determines stack exhaustion.',
      },
    ],
    codeExamples: [
      {
        title: 'Simulating push/pop stack frames with saved return addresses',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const stack = [];
function enter(fn, returnTo, locals) {
  stack.push({ fn, returnTo, locals });
  console.log('CALL', fn, '| depth:', stack.length);
}
function leave() {
  const frame = stack.pop();
  console.log('RET ', frame.fn, '-> resume', frame.returnTo, '| depth:', stack.length);
}

enter('main', 'OS', { a: 4 });
enter('doubleIt', 'main:line12', { n: 4 });
leave();
leave();`,
        explanation: [
          'Each frame stores its return location and local variables independently.',
          'LIFO pop restores the exact caller frame when leaving.',
        ],
        expectedOutput: `CALL main | depth: 1
CALL doubleIt | depth: 2
RET  doubleIt -> resume main:line12 | depth: 1
RET  main -> resume OS | depth: 0`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Stack frame layout explains debuggers, error stacks, and low-level security defenses.',
      realSystems: [
        { system: 'Debuggers & Profilers', howUsed: 'Walk saved frame pointers upward to print human-readable stack traces during crashes or flamegraph sampling.' },
        { system: 'Stack Canaries (Security)', howUsed: 'Compilers place a secret canary value next to the return address to detect buffer overflows before RET executes.' },
      ],
    },
    tradeoffs: {
      benefits: ['Stack allocation is literally one integer subtraction on SP: blazing fast and automatically freed.'],
      costsAndLimits: ['Fixed small size per thread; pointers to dead stack locals become dangerous dangling references after return.'],
      whenToUse: ['Short-lived local scalars and bounded call chains.'],
      whenNotToUse: ['Never allocate giant multi-megabyte buffers or unbounded arrays on the call stack.'],
      alternatives: [
        { option: 'Register args', strengths: 'Zero memory traffic', weaknesses: 'Limited count (e.g., 6 int regs)', bestFor: 'Small fast functions' },
        { option: 'Stack frame locals', strengths: 'Fast LIFO cleanup', weaknesses: 'Bounded total depth', bestFor: 'Normal function state' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Returning a pointer to a local stack variable in C/C++.',
        whyItHappens: 'The frame gets reclaimed as soon as RET runs, so the next call overwrites that memory.',
        howToAvoid: 'Return by value or allocate on the heap with clear ownership.',
      },
      {
        mistake: 'Confusing stack overflow with heap Out-Of-Memory.',
        whyItHappens: 'Both mention memory exhaustion.',
        howToAvoid: 'Stack overflow comes from call depth/large stack buffers; heap OOM comes from retained allocations.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does returning a local stack pointer in C produce undefined behavior?',
        options: [
          'CPUs cannot return addresses',
          'That stack frame is popped and reused by subsequent function calls immediately after return',
          'Pointers cannot point to integers',
          'Garbage collection deletes it',
        ],
        correctIndex: 1,
        explanation: 'Once a function returns, its frame memory is considered free and gets overwritten by future calls.',
      },
      {
        id: 'q2',
        question: 'What is the purpose of a calling convention (ABI)?',
        options: [
          'Formatting indentation in source files',
          'Standardizing argument registers, return slots, and saved registers across function calls',
          'Encrypting source code',
          'Compressing disk files',
        ],
        correctIndex: 1,
        explanation: 'Consistent ABI rules let independently compiled modules and OS libraries invoke one another safely.',
      },
    ],
    exercises: [
      {
        id: 'ex-les008-1',
        title: 'Calculate stack budget for a worker thread',
        prompt: 'A thread pool spawns 500 threads, each reserving a 2 MB stack address space. Compare max stack reservation vs a single recursive function using 4 KB/frame.',
        requirements: ['Compute total thread stack reservation.', 'Estimate max safe recursion depth per thread.'],
        hints: ['2,048 KB / 4 KB = 512 frames.'],
        evaluationCriteria: ['Accurate MB and frame counts.'],
        solution: '500 * 2 MB = 1,000 MB (~1 GB virtual stack reservation across threads). At 4 KB/frame, each thread supports at most ~500 nested frames before risking overflow.',
      },
    ],
    interviewConnection: {
      summary: 'Frequently underlies C/systems debugging, stack vs heap questions, and security buffer-overflow checks.',
      qbankSubjects: ['cs-architecture', 'operating-systems'],
      commonPrompts: ['What lives inside a stack frame?', 'How does a buffer overflow overwrite a return address?'],
      followUps: ['How do stack canaries mitigate return-address hijacking?'],
    },
    furtherLearning: [
      { title: 'Pipelining, Hazards and Branch Prediction', reason: 'See how CPUs overlap multiple instructions simultaneously.', lessonId: 'LES-009' },
      { title: 'Pointers, References, Stack vs Heap and Garbage Collection Basics', reason: 'Connect stack frames directly to high-level language memory.', lessonId: 'LES-016' },
    ],
    references: [
      { title: 'System V AMD64 ABI Specification', url: 'https://refspecs.linuxbase.org/elf/x86_64-abi-0.99.pdf', kind: 'standard', note: 'Official calling convention used by Linux and macOS x86-64.' },
      { title: 'ARM64 Procedure Call Standard', url: 'https://github.com/ARM-software/abi-aa', kind: 'standard', note: 'Official register and calling rules for ARM64 systems.' },
    ],
  },
  {
    id: 'LES-009',
    domainId: 'DOM-02',
    courseId: 'CRS-02',
    moduleId: 'MOD-02-01',
    lessonType: 'conceptual',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-007'],
    relatedLessonIds: ['LES-010', 'LES-012'],
    prevLessonId: 'LES-008',
    nextLessonId: 'LES-010',
    tags: ['pipelining', 'hazards', 'branch-prediction', 'ipc', 'out-of-order'],
    title: 'Pipelining, Hazards and Branch Prediction',
    summary:
      'Discover how modern CPUs overlap instruction stages like a factory assembly line, why hazards introduce bubbles, and why predictable branches run dramatically faster.',
    outcomePreview:
      'You will explain the difference between latency and throughput and diagnose why sorted vs random data impacts tight branch-heavy loops.',
    whyItMatters:
      'A single modern CPU core can retire multiple instructions per clock cycle only if its pipeline stays full. Unpredictable if-statements flush 10 to 20 cycles of in-flight work on every misprediction.',
    learningObjectives: [
      'Distinguish single-instruction latency from steady-state pipeline throughput.',
      'Identify structural, data, and control hazards in a 5-stage pipeline.',
      'Explain how branch predictors keep pipelines fed and why mispredictions incur flush penalties.',
    ],
    prerequisiteReview: [
      { concept: '5-Stage Instruction Cycle', recap: 'Instructions pass through Fetch, Decode, Execute, Memory, and Write-back.', lessonId: 'LES-007' },
    ],
    coreExplanation: {
      intuition:
        'Pipelining is like doing laundry with one washer and one dryer. Washing + drying one load still takes 90 minutes (latency). Starting load #2 inside the washer while load #1 dries doubles the loads finished per hour (throughput).',
      definition:
        'Instruction pipelining overlaps execution stages of sequential instructions inside one core. Hazards (structural resource clashes, read-after-write data dependencies, or control branches) force stalls or speculative flushes. Branch predictors guess conditional jump outcomes ahead of time to avoid stalling Fetch.',
      keyTerms: [
        { term: 'IPC (Instructions Per Cycle)', meaning: 'Average completed instructions per clock tick (superscalar cores exceed 1 IPC).' },
        { term: 'Data Hazard', meaning: 'Instruction B needs the register result that Instruction A has not written back yet (solved via forwarding).' },
        { term: 'Branch Misprediction', meaning: 'Speculative guess was wrong; CPU discards in-flight pipeline work (~10 to 20 cycles wasted).' },
      ],
      mechanics: [
        'Without pipelining: 5 stages * 1 cycle = 5 cycles per instruction (0.2 IPC). With an ideal 5-stage pipeline: 1 instruction completes per cycle (1.0 IPC).',
        'Out-of-order execution dynamically runs independent instructions ahead while waiting on a stalled instruction or slow RAM read.',
        'If an array holds random unsorted values, `if (x > 128)` succeeds ~50% randomly, confusing the branch predictor; sorting the array makes outcomes long runs of false then true (~99% predicted!).',
      ],
      internalSteps: [
        'Fetch guesses next PC via Branch Target Buffer / predictor.',
        'Multiple instructions move concurrently through Decode, Execute, Memory, Write-back.',
        'Forwarding wires route ALU outputs straight to the next instruction without waiting for Write-back.',
        'If branch resolves opposite to prediction, squash wrong speculative instructions and redirect PC.',
      ],
      formulasOrRules: ['Illustrative speedup (ideal 5-stage): throughput rises up to 5x, single-instruction latency stays >= 5 stages.'],
    },
    diagrams: [
      {
        id: 'diag-les009-pipe',
        kind: 'flowchart',
        title: 'Overlapped instruction pipeline',
        caption: 'Cycle 3 runs Decode on Inst 2 while Inst 1 executes and Inst 3 fetches.',
        explanation: 'Throughput approaches 1 instruction per cycle only when branches predict correctly and data dependencies forward cleanly.',
        items: [
          { label: 'Inst 1: Execute', detail: 'ALU stage', tone: 'ok' },
          { label: 'Inst 2: Decode', detail: 'Wait? Forwarded!', tone: 'accent' },
          { label: 'Inst 3: Fetch', detail: 'Predicted PC', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Calculating pipeline cycles for 100 independent instructions',
        scenario: 'Compare non-pipelined vs ideal 5-stage pipelined execution (no hazards, 1 cycle per stage).',
        steps: [
          'Non-pipelined: 100 * 5 = 500 cycles.',
          'Ideal 5-stage pipeline: 4 cycles to fill + 100 completions = 104 cycles.',
          'Speedup = 500 / 104 ≈ 4.81x (approaching 5x for huge instruction counts).',
        ],
        conclusion: 'Pipelining improves throughput dramatically while leaving single-instruction latency unchanged.',
      },
    ],
    codeExamples: [
      {
        title: 'Branchless arithmetic alternative vs branch-heavy conditional',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `// Branchy version: predictor must guess each element >= 128
function sumBranchy(arr) {
  let total = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] >= 128) total += arr[i];
  }
  return total;
}

// Branchless expression (illustrative pattern used by C/Rust compilers -> cmov)
function sumBranchless(arr) {
  let total = 0;
  for (let i = 0; i < arr.length; i++) {
    total += arr[i] >= 128 ? arr[i] : 0;
  }
  return total;
}

const data = [10, 200, 50, 250];
console.log('branchy:', sumBranchy(data), 'branchless-style:', sumBranchless(data));`,
        explanation: [
          'On native AOT compilers (C/Rust/Go), conditional moves (cmov) or bitmasks eliminate branch flushes on unpredictable data.',
          'In JS/V8, exact machine code depends on JIT heuristics; both functions return the identical sum 450.',
        ],
        expectedOutput: `branchy: 450 branchless-style: 450`,
        executionVerified: true,
        complexity: { time: 'O(n)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Pipeline awareness explains high-frequency trading, analytical databases, and compiler flags.',
      realSystems: [
        { system: 'OLAP Vectorized Engines (DuckDB / ClickHouse)', howUsed: 'Process tight branch-free column batches to avoid misprediction stalls across millions of rows.' },
        { system: 'Compilers (GCC/LLVM likely/unlikely)', howUsed: 'Arrange hot fall-through blocks first so static/dynamic branch predictors stay warm.' },
      ],
    },
    tradeoffs: {
      benefits: ['Massive single-core throughput gains without exploding heat via higher clock speed alone.'],
      costsAndLimits: ['Deep pipelines hurt worse on unpredictable branches; speculative execution introduced side-channel risks (Spectre class).'],
      whenToUse: ['Optimize branch predictability only inside verified hot loops (after profiling).'],
      whenNotToUse: ['Do not obscure normal business logic with tricky bit-twiddling branchless hacks.'],
      alternatives: [
        { option: 'Simple if/else', strengths: 'Readable, well-predicted if skewed', weaknesses: 'Mispredicts on random 50/50 data', bestFor: 'Default app code' },
        { option: 'Branchless / cmov', strengths: 'Constant predictable latency', weaknesses: 'Harder to read, evaluates both sides', bestFor: 'Hot analytics / crypto loops' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Claiming pipelining reduces individual instruction latency.',
        whyItHappens: 'Mixing up latency (start-to-finish for 1 item) with throughput (items per second).',
        howToAvoid: 'Remember: washing + drying 1 load takes the same time; pipelining finishes MORE loads per hour.',
      },
      {
        mistake: 'Sorting giant datasets blindly just to speed up one tiny loop.',
        whyItHappens: 'Sorting costs O(n log n), which easily exceeds saved branch cycles unless reused.',
        howToAvoid: 'Measure end-to-end runtime before optimizing branches.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the primary effect of adding a 5-stage pipeline to a CPU core?',
        options: [
          'Makes one single instruction finish 5x faster end-to-end',
          'Increases overall instruction throughput by overlapping stages of multiple instructions',
          'Removes the need for RAM',
          'Prevents integer overflow',
        ],
        correctIndex: 1,
        explanation: 'Pipelining keeps all stages busy simultaneously, raising throughput (IPC) while individual instruction latency stays roughly constant (or slightly higher from latch overhead).',
      },
      {
        id: 'q2',
        question: 'Why does a branch inside a loop over random numbers run slower than over sorted numbers?',
        options: [
          'Random numbers take more bytes',
          'Random 50/50 outcomes cause frequent branch mispredictions and pipeline flushes',
          'Sorting deletes half the loop',
          'RAM slows down for unsorted ints',
        ],
        correctIndex: 1,
        explanation: 'Predictors easily learn long true/false runs in sorted data, keeping the pipeline full.',
      },
    ],
    exercises: [
      {
        id: 'ex-les009-1',
        title: 'Identify the hazard type',
        prompt: 'Classify each situation as Structural, Data, or Control hazard: (1) Inst B reads R1 computed by Inst A still in Execute, (2) Branch target unknown during Fetch, (3) Two instructions need the sole memory port simultaneously.',
        requirements: ['Label all 3 and name one hardware mitigation per hazard.'],
        hints: ['Forwarding fixes data; predictor fixes control; split L1i/L1d fixes memory structural clash.'],
        evaluationCriteria: ['Accurate hazard label and real mitigation.'],
        solution: '1) Data hazard (mitigated by operand forwarding).\n2) Control hazard (mitigated by branch prediction).\n3) Structural hazard (mitigated by separate L1i/L1d caches / duplicated units).',
      },
    ],
    interviewConnection: {
      summary: 'Distinguishes deep systems candidates when discussing latency vs throughput and hot-loop performance.',
      qbankSubjects: ['cs-architecture'],
      commonPrompts: ['Explain why sorting an array can make a branch-heavy loop faster.', 'Latency vs throughput in pipelining?'],
      followUps: ['What hardware class of vulnerability emerged from speculative execution? (Spectre)'],
    },
    furtherLearning: [
      { title: 'L1/L2/L3 Cache Hierarchy, Cache Lines and False Sharing', reason: 'See the other major reason pipelines stall: cache misses.', lessonId: 'LES-010' },
      { title: 'Multicore Processors, SIMD and GPU Architecture Fundamentals', reason: 'Scale parallelism across multiple cores and vector lanes.', lessonId: 'LES-012' },
    ],
    references: [
      { title: 'Stack Overflow Classic: Why is processing a sorted array faster?', url: 'https://stackoverflow.com/questions/11227809/why-is-processing-a-sorted-array-faster-than-processing-an-unsorted-array', kind: 'guide', note: 'Famous worked explanation of branch prediction intuition.' },
      { title: 'Computer Architecture: A Quantitative Approach', url: 'https://www.elsevier.com/books-and-journals/book-companion/9780128119051', kind: 'book', note: 'Graduate textbook covering pipelining, hazards, and OoO execution.' },
    ],
  },
  {
    id: 'LES-010',
    domainId: 'DOM-02',
    courseId: 'CRS-02',
    moduleId: 'MOD-02-02',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-007'],
    relatedLessonIds: ['LES-011', 'LES-026', 'LES-040'],
    prevLessonId: 'LES-009',
    nextLessonId: 'LES-011',
    tags: ['cache', 'cache-line', 'locality', 'false-sharing', 'numa', 'l1-l2-l3'],
    title: 'L1/L2/L3 Cache Hierarchy, Cache Lines and False Sharing',
    summary:
      'Learn how 64-byte cache lines, temporal/spatial locality, and cache coherence govern real software speed, and why two threads updating adjacent counters fight each other.',
    outcomePreview:
      'You will explain why row-major traversal beats column-major traversal and fix multi-threaded false sharing cleanly.',
    whyItMatters:
      'Modern CPU cores spend more time waiting on DRAM than computing arithmetic. Data layout decisions (arrays vs linked lists, struct padding) routinely produce 5x to 20x speedups without changing Big O complexity.',
    learningObjectives: [
      'Contrast temporal locality (reusing same value) with spatial locality (reading nearby bytes).',
      'Explain why CPUs fetch 64-byte cache lines rather than individual bytes.',
      'Diagnose false sharing when independent counters sit inside the same cache line across two cores.',
    ],
    prerequisiteReview: [
      { concept: 'RAM vs Cache Latency', recap: 'L1 responds in ~1 ns while DRAM takes ~100 ns.', lessonId: 'LES-001' },
    ],
    coreExplanation: {
      intuition:
        'Reading RAM is like driving to the grocery store: you never drive all that way for one single grape; you buy a full bag (64-byte cache line). If your next step uses the grape right next to it (spatial locality), it is already on your table.',
      definition:
        'CPU caches (private L1/L2 per core, shared L3) store recently accessed 64-byte cache lines in fast SRAM. Coherence protocols (like MESI) keep multiple cores consistent. False sharing occurs when two cores modify DIFFERENT variables that happen to share the SAME 64-byte cache line, forcing constant invalidation ping-pong.',
      keyTerms: [
        { term: 'Cache Line', meaning: 'Fixed 64-byte block (typical x86/ARM server line) transferred together between RAM and caches.' },
        { term: 'Spatial Locality', meaning: 'Accessing address X makes accessing nearby X+1..X+7 very likely.' },
        { term: 'False Sharing', meaning: 'Two threads write separate fields sharing one 64-byte line, causing coherence stalls.' },
        { term: 'NUMA', meaning: 'Multi-socket server memory where local RAM socket is faster than crossing to a remote socket.' },
      ],
      mechanics: [
        'Row-major traversal of a 2D matrix walks contiguous bytes -> 1 cache miss serves 8 float64 numbers (87.5% hit rate on reads).',
        'Column-major traversal strides across full rows -> almost every single read triggers a fresh DRAM fetch (~100 ns stall).',
        'Padding hot per-thread counters to 64-byte boundaries (alignas(64)) puts each counter on its own cache line, eliminating false sharing.',
      ],
      internalSteps: [
        'Core 0 requests byte at 0x1000 -> checks L1d -> L2 -> L3 -> fetches aligned 64-byte line 0x1000..0x103F from DRAM.',
        'Core 1 writes variable at 0x1004 -> MESI coherence invalidates Core 0 copy of the entire 0x1000..0x103F line.',
        'Core 0 writes 0x1000 -> must re-fetch updated line from Core 1 across interconnect (cache ping-pong!).',
      ],
      formulasOrRules: ['64-byte cache line fits 16 int32s or 8 float64s.'],
    },
    diagrams: [
      {
        id: 'diag-les010-false',
        kind: 'memory',
        title: 'False sharing inside one shared 64-byte cache line',
        caption: 'Core 0 writes counterA while Core 1 writes counterB, yet both invalidate the entire line.',
        explanation: 'Separating hot writable fields by 64 bytes (or using thread-local accumulators merged once at the end) eliminates contention completely.',
        items: [
          { label: '0x00..0x07: counterA', detail: 'Core 0 writes', tone: 'danger' },
          { label: '0x08..0x0F: counterB', detail: 'Core 1 writes (SAME line!)', tone: 'danger' },
          { label: 'Fix: pad 56 bytes', detail: 'Push counterB to next 64B line', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Cache misses on row-major vs column-major 1024x1024 int32 matrix',
        scenario: 'Each row holds 1,024 4-byte ints = 4,096 bytes. Cache line = 64 bytes (16 ints).',
        steps: [
          'Row-major (i outer, j inner): reads adjacent ints -> 1,048,576 / 16 = 65,536 cache misses.',
          'Column-major (j outer, i inner): jumps 4,096 bytes per step -> nearly 1,048,576 cache misses if matrix exceeds cache.',
          'Same exact Big O (O(N^2)), yet roughly 16x fewer cache-line transfers.',
        ],
        conclusion: 'Identical Big O code can differ massively in real speed because of memory access patterns.',
      },
    ],
    codeExamples: [
      {
        title: 'Simulating 64-byte cache-line miss count (row vs column traversal)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function countLineLoads(rows, cols, rowMajor) {
  const bytesPerInt = 4;
  const lineSize = 64;
  let lastLine = -1;
  let loads = 0;
  for (let a = 0; a < (rowMajor ? rows : cols); a++) {
    for (let b = 0; b < (rowMajor ? cols : rows); b++) {
      const r = rowMajor ? a : b;
      const c = rowMajor ? b : a;
      const line = Math.floor(((r * cols + c) * bytesPerInt) / lineSize);
      if (line !== lastLine) { loads += 1; lastLine = line; }
    }
  }
  return loads;
}

console.log('row-major line loads:', countLineLoads(256, 256, true));
console.log('col-major line loads:', countLineLoads(256, 256, false));`,
        explanation: [
          'Simulates tracking only the most recent 64-byte cache line loaded.',
          'Notice row-major fetches exactly 1/16 as many cache lines (4,096 vs 65,536).',
        ],
        expectedOutput: `row-major line loads: 4096
col-major line loads: 65536`,
        executionVerified: true,
        complexity: { time: 'O(rows * cols)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Cache hierarchy awareness drives game engines, databases, and high-throughput Java/Go/Rust servers.',
      realSystems: [
        { system: 'Ring Buffers & LMAX Disruptor', howUsed: 'Pad sequence counters with 64-byte spacing so producer and consumer cores never false-share.' },
        { system: 'Columnar Analytics (Parquet / Arrow)', howUsed: 'Pack values of one column contiguously to maximize CPU cache line utilization.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero algorithmic rewrite needed to achieve huge real-world speedups on hot loops.'],
      costsAndLimits: ['64-byte padding increases struct RAM slightly if overused on millions of tiny cold objects.'],
      whenToUse: ['Hot multi-threaded counters, tight numeric loops, contiguous collections.'],
      whenNotToUse: ['Do not pad cold config objects or rare read-only structs.'],
      alternatives: [
        { option: 'Thread-local counters', strengths: 'Zero coherence traffic inside loop', weaknesses: 'Final merge step at end', bestFor: 'Parallel aggregation' },
        { option: 'Cache-line padding', strengths: 'Simple shared struct layout', weaknesses: 'Extra 56 bytes/counter', bestFor: 'Long-lived producer/consumer indices' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Assuming multi-threading always scales linearly when threads touch an array of adjacent counters.',
        whyItHappens: 'Adjacent counters fall inside the same 64-byte cache line (false sharing).',
        howToAvoid: 'Accumulate into local variables inside the loop, writing back once at the end.',
      },
      {
        mistake: 'Using linked lists blindly for performance-critical loops.',
        whyItHappens: 'Focusing only on Big O without accounting for ~100 ns cache misses per pointer hop.',
        howToAvoid: 'Prefer contiguous arrays/vectors unless pointer splicing truly dominates.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What causes false sharing in a multicore program?',
        options: [
          'Two threads reading the exact same constant',
          'Two threads modifying DIFFERENT variables that share the same 64-byte cache line',
          'Running on a single core',
          'Using too much disk space',
        ],
        correctIndex: 1,
        explanation: 'Cache coherence operates per cache line (typically 64 bytes), so unrelated writes inside the same line still invalidate each other.',
      },
      {
        id: 'q2',
        question: 'How many 4-byte int32 elements fit inside one typical 64-byte cache line?',
        options: ['4', '8', '16', '64'],
        correctIndex: 2,
        explanation: '64 bytes / 4 bytes per int32 = 16 adjacent integers loaded in one fetch.',
      },
    ],
    exercises: [
      {
        id: 'ex-les010-1',
        title: 'Fix false sharing in a parallel counter array',
        prompt: 'Four worker threads increment `counts[threadId]++` inside a 100M-iteration loop and run slower than 1 thread. Give two clean fixes.',
        requirements: ['Fix 1: eliminate writes inside the loop.', 'Fix 2: separate memory layout.'],
        hints: ['Local variable vs 64-byte spacing.'],
        evaluationCriteria: ['Both fixes remove cross-core cache line invalidation.'],
        solution: 'Fix 1 (best): Increment a local variable `let local = 0;` inside the loop, write `counts[id] = local` once at exit.\nFix 2: Pad each slot to 64 bytes (e.g., 16 int32 stride) so each thread owns its own cache line.',
      },
    ],
    interviewConnection: {
      summary: 'Strong signal question separating surface coders from performance-aware systems engineers.',
      qbankSubjects: ['cs-architecture', 'operating-systems'],
      commonPrompts: ['Explain false sharing and how to fix it.', 'Why is row-major faster than column-major traversal?'],
      followUps: ['How does NUMA change latency on dual-socket servers?'],
    },
    furtherLearning: [
      { title: 'Interrupts, DMA, Storage Devices (NVMe/SSD/HDD) and I/O Latency', reason: 'Move past RAM to understand how disk and network transfers avoid stalling the CPU.', lessonId: 'LES-011' },
      { title: 'Dynamic Arrays, Linked Lists, Stacks, Queues and Deques', reason: 'See cache locality directly inside core data structures.', lessonId: 'LES-026' },
    ],
    references: [
      { title: 'What Every Programmer Should Know About Memory (Ulrich Drepper)', url: 'https://people.freebsd.org/~lstewart/articles/cpumemory.pdf', kind: 'paper', note: 'Definitive deep dive into DRAM, CPU caches, and coherence.' },
      { title: 'Mechanical Sympathy Archive', url: 'https://mechanical-sympathy.blogspot.com/', kind: 'guide', note: 'Practical writing on cache lines and false sharing in real systems.' },
    ],
  },
  {
    id: 'LES-011',
    domainId: 'DOM-02',
    courseId: 'CRS-02',
    moduleId: 'MOD-02-02',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-010'],
    relatedLessonIds: ['LES-041', 'LES-061'],
    prevLessonId: 'LES-010',
    nextLessonId: 'LES-012',
    tags: ['interrupts', 'dma', 'nvme', 'ssd', 'hdd', 'iops', 'write-amplification'],
    title: 'Interrupts, DMA, Storage Devices (NVMe/SSD/HDD) and I/O Latency',
    summary:
      'Compare polling, interrupts, and DMA for fast I/O, and see why sequential writes beat random seeks across HDDs, SATA SSDs, and NVMe flash drives.',
    outcomePreview:
      'You will explain how DMA frees CPUs during disk/network transfers and compute practical throughput ceilings from latency and queue depth.',
    whyItMatters:
      'Database engines (WAL, LSM-Trees, Kafka) append sequentially specifically because of storage physics. Knowing IOPS, interrupts, and DMA explains why high-write services saturate disks long before hitting 100% CPU.',
    learningObjectives: [
      'Compare polling, hardware interrupts, and Direct Memory Access (DMA).',
      'Contrast HDD mechanical seek latency against SATA SSD and NVMe PCIe parallelism.',
      'Calculate maximum random IOPS given average latency and queue depth.',
    ],
    prerequisiteReview: [
      { concept: 'CPU & Storage Gap', recap: 'RAM responds in ~100 ns while NVMe takes ~100 us and HDD seeks ~5 to 10 ms.', lessonId: 'LES-001' },
    ],
    coreExplanation: {
      intuition:
        'Polling is checking your front door every 5 seconds for a delivery. An interrupt is waiting for the doorbell to ring. DMA is letting the delivery driver carry the boxes straight into your garage and ring once everything is stacked.',
      definition:
        'Hardware interrupts alert the CPU asynchronously when I/O finishes. Direct Memory Access (DMA) allows disks and network cards to copy large buffers straight into RAM without burning CPU cycles on every byte. IOPS measures random 4 KB operations completed per second.',
      keyTerms: [
        { term: 'Interrupt', meaning: 'Electrical signal causing the CPU to pause user code and run a short kernel handler.' },
        { term: 'DMA', meaning: 'Controller transfer moving bytes directly between device and RAM, freeing CPU cores.' },
        { term: 'IOPS', meaning: 'Input/Output Operations Per Second (typically random 4 KB reads or writes).' },
        { term: 'Write Amplification', meaning: 'SSDs must erase whole large blocks (e.g., MB) to overwrite a tiny 4 KB page.' },
      ],
      mechanics: [
        'At queue depth 1 (QD=1), random IOPS = 1 / latency: 10 ms HDD = 100 IOPS; 100 us NVMe = 10,000 IOPS.',
        'NVMe exposes up to 64,000 parallel queues over PCIe, letting modern SSDs reach hundreds of thousands of IOPS at higher queue depth.',
        'Appending sequentially avoids HDD arm seeks and reduces SSD garbage-collection write amplification.',
      ],
      internalSteps: [
        'Application issues write/read syscall.',
        'Kernel queues request to NVMe controller with physical RAM address.',
        'DMA transfers bytes straight between flash/NIC and RAM.',
        'Controller raises interrupt (or polled ring completion on high-speed io_uring) waking the waiting thread.',
      ],
      formulasOrRules: ['Approximate random IOPS (QD=1) = 1 / average_latency_seconds.'],
    },
    diagrams: [
      {
        id: 'diag-les011-dma',
        kind: 'architecture',
        title: 'DMA transfer bypassing CPU copy loops',
        caption: 'The CPU issues one command and resumes other work while DMA fills RAM directly.',
        explanation: 'At 10 Gbps network speed or 5 GB/s NVMe speed, copying every byte via CPU registers would saturate cores instantly without DMA.',
        items: [
          { label: 'NVMe SSD / NIC', detail: 'Reads/writes blocks', tone: 'warn' },
          { label: 'DMA Controller', detail: 'Streams via PCIe bus', tone: 'accent' },
          { label: 'RAM Buffer', detail: 'Direct landing zone', tone: 'ok' },
          { label: 'CPU Core', detail: 'Notified once when done', tone: 'default' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Why queue depth unlocks NVMe throughput',
        scenario: 'An NVMe SSD has 100 us (0.0001 s) average random read latency.',
        steps: [
          'Single-threaded sequential awaits (QD=1): 1 / 0.0001 = 10,000 IOPS max (~40 MB/s at 4 KB blocks).',
          'Submitting 32 parallel async reads (QD=32): up to ~320,000 IOPS (approaching device PCIe/controller ceiling).',
        ],
        conclusion: 'Async parallel I/O (or multiple worker threads) is essential to keep fast SSDs busy.',
      },
    ],
    codeExamples: [
      {
        title: 'Calculating theoretical IOPS and bandwidth ceilings',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function estimateIops(latencyUs, queueDepth) {
  return Math.round((1_000_000 / latencyUs) * queueDepth);
}

const hdd = estimateIops(8_000, 1);
const nvmeQd1 = estimateIops(100, 1);
const nvmeQd16 = estimateIops(100, 16);
console.log({ hdd, nvmeQd1, nvmeQd16, nvmeQd16_MBs_at_4KB: (nvmeQd16 * 4) / 1024 });`,
        explanation: [
          '1,000,000 microseconds = 1 second.',
          'Parallel queue depth multiplies IOPS until hitting the drive physical controller limit.',
        ],
        expectedOutput: `{
  hdd: 125,
  nvmeQd1: 10000,
  nvmeQd16: 160000,
  nvmeQd16_MBs_at_4KB: 625
}`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Storage physics directly explains modern database and broker architectures.',
      realSystems: [
        { system: 'Kafka & Write-Ahead Logs', howUsed: 'Batch sequential appends maximize throughput and bypass slow random disk seeks.' },
        { system: 'Linux io_uring / Polling Drivers', howUsed: 'High-rate 100 Gbps NICs switch to hybrid polling when millions of interrupts/sec would overwhelm CPU.' },
      ],
    },
    tradeoffs: {
      benefits: ['Interrupts + DMA let one CPU run thousands of concurrent requests efficiently.'],
      costsAndLimits: ['At extreme packet rates (millions/sec), interrupt overhead itself hurts latency (so high-speed NICs batch/poll).'],
      whenToUse: ['Use sequential appends and batched async I/O when saturating durable storage.'],
      whenNotToUse: ['Never treat HDD and NVMe random write costs as interchangeable when sizing database disks.'],
      alternatives: [
        { option: 'NVMe SSD', strengths: 'Low latency, huge parallel IOPS', weaknesses: 'Higher cost/GB, write amplification', bestFor: 'Hot transactional DBs' },
        { option: 'HDD', strengths: 'Very cheap per TB', weaknesses: 'Tiny random IOPS (~100)', bestFor: 'Cold backups & bulk sequential archives' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Checking only disk % free while ignoring IOPS throttling on cloud volumes.',
        whyItHappens: 'Cloud SSD tiers (like gp3/Standard) cap IOPS separately from gigabytes provisioned.',
        howToAvoid: 'Monitor disk queue depth, read/write latency, and IOPS burst credits.',
      },
      {
        mistake: 'Ignoring fsync latency when claiming 50,000 durable writes/sec on one disk.',
        whyItHappens: 'Every unbatched fsync waits for persistent commit flush.',
        howToAvoid: 'Group-commit multiple transactions inside a single sequential WAL fsync.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'How does Direct Memory Access (DMA) improve system efficiency?',
        options: [
          'It compresses files automatically',
          'It transfers bytes directly between I/O devices and RAM without the CPU copying every byte',
          'It replaces RAM with HDD',
          'It eliminates network cables',
        ],
        correctIndex: 1,
        explanation: 'DMA frees the CPU to execute other work while bulk storage or network transfers run over the PCIe bus.',
      },
      {
        id: 'q2',
        question: 'Roughly what random IOPS can a single 10 ms seek HDD deliver at queue depth 1?',
        options: ['~100 IOPS', '~10,000 IOPS', '~100,000 IOPS', '~1,000,000 IOPS'],
        correctIndex: 0,
        explanation: '1 second / 0.01 seconds = 100 random seeks per second.',
      },
    ],
    exercises: [
      {
        id: 'ex-les011-1',
        title: 'Diagnose a slow database import',
        prompt: 'A single-threaded script inserts 100,000 rows one commit at a time (each commit forces a 2 ms durable disk flush). Calculate minimum total time and explain how batching fixes it.',
        requirements: ['Compute single-row commit total seconds.', 'Calculate batched 1,000-row commit total seconds.'],
        hints: ['100,000 * 2 ms vs 100 * 2 ms.'],
        evaluationCriteria: ['Accurate 200 s vs 0.2 s comparison.'],
        solution: 'Single commits: 100,000 * 0.002 s = 200 seconds (~3.3 minutes).\nBatched 1,000 rows per transaction: 100 flushes * 0.002 s = 0.2 seconds flush wait (1,000x less fsync overhead).',
      },
    ],
    interviewConnection: {
      summary: 'Connects hardware I/O straight to database WAL group commits, LSM trees, and Kafka sequential logs.',
      qbankSubjects: ['cs-architecture', 'dbms-sql'],
      commonPrompts: ['What is DMA and why does it matter?', 'Why are sequential appends faster than random writes even on SSDs?'],
      followUps: ['What is SSD write amplification?'],
    },
    furtherLearning: [
      { title: 'Multicore Processors, SIMD and GPU Architecture Fundamentals', reason: 'Complete CRS-02 by comparing latency CPUs vs throughput GPUs.', lessonId: 'LES-012' },
      { title: 'File Systems, Inodes, File Descriptors, Journaling and fsync', reason: 'See how OS kernels manage disk durability.', lessonId: 'LES-041' },
    ],
    references: [
      { title: 'OSTEP Chapter 36: I/O Devices', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/file-devices.pdf', kind: 'book', note: 'Clear textbook walkthrough of polling, interrupts, and DMA.' },
      { title: 'NVM Express Base Specification', url: 'https://nvmexpress.org/specifications/', kind: 'standard', note: 'Official NVMe queue and PCIe protocol reference.' },
    ],
  },
  {
    id: 'LES-012',
    domainId: 'DOM-02',
    courseId: 'CRS-02',
    moduleId: 'MOD-02-02',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-010'],
    relatedLessonIds: ['LES-127', 'LES-128'],
    prevLessonId: 'LES-011',
    nextLessonId: 'LES-013',
    tags: ['multicore', 'simd', 'gpu', 'hbm', 'parallel-computing', 'ai-hardware'],
    title: 'Multicore Processors, SIMD and GPU Architecture Fundamentals',
    summary:
      'Contrast latency-optimized multicore CPUs against throughput-optimized GPUs, understand SIMD vector instructions, and learn why memory bandwidth governs AI inference.',
    outcomePreview:
      'You will pick CPU vs SIMD vs GPU accurately based on branching complexity, parallelism width, and memory bandwidth.',
    whyItMatters:
      'GPUs power modern LLMs, video encoding, and physics engines. Understanding why thousands of tiny GPU cores dominate matrix math (yet stumble on branchy HTTP parsing) prepares you directly for AI infrastructure engineering.',
    learningObjectives: [
      'Compare CPU design (large caches, branch prediction, low latency) vs GPU design (many ALUs, high HBM bandwidth, high throughput).',
      'Explain how SIMD executes one instruction across multiple data lanes simultaneously.',
      'Distinguish compute-bound workloads from memory-bandwidth-bound workloads.',
    ],
    prerequisiteReview: [
      { concept: 'Cache Hierarchy & Pipelines', recap: 'CPUs dedicate huge chip area to caches and branch prediction to keep one thread fast.', lessonId: 'LES-010' },
    ],
    coreExplanation: {
      intuition:
        'A CPU is like a few race cars: ultra-fast around tricky corners (branches, web handlers, database locks). A GPU is like a fleet of thousands of buses: each bus moves slightly slower, yet together they haul a stadium crowd (millions of pixels or matrix numbers) far faster.',
      definition:
        'Multicore CPUs place several independent general-purpose cores on one chip. SIMD (Single Instruction, Multiple Data) packs 4 to 16 numbers into one wide vector register and computes them in one instruction. GPUs devote most silicon to thousands of simple parallel ALUs fed by ultra-wide High Bandwidth Memory (HBM).',
      keyTerms: [
        { term: 'SIMD', meaning: 'Single Instruction, Multiple Data: adds 8 floats together in one cycle inside one core.' },
        { term: 'HBM (High Bandwidth Memory)', meaning: 'Stacked 3D GPU memory delivering TB/s bandwidth (far wider than standard DDR).' },
        { term: 'Compute vs Bandwidth Bound', meaning: 'Limited by math operations/sec (FLOPS) vs how fast bytes stream from memory.' },
      ],
      mechanics: [
        'LLM matrix multiplication multiplies huge weight matrices uniformly with minimal branching, saturating GPU tensor cores cleanly.',
        'Copying small data back and forth over PCIe between CPU RAM and GPU VRAM adds latency, so tiny jobs run faster on CPU.',
        'During LLM token generation (decode), reading gigabytes of weights for just 1 output token makes performance memory-bandwidth bound, not compute bound.',
      ],
      internalSteps: [
        'CPU prepares batch of uniform arrays and transfers them over PCIe to GPU VRAM.',
        'GPU schedules thousands of threads grouped into warps executing the same kernel instruction.',
        'HBM feeds matrix weights at TB/s across parallel streaming multiprocessors.',
        'Compact final result copies back to CPU RAM.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les012-cpu-gpu',
        kind: 'comparison',
        title: 'CPU vs GPU design trade-offs (conceptual)',
        caption: 'Different chip budgets solve completely different engineering bottlenecks.',
        explanation: 'Never view GPUs as "faster CPUs": GPUs win only when work decomposes into thousands of uniform parallel steps.',
        table: {
          headers: ['Trait', 'Multicore CPU', 'Modern Data-Center GPU'],
          rows: [
            ['Core count', 'Dozens of big complex cores', 'Thousands of small parallel cores'],
            ['Primary goal', 'Low single-thread latency', 'Massive batch throughput'],
            ['Branching/caches', 'Huge caches, strong predictors', 'Minimal per-thread control logic'],
            ['Best workloads', 'APIs, DB transactions, compilers', 'Matrix math, video, LLM inference'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why adding 1 user query to a GPU wastes bandwidth',
        scenario: 'An illustrative 14 GB quantized model sits on a GPU with 1 TB/s HBM bandwidth.',
        steps: [
          'Generating 1 new token for 1 user must read all ~14 GB of weights: 14 GB / 1,000 GB/s = 14 ms minimum.',
          'Batching 16 users together reads those SAME 14 GB of weights once to produce 16 tokens in nearly the same ~14 ms.',
        ],
        conclusion: 'Continuous batching turns wasted memory bandwidth into huge throughput gains.',
      },
    ],
    codeExamples: [
      {
        title: 'Vector/element-wise dot product intuition',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function dotProduct(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

const vecA = [1, 2, 3, 4];
const vecB = [5, 6, 7, 8];
// Notice every multiply a[i]*b[i] is completely independent -> ideal for SIMD/GPU!
console.log('dot product:', dotProduct(vecA, vecB));`,
        explanation: [
          'Each lane multiply a[i] * b[i] depends on zero other lanes, enabling parallel execution.',
          'Neural networks stack billions of these independent multiply-adds.',
        ],
        expectedOutput: `dot product: 70`,
        executionVerified: true,
        complexity: { time: 'O(n) scalar | O(n / lanes) parallel', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Hardware-workload matching prevents burning cloud budgets on idle GPUs or overloaded CPUs.',
      realSystems: [
        { system: 'LLM Serving (vLLM / TensorRT-LLM)', howUsed: 'Batch concurrent prompts to saturate HBM bandwidth and GPU tensor cores.' },
        { system: 'Video Transcoding & Image Processing', howUsed: 'Run identical pixel filters across millions of pixels in parallel.' },
      ],
    },
    tradeoffs: {
      benefits: ['Orders-of-magnitude throughput advantage on uniform data-parallel math.'],
      costsAndLimits: ['High purchase/cloud cost, limited VRAM capacity, PCIe transfer overhead, poor handling of divergent branches.'],
      whenToUse: ['ML training/inference, embeddings, simulations, video encoding, wide vector analytics.'],
      whenNotToUse: ['Do not run web routers, SQL transaction coordinators, or tiny single-request scripts on GPUs.'],
      alternatives: [
        { option: 'CPU + SIMD', strengths: 'Zero PCIe hop, cheap, handles branches', weaknesses: 'Lower peak FLOPS/bandwidth', bestFor: 'APIs, DBs, small models' },
        { option: 'GPU', strengths: 'Massive parallel math & HBM', weaknesses: 'Expensive, needs batching', bestFor: 'LLMs, training, graphics' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Assuming GPU FLOPS alone determine LLM token generation speed.',
        whyItHappens: 'Forgetting decode reads full model weights repeatedly from HBM.',
        howToAvoid: 'Check memory bandwidth (GB/s) and VRAM capacity alongside FLOPS.',
      },
      {
        mistake: 'Benchmarking tiny arrays on GPU and blaming slow GPU hardware.',
        whyItHappens: 'PCIe copy overhead dwarfs 1 millisecond of arithmetic.',
        howToAvoid: 'Batch large tensors on-device to amortize host-to-device transfers.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What does SIMD stand for and accomplish?',
        options: [
          'Stores Images in Main Disk',
          'Single Instruction, Multiple Data: runs one operation simultaneously across multiple packed lanes',
          'Separates Internet from Memory',
          'Stops Infinite Memory Drops',
        ],
        correctIndex: 1,
        explanation: 'SIMD applies the same arithmetic instruction across multiple elements inside wide vector registers in parallel.',
      },
      {
        id: 'q2',
        question: 'Why does generating a single LLM token for 1 user rarely saturate GPU compute cores?',
        options: [
          'GPUs cannot multiply decimals',
          'Streaming gigabytes of model weights from memory makes single-user decode memory-bandwidth bound',
          'Strings use UTF-32 on GPUs',
          'Networks block GPU math',
        ],
        correctIndex: 1,
        explanation: 'Reading the whole weight matrix once for just 1 token hits memory bandwidth limits far before math FLOPS limits.',
      },
    ],
    exercises: [
      {
        id: 'ex-les012-1',
        title: 'Choose CPU vs GPU for 4 workloads',
        prompt: 'Assign CPU or GPU and explain why: (1) HTTP auth middleware, (2) 70B LLM batched inference, (3) B+Tree SQL lock manager, (4) 4K video blur filter.',
        requirements: ['Justify using branching, parallelism uniformity, and bandwidth.'],
        hints: ['Look for millions of uniform independent operations.'],
        evaluationCriteria: ['Accurate CPU/GPU split with hardware reasoning.'],
        solution: '1) Auth middleware: CPU (branchy, tiny latency).\n2) 70B LLM batch: GPU (massive parallel matrix math + HBM).\n3) B+Tree lock manager: CPU (pointer chasing, locks, branching).\n4) 4K video filter: GPU (identical math across 8M pixels/frame).',
      },
    ],
    interviewConnection: {
      summary: 'Bridges computer architecture directly into AI infrastructure interviews.',
      qbankSubjects: ['cs-architecture', 'ai-ml-systems'],
      commonPrompts: ['Why are GPUs better than CPUs for deep learning?', 'Explain compute-bound vs memory-bandwidth-bound.'],
      followUps: ['Why does batching help LLM decode latency-per-dollar?'],
    },
    furtherLearning: [
      { title: 'Probability, Bayes Rule and the Birthday Paradox in Distributed IDs', reason: 'Build quantitative estimation skills in CRS-05.', lessonId: 'LES-023' },
      { title: 'GPU Serving, KV Cache, Continuous Batching, Quantization and Routing', reason: 'Apply GPU bandwidth math straight to LLM serving.', lessonId: 'LES-128' },
    ],
    references: [
      { title: 'NVIDIA CUDA Programming Guide (Architecture Overview)', url: 'https://docs.nvidia.com/cuda/cuda-c-programming-guide/', kind: 'doc', note: 'Official guide explaining GPU SMs, warps, and memory hierarchy.' },
      { title: 'Intel Intrinsics Guide (SIMD Reference)', url: 'https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html', kind: 'doc', note: 'Reference for SSE/AVX vector operations on x86-64 CPUs.' },
    ],
  },
];
