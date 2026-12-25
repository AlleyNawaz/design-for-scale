import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const PARADIGMS_OOP_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-044',
    domainId: 'DOM-07',
    courseId: 'CRS-10',
    moduleId: 'MOD-10-01',
    lessonType: 'programming',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-004', 'LES-014', 'LES-015', 'LES-016'],
    relatedLessonIds: ['LES-045', 'LES-046', 'LES-077'],
    prevLessonId: 'LES-043',
    nextLessonId: 'LES-045',
    tags: ['paradigms', 'oop', 'functional-programming', 'declarative', 'runtime', 'type-systems', 'gc'],
    title: 'Procedural, Object-Oriented, Functional and Declarative Paradigms',
    summary: 'Compare how C, C++, Java, Python, and JavaScript compile, type-check, and manage memory, then learn to choose or combine procedural, OOP, functional, and declarative styles.',
    outcomePreview: 'You will trace compilation stages, compare language runtimes honestly without hype, and refactor imperative loops into pure functional pipelines using Result types.',
    whyItMatters: 'Senior engineers do not treat one language or paradigm as a religion. Choosing between mutable objects, pure data pipelines, and declarative queries determines how easy a system is to reason about, test, and run concurrently.',
    learningObjectives: [
      'Trace source code through lexing, parsing, AST, semantic analysis, IR, code generation, and JIT execution.',
      'Compare C, C++, Java, Python, and JavaScript across execution model, typing, memory management, and concurrency.',
      'Refactor an imperative stateful loop into pure higher-order functions (map, filter, reduce) with explicit Result error values.',
      'Identify where object-oriented, functional, procedural, and declarative code each work best and where each hurts readability.',
    ],
    prerequisiteReview: [
      { concept: 'Compilers, Interpreters and VMs', recap: 'Translators produce machine code ahead of time, bytecode for a VM, or combine both with JIT.', lessonId: 'LES-004' },
      { concept: 'Stack, Heap and GC Basics', recap: 'Value frames live on the call stack; dynamically sized objects live on the heap.', lessonId: 'LES-016' },
    ],
    coreExplanation: {
      intuition: 'Think of a paradigm like a kitchen layout. Procedural code is a numbered recipe modifying bowls in place. OOP organizes stations around tools that guard their own ingredients. Functional code passes clean bowls along an assembly line without altering the original. Declarative code hands the chef an order ticket describing the final dish.',
      definition: 'A programming paradigm is a mental model for structuring state and computation. A runtime system executes that model through compilation, interpretation, or JIT translation, paired with a type discipline (static vs dynamic, strong vs weak) and a memory policy (manual, ownership/RAII, reference counting, or tracing garbage collection).',
      keyTerms: [
        { term: 'Abstract Syntax Tree (AST)', meaning: 'A tree structure produced by the parser representing grammar nesting before type checking or code generation.' },
        { term: 'Pure Function & Referential Transparency', meaning: 'A function that returns the same output for the same inputs with zero side effects, so any call can be replaced by its value.' },
        { term: 'Algebraic Data Type (Option / Result)', meaning: 'A tagged union forcing callers to handle missing values (None) or failures (Err) explicitly instead of crashing on null or hidden exceptions.' },
        { term: 'Just-In-Time (JIT) Compilation', meaning: 'Compiling hot bytecode paths into native machine code at runtime using observed type feedback.' },
      ],
      mechanics: [
        'Compilation pipeline: characters -> tokens (lexer) -> AST (parser) -> type-checked IR (semantic analysis) -> bytecode or native machine code -> linking/loading -> execution. Managed runtimes (JVM, V8) start fast with bytecode or interpreter frames, then JIT-compile hot loops with inline caches and deoptimization guards.',
        'Memory safety strategies: C requires manual malloc/free (risking leaks, dangling pointers, and use-after-free). C++ adds RAII deterministic destruction. Rust enforces compile-time ownership and borrowing. Java and JavaScript use tracing garbage collectors (generational mark-and-sweep). CPython mixes reference counting with a cycle detector.',
        'Functional data flow avoids shared mutable state by returning new values or persistent structures. In production backends (Node.js, JVM, Go), engineers routinely combine paradigms: declarative SQL for querying, pure functions for pricing and validation, and OOP/interfaces at service and adapter boundaries.',
      ],
      internalSteps: [
        'Tokenize raw source text into keywords, identifiers, operators, and literals.',
        'Build an AST and validate scopes, types, and definite assignments.',
        'Lower the AST to an intermediate representation (IR) for optimization passes.',
        'Emit machine code (AOT) or VM bytecode (hybrid/JIT) and run under a memory manager.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les044-pipeline',
        kind: 'flowchart',
        title: 'From source text to running machine instructions',
        caption: 'Lexing and parsing build meaning before optimization or execution begins.',
        explanation: 'AOT compilers stop at native binaries; hybrid runtimes (JVM, V8) keep an optimizer ready at runtime to specialize hot paths.',
        items: [
          { label: 'Source Text', detail: 'Characters', tone: 'default' },
          { label: 'Lexer & Parser', detail: 'Tokens -> AST', tone: 'accent' },
          { label: 'Semantic Check', detail: 'Types & scopes', tone: 'accent' },
          { label: 'IR & Optimizer', detail: 'Bytecode / SSA', tone: 'warn' },
          { label: 'Codegen / JIT', detail: 'Native CPU ops', tone: 'ok' },
        ],
      },
      {
        id: 'diag-les044-langs',
        kind: 'comparison',
        title: 'Honest comparison across five common languages',
        caption: 'No single language is universally faster or better; trade-offs live in runtime, memory, and ecosystem.',
        explanation: 'Match execution model, memory behavior, and concurrency primitives to the actual workload.',
        table: {
          headers: ['Language', 'Execution', 'Typing', 'Memory', 'Typical Strength'],
          rows: [
            ['C', 'AOT native', 'Static, weak', 'Manual (malloc/free)', 'Kernels, embedded, tiny predictable footprint'],
            ['C++', 'AOT native', 'Static, strong', 'Manual + RAII smart ptrs', 'Game engines, databases, low-latency systems'],
            ['Java', 'Bytecode + JIT (JVM)', 'Static, strong', 'Generational tracing GC', 'Enterprise backends, Kafka/Flink ecosystem'],
            ['Python', 'Bytecode VM (CPython)', 'Dynamic, strong', 'Refcount + cycle GC', 'Data/ML glue, scripting, fast prototyping'],
            ['JavaScript', 'Bytecode + JIT (V8)', 'Dynamic, weak', 'Generational tracing GC', 'Browsers, full-stack I/O APIs (event loop)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Converting an imperative checkout loop to a functional Result pipeline',
        scenario: 'A legacy function mutates a global total variable, ignores negative quantities silently, and throws raw strings on bad discounts.',
        steps: [
          'Step 1: Replace the mutable outer total with filter (valid active items), map (compute line cents in integers), and reduce (sum).',
          'Step 2: Represent discount parsing with an explicit { ok: true, value } or { ok: false, error } Result object instead of throwing unexpected strings.',
          'Step 3: Keep database writes and logging outside the calculation core so unit tests need zero mocks or network calls.',
        ],
        conclusion: 'Pure calculation + explicit Result errors make every edge case deterministic, repeatable, and safe to execute concurrently.',
      },
    ],
    codeExamples: [
      {
        title: 'Pure functional pipeline with explicit Result ADT (no hidden mutation)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const ok = (value) => ({ ok: true, value });
const err = (error) => ({ ok: false, error });

const parseDiscountPct = (raw) => {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > 50) {
    return err('Discount must be between 0 and 50');
  }
  return ok(n);
};

const calculateTotalCents = (items, discountRaw) => {
  const parsed = parseDiscountPct(discountRaw);
  if (!parsed.ok) return parsed;

  const subtotal = items
    .filter((item) => item.qty > 0 && item.unitCents >= 0)
    .map((item) => item.qty * item.unitCents)
    .reduce((sum, line) => sum + line, 0);

  const discount = Math.round((subtotal * parsed.value) / 100);
  return ok({ subtotal, discount, total: subtotal - discount });
};

const cart = [
  { sku: 'BOOK', qty: 2, unitCents: 1500 },
  { sku: 'BAD', qty: -1, unitCents: 900 },
  { sku: 'PEN', qty: 3, unitCents: 200 },
];

console.log('valid:', JSON.stringify(calculateTotalCents(cart, '10')));
console.log('invalid:', JSON.stringify(calculateTotalCents(cart, '80')));
console.log('original cart intact:', cart.length);`,
        explanation: [
          'parseDiscountPct returns a tagged Result union instead of throwing, forcing the caller to inspect parsed.ok before reading parsed.value.',
          'filter -> map -> reduce creates zero side effects and leaves the input cart untouched.',
          'Money is computed in integer cents to avoid binary floating-point rounding drift.',
        ],
        expectedOutput: `valid: {"ok":true,"value":{"subtotal":3600,"discount":360,"total":3240}}
invalid: {"ok":false,"error":"Discount must be between 0 and 50"}
original cart intact: 3`,
        executionVerified: true,
        complexity: { time: 'O(n)', space: 'O(n) for intermediate mapped array' },
        commonWrongCode: {
          code: `let globalTotal = 0;
function addBad(items) {
  for (let i = 0; i < items.length; i++) {
    globalTotal += items[i].qty * items[i].unitCents; // mutates shared state!
  }
  return globalTotal;
}`,
          whyItFails: 'Calling addBad twice doubles globalTotal and includes invalid negative quantities without reporting errors.',
        },
      },
    ],
    practicalApplication: {
      summary: 'Production teams mix paradigms intentionally where each offers the clearest guarantees.',
      realSystems: [
        { system: 'PostgreSQL / SQL', howUsed: 'Declarative queries describe what rows you want while the query planner chooses the imperative join and index execution plan.' },
        { system: 'React + Redux/State Reducers', howUsed: 'UI state updates use pure reducer functions returning immutable snapshots so rendering stays predictable and debuggable.' },
      ],
    },
    tradeoffs: {
      benefits: [
        'Pure functions are trivial to unit test, memoize, and run across CPU cores without locks.',
        'Declarative APIs hide accidental complexity behind well-tuned engines (SQL optimizers, virtual DOMs).',
        'OOP encapsulates invariants and external boundary adapters cleanly.',
      ],
      costsAndLimits: [
        'Excessive cloning of huge arrays inside pure loops causes extra GC pressure unless using persistent structures or controlled local mutation.',
        'Deeply nested functional composition chains can obscure debugging stack traces for teammates new to FP.',
      ],
      whenToUse: [
        'Use functional pipelines for pricing, validation, transforms, and concurrent data processing.',
        'Use OOP interfaces when encapsulating stateful adapters, lifecycles, or interchangeable infrastructure ports.',
      ],
      whenNotToUse: [
        'Avoid forcing heavy recursion or persistent trees in tight memory-constrained inner loops where a plain local array loop is clearer and faster.',
      ],
      alternatives: [
        { option: 'Procedural scripts', strengths: 'Minimal ceremony, direct control', weaknesses: 'Shared mutable state tangles as code grows', bestFor: 'Short CLI scripts and low-level hot kernels' },
        { option: 'Hybrid OOP + FP', strengths: 'Pure domain core + thin stateful boundaries', weaknesses: 'Requires team discipline on where I/O lives', bestFor: 'Most production web and backend services' },
      ],
    },
    commonMistakes: [
      { mistake: 'Claiming one language is universally faster than another.', whyItHappens: 'Ignoring I/O wait, JIT warmup, GC pauses, and library C bindings (e.g., NumPy).', howToAvoid: 'Benchmark the real workload shape: CPU-bound tight loop vs I/O-bound API vs memory-bounded daemon.' },
      { mistake: 'Mutating function input arrays inside map/reduce callbacks.', whyItHappens: 'Assuming Array methods automatically deep-clone objects.', howToAvoid: 'Return new object copies ({ ...item, field }) or freeze test inputs with Object.freeze.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which property makes a function referentially transparent?',
        options: ['It uses classes instead of loops', 'Any call can be replaced by its return value without changing program behavior', 'It compiles ahead of time', 'It catches all exceptions silently'],
        correctIndex: 1,
        explanation: 'Referential transparency requires determinism and zero observable side effects.',
      },
      {
        id: 'q2',
        question: 'How does CPython primarily reclaim unreachable objects without reference cycles?',
        options: ['Manual free()', 'Immediate reference counting reaching zero', 'Only when RAM hits 95%', 'Compile-time borrow checker'],
        correctIndex: 1,
        explanation: 'CPython frees non-cyclic objects immediately via refcounting and runs a separate cyclic GC for reference loops.',
      },
    ],
    exercises: [
      {
        id: 'ex-les044-1',
        title: 'Refactor stateful user filtering to pure functions + Result',
        prompt: 'Rewrite a function that mutates an input users array to keep only verified adults (>= 18), lowercases emails, and returns err() if any email lacks "@".',
        requirements: ['Do not mutate the input array or objects.', 'Return ok(list) or err(reason) explicitly.'],
        hints: ['Validate emails first before mapping.', 'Use spread syntax { ...u, email: u.email.toLowerCase() }.'],
        evaluationCriteria: ['Input untouched after call.', 'Invalid email produces explicit err().', 'Zero shared module variables.'],
        solution: 'const normalizeAdults = (users) => { const adults = users.filter((u) => u.age >= 18); const bad = adults.find((u) => !u.email.includes("@")); if (bad) return { ok: false, error: `Invalid email: ${bad.email}` }; return { ok: true, value: adults.map((u) => ({ ...u, email: u.email.trim().toLowerCase() })) }; };',
      },
    ],
    interviewConnection: {
      summary: 'Frequently appears in language-runtime rounds, concurrency discussions, and refactoring exercises where interviewers check whether you recognize side effects and GC costs.',
      qbankSubjects: ['programming-languages', 'oop'],
      commonPrompts: [
        'Compare stack vs heap allocation and tracing GC vs reference counting in production APIs.',
        'Explain when you choose pure functions versus stateful classes in a backend service.',
      ],
      followUps: ['How do reference cycles leak memory in naive reference counting?', 'What happens when a JIT optimization assumption breaks at runtime?'],
    },
    furtherLearning: [
      { title: 'Encapsulation, Abstraction, Inheritance, Polymorphism and Composition', reason: 'Deep dive into designing safe object boundaries.', lessonId: 'LES-045' },
      { title: 'JavaScript Event Loop, Microtasks, Cookies, Storage and CORS', reason: 'See how V8 runs async tasks on top of its runtime.', lessonId: 'LES-077' },
    ],
    references: [
      { title: 'MDN: Memory management in JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management', kind: 'doc', note: 'Clear overview of reachability and mark-and-sweep garbage collection.' },
      { title: 'Python Documentation: Data Model & Execution Model', url: 'https://docs.python.org/3/reference/executionmodel.html', kind: 'doc', note: 'Authoritative specification of Python scopes, blocks, and bytecode execution.' },
    ],
  },
  {
    id: 'LES-045',
    domainId: 'DOM-07',
    courseId: 'CRS-10',
    moduleId: 'MOD-10-01',
    lessonType: 'architecture',
    difficulty: 'Beginner',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-015', 'LES-044'],
    relatedLessonIds: ['LES-046', 'LES-099'],
    prevLessonId: 'LES-044',
    nextLessonId: 'LES-046',
    tags: ['oop', 'encapsulation', 'abstraction', 'inheritance', 'polymorphism', 'composition', 'value-objects'],
    title: 'Encapsulation, Abstraction, Inheritance, Polymorphism and Composition',
    summary: 'Design object boundaries that enforce business invariants, compare association/aggregation/composition, distinguish entities from value objects, and favor composition over fragile inheritance trees.',
    outcomePreview: 'You will build an invariant-safe BankAccount model and replace brittle class inheritance with polymorphic composable strategies.',
    whyItMatters: 'Putting data and getters inside a class is not OOP. Real OOP exists to protect invariants in one place so invalid states like negative bank balances or mismatched currencies cannot be constructed.',
    learningObjectives: [
      'Enforce object invariants using private state and domain methods instead of exposing raw setters.',
      'Differentiate compile-time polymorphism (overloading/generics) from runtime polymorphism (dynamic dispatch).',
      'Distinguish association, aggregation, composition, entity objects, and immutable value objects.',
      'Explain why deep inheritance hierarchies break under changing requirements and refactor them to composition.',
    ],
    prerequisiteReview: [
      { concept: 'Paradigms Overview', recap: 'OOP groups state with operations behind an explicit contract.', lessonId: 'LES-044' },
    ],
    coreExplanation: {
      intuition: 'A car dashboard gives you a steering wheel and brake pedal (abstraction) while keeping hydraulic pressure lines sealed inside the frame (encapsulation). Different engines obey the same pedal contract (polymorphism). You swap a tire or trailer via bolts (composition) instead of welding a new car chassis subclass for every cargo combination.',
      definition: 'Object-Oriented Programming models systems using objects combining identity, state, and behavior. Strong designs minimize public surface area, validate invariants on construction and transition, distinguish Entities (identity persists over time) from immutable Value Objects (equality by fields), and wire collaborators via composition rather than deep inheritance.',
      keyTerms: [
        { term: 'Invariant', meaning: 'A business rule that must always hold true (for example, balance >= -overdraftLimit and currency matches).' },
        { term: 'Dynamic Dispatch', meaning: 'Selecting the overridden method implementation at runtime based on the actual object type behind an interface.' },
        { term: 'Entity vs Value Object', meaning: 'An Entity (Account #42) has lifecycle identity; a Value Object (Money 500 USD) is immutable and compared strictly by value.' },
        { term: 'Composition vs Inheritance', meaning: 'HAS-A delegation swaps behavior at runtime; IS-A inheritance couples subclasses permanently to parent internals.' },
      ],
      mechanics: [
        'Encapsulation fails when classes expose public setBalance(n) methods: callers bypass checks and scatter rules across 10 files. Instead expose account.withdraw(money) returning success or a typed rejection.',
        'Object relationships span a coupling spectrum: Association (uses temporarily), Aggregation (holds externally owned instances, e.g., Team referencing Player), Composition (owns lifecycle exclusively, e.g., Order owning OrderLines).',
        'Inheritance creates the fragile base class problem: changing a method in BaseLogger can silently break DiscountedAuditLogger that overrode an internal hook. Composition keeps contracts narrow and explicit.',
      ],
      internalSteps: [
        'Identify invariants that must never be violated.',
        'Wrap primitive values that carry units or rules (Money, Email) as immutable Value Objects.',
        'Expose intent-revealing methods rather than raw field setters.',
        'Extract varying behaviors behind small interfaces injected via constructors.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les045-uml',
        kind: 'architecture',
        title: 'Composition relationships in a Banking domain',
        caption: 'Account owns immutable Money rules and delegates fee calculation via an injected FeePolicy.',
        explanation: 'Swapping StandardFee for StudentFee requires zero subclasses of BankAccount.',
        items: [
          { label: 'Money (Value Object)', detail: 'amountCents, currency (immutable)', tone: 'ok' },
          { label: 'BankAccount (Entity)', detail: 'id, #balance, deposit(), withdraw()', tone: 'accent' },
          { label: 'FeePolicy (Interface)', detail: 'calculateFee(amountCents)', tone: 'warn' },
          { label: 'LedgerEntry (Immutable)', detail: 'timestamp, delta, reason', tone: 'default' },
        ],
      },
      {
        id: 'diag-les045-seq',
        kind: 'sequence',
        title: 'Polymorphic withdraw sequence',
        caption: 'BankAccount validates invariants first, calls the injected fee policy, then appends a ledger record.',
        explanation: 'Dynamic dispatch lets different account plans swap pricing without conditional if/else chains.',
        messages: [
          { from: 'Caller', to: 'BankAccount', label: 'withdraw(Money(1000, USD))' },
          { from: 'BankAccount', to: 'FeePolicy', label: 'feeFor(1000)', note: 'Dynamic dispatch' },
          { from: 'FeePolicy', to: 'BankAccount', label: '25 cents' },
          { from: 'BankAccount', to: 'Ledger', label: 'append(-1025, WITHDRAW)' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Replacing subclass explosion with composition',
        scenario: 'A Notification system starts with EmailNotifier, then needs SmsNotifier, RetryEmailNotifier, EncryptedSmsNotifier, and EncryptedRetryEmailNotifier.',
        steps: [
          'With inheritance, 3 transports x 3 behaviors yields 24 subclasses.',
          'With composition, define one Sender interface: send(msg).',
          'Wrap any transport with small decorators (withRetry, withEncryption) or pass a sender list into NotificationService.',
        ],
        conclusion: 'Composition keeps code linear (3 + 2 classes) instead of exponential (24 subclasses).',
      },
    ],
    codeExamples: [
      {
        title: 'Encapsulated BankAccount entity with Money value object and FeePolicy composition',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class Money {
  constructor(cents, currency = 'USD') {
    if (!Number.isInteger(cents) || cents < 0) {
      throw new Error('Money requires non-negative integer cents');
    }
    this.cents = cents;
    this.currency = currency;
    Object.freeze(this);
  }
  equals(other) {
    return this.cents === other.cents && this.currency === other.currency;
  }
}

class BankAccount {
  #balanceCents = 0;
  #currency;
  #feePolicy;
  #ledger = [];

  constructor(id, currency, feePolicy) {
    this.id = id;
    this.#currency = currency;
    this.#feePolicy = feePolicy;
  }

  deposit(money) {
    if (money.currency !== this.#currency) throw new Error('Currency mismatch');
    this.#balanceCents += money.cents;
    this.#ledger.push({ type: 'DEPOSIT', delta: money.cents });
  }

  withdraw(money) {
    if (money.currency !== this.#currency) throw new Error('Currency mismatch');
    const fee = this.#feePolicy.calculate(money.cents);
    const total = money.cents + fee;
    if (total > this.#balanceCents) throw new Error('Insufficient funds');
    this.#balanceCents -= total;
    this.#ledger.push({ type: 'WITHDRAW', delta: -total });
    return new Money(this.#balanceCents, this.#currency);
  }

  balance() { return new Money(this.#balanceCents, this.#currency); }
  ledgerCount() { return this.#ledger.length; }
}

const flatFee = { calculate: (cents) => (cents > 0 ? 25 : 0) };
const zeroFee = { calculate: () => 0 };

const std = new BankAccount('ACC-1', 'USD', flatFee);
std.deposit(new Money(5000));
const after = std.withdraw(new Money(1000));

const student = new BankAccount('ACC-2', 'USD', zeroFee);
student.deposit(new Money(5000));
const afterStudent = student.withdraw(new Money(1000));

console.log('standard:', after.cents, after.currency, '| entries:', std.ledgerCount());
console.log('student:', afterStudent.cents, afterStudent.currency, '| entries:', student.ledgerCount());
console.log('value equal:', new Money(100).equals(new Money(100)));`,
        explanation: [
          'Private fields (#balanceCents, #ledger) block external code from bypassing overdraft or currency checks.',
          'Object.freeze makes Money immutable so two objects sharing a Money reference cannot corrupt each other.',
          'FeePolicy is passed via constructor composition, eliminating StandardAccount/StudentAccount subclasses.',
        ],
        expectedOutput: `standard: 3975 USD | entries: 2
student: 4000 USD | entries: 2
value equal: true`,
        executionVerified: true,
        complexity: { time: 'O(1) per deposit/withdraw', space: 'O(k) ledger history' },
        commonWrongCode: {
          code: `class BadAccount {
  constructor() { this.balance = 0; }
  setBalance(v) { this.balance = v; } // callers bypass all checks!
}`,
          whyItFails: 'Any caller can set balance = -99999 or skip recording the audit entry.',
        },
      },
    ],
    practicalApplication: {
      summary: 'Strong encapsulation prevents silent corruption across large multi-team codebases.',
      realSystems: [
        { system: 'Payment & Ledger Engines', howUsed: 'Private balance state and immutable Money value objects prevent rounding drift and missing audit rows.' },
        { system: 'UI Component Composition', howUsed: 'Modern UI frameworks compose small slot/child components instead of extending deep BaseButton -> PrimaryLoadingIconButton trees.' },
      ],
    },
    tradeoffs: {
      benefits: ['Invariants stay enforced in one place.', 'Composition makes runtime behavior swaps trivial and testable.'],
      costsAndLimits: ['Over-abstracting trivial data bags (DTOs) adds boilerplate getters with zero invariant protection.'],
      whenToUse: ['Use classes/entities when protecting invariants, lifecycles, or interchangeable polymorphic contracts.'],
      whenNotToUse: ['Do not wrap pure request/response JSON payloads with fake private getters if they carry zero behavior.'],
      alternatives: [
        { option: 'Plain immutable structs + pure functions', strengths: 'Zero hidden state, concise', weaknesses: 'Callers must remember to use factory validators', bestFor: 'Data pipelines and stateless transforms' },
      ],
    },
    commonMistakes: [
      { mistake: 'Treating inheritance as a code reuse shortcut.', whyItHappens: 'Putting unrelated helpers in a BaseService class.', howToAvoid: 'Apply the IS-A test strictly; if only sharing a helper, import or inject a collaborator.' },
      { mistake: 'Adding public getters AND setters for every private field.', whyItHappens: 'Copying IDE boilerplate.', howToAvoid: 'Replace setStatus() with intent methods like approve(), ship(), or cancel().' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which statement accurately distinguishes an Entity from a Value Object?',
        options: ['Entities cannot have methods', 'Entities are tracked by persistent identity; Value Objects are immutable and compared by field values', 'Value Objects always live in SQL tables', 'Entities must be immutable'],
        correctIndex: 1,
        explanation: 'Two $10 USD objects are interchangeable (Value Object), while two customers with the same name remain distinct via their ID (Entity).',
      },
      {
        id: 'q2',
        question: 'Why does composition generally scale better than deep inheritance?',
        options: ['It eliminates all interfaces', 'It avoids combinatorial subclass explosion and decouples collaborators from parent internals', 'It skips memory allocation', 'It prevents unit testing'],
        correctIndex: 1,
        explanation: 'Composing N policies needs linear code rather than multiplying subclasses for every combination.',
      },
    ],
    exercises: [
      {
        id: 'ex-les045-1',
        title: 'Add a daily withdrawal limit policy via composition',
        prompt: 'Extend BankAccount design so a withdrawal rejects if total withdrawn today exceeds $2,000, without creating a LimitedBankAccount subclass.',
        requirements: ['Use an injected policy or method check.', 'Reject cleanly without altering balance or ledger.'],
        hints: ['Check policy before mutating #balanceCents.'],
        evaluationCriteria: ['Invariant preserved on rejected withdrawal.', 'No inheritance subclass introduced.'],
        solution: 'Pass a withdrawalGuard(amountCents, ledger) collaborator into BankAccount. In withdraw(), verify guard.allow(money.cents, this.#ledger) before computing balance updates or appending to #ledger.',
      },
    ],
    interviewConnection: {
      summary: 'Cornerstone of every Low-Level Design (LLD) and OOP interview round.',
      qbankSubjects: ['oop', 'low-level-design'],
      commonPrompts: [
        'Explain encapsulation vs abstraction using a real payment or banking class.',
        'When would you choose an abstract class over an interface, and composition over inheritance?',
      ],
      followUps: ['What is the difference between aggregation and composition?', 'Why do value objects need to be immutable?'],
    },
    furtherLearning: [
      { title: 'SOLID Principles, Dependency Injection, Coupling and Cohesion', reason: 'Apply five disciplined rules to evaluate your OOP boundaries.', lessonId: 'LES-046' },
      { title: 'UML Class Diagrams, Sequence Diagrams, Interfaces and State Machines', reason: 'Communicate object designs visually before coding.', lessonId: 'LES-099' },
    ],
    references: [
      { title: 'MDN: Classes and Private Class Features', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties', kind: 'doc', note: 'Reference for hard runtime encapsulation with #private fields.' },
      { title: 'Oracle Java Tutorials: Object-Oriented Programming Concepts', url: 'https://docs.oracle.com/javase/tutorial/java/concepts/', kind: 'guide', note: 'Classic concise definitions of encapsulation, inheritance, and interfaces.' },
    ],
  },
  {
    id: 'LES-046',
    domainId: 'DOM-07',
    courseId: 'CRS-10',
    moduleId: 'MOD-10-02',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-045'],
    relatedLessonIds: ['LES-047', 'LES-048', 'LES-131'],
    prevLessonId: 'LES-045',
    nextLessonId: 'LES-047',
    tags: ['solid', 'srp', 'ocp', 'lsp', 'isp', 'dip', 'dependency-injection', 'coupling', 'cohesion'],
    title: 'SOLID Principles, Dependency Injection, Coupling and Cohesion',
    summary: 'Apply SRP, OCP, LSP, ISP, and DIP step by step on a realistic order-processing service, and learn when adding abstractions over-engineers simple code.',
    outcomePreview: 'You will diagnose SOLID violations, invert infrastructure dependencies for zero-mock testing, and judge coupling versus cohesion honestly.',
    whyItMatters: 'Rigid code breaks in three unrelated places whenever one business rule changes. SOLID gives you practical heuristics to localize change and keep tests fast, as long as you avoid dogmatically abstracting code that never varies.',
    learningObjectives: [
      'Define each of the five SOLID principles precisely (including "reason to change" for SRP and behavioral contracts for LSP).',
      'Refactor a tightly coupled OrderService into focused collaborators injected via constructor DI.',
      'Spot classic LSP violations (for example Square extending Rectangle or a ReadOnlyRepo throwing on save).',
      'Identify scenarios where forcing SOLID creates unnecessary indirection and harms clarity.',
    ],
    prerequisiteReview: [
      { concept: 'Encapsulation and Composition', recap: 'Interfaces let high-level policies call interchangeable implementations.', lessonId: 'LES-045' },
    ],
    coreExplanation: {
      intuition: 'Imagine a kitchen appliance with a standard wall plug (DIP/ISP). You can swap a toaster for a kettle without rewiring the house wall (OCP). If a kettle claims to fit the plug but secretly requires 400V industrial power, it breaks the contract (LSP). Each appliance has one clear job (SRP).',
      definition: 'SOLID is five design heuristics targeting high cohesion and low coupling: Single Responsibility (one actor/reason to change), Open/Closed (open for extension, closed for modifying stable core), Liskov Substitution (subtypes preserve parent contracts), Interface Segregation (small client-specific interfaces), and Dependency Inversion (depend on abstractions, not concrete drivers).',
      keyTerms: [
        { term: 'High Cohesion', meaning: 'Code inside a module belongs tightly together because it serves one clear actor or responsibility.' },
        { term: 'Low Coupling', meaning: 'Changing one module rarely forces edits or recompilation across unrelated modules.' },
        { term: 'Liskov Substitution (LSP)', meaning: 'Subtypes must not strengthen preconditions, weaken postconditions, or break invariants expected of the base type.' },
        { term: 'Dependency Injection (DI)', meaning: 'Passing dependencies in via constructor/function arguments instead of calling new ConcreteClient() inside business logic.' },
      ],
      mechanics: [
        'S (SRP) does NOT mean "one function per class". It means a class answers to one stakeholder/reason to change (e.g., separate TaxCalculator from EmailReceiptSender).',
        'O (OCP) uses Strategy/Registry maps so adding a new payment method adds a new file rather than editing a 200-line switch inside Checkout.',
        'L (LSP) prevents surprise runtime throws. A ReadOnlyStore should expose Reader only rather than implementing Store and throwing on write().',
        'I (ISP) splits fat Worker/Repository interfaces into focused ports (Readable, Writable) so clients never depend on unused methods.',
        'D (DIP) lets your OrderProcessor accept a PaymentGateway contract; production injects StripeAdapter while tests pass an instant in-memory fake.',
      ],
      internalSteps: [
        'List the actors or external systems that can force a module to change.',
        'Split unrelated responsibilities until each class/function is cohesive.',
        'Define minimal client-facing ports for volatile I/O dependencies.',
        'Wire concrete adapters at the application composition root (main/bootstrap).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les046-dip',
        kind: 'architecture',
        title: 'Dependency Inversion flips the arrow toward policy',
        caption: 'Business rules own the interface contract; concrete SDKs depend inward on it.',
        explanation: 'Swapping Stripe for Adyen or an in-memory test double never edits OrderService.',
        items: [
          { label: 'OrderService', detail: 'High-level policy', tone: 'accent' },
          { label: 'PaymentPort', detail: 'charge(cents) interface', tone: 'ok' },
          { label: 'StripeAdapter', detail: 'Implements PaymentPort', tone: 'default' },
          { label: 'FakePayment', detail: 'Instant unit test double', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Fixing an LSP violation in a Rectangle/Square hierarchy',
        scenario: 'A function expects a Rectangle, sets width=5 and height=10, and asserts area === 50. Passing a Square subclass silently forces width=10 and yields area=100.',
        steps: [
          'The Square violated the base postcondition that width and height change independently.',
          'Fix Option 1: Make Rectangle and Square immutable shapes implementing a shared Shape { area() } contract.',
          'Fix Option 2: Treat Square as a factory returning an immutable Rectangle when dimensions are equal.',
        ],
        conclusion: 'Real-world geometry taxonomy does not always equal behavioral substitutability in mutable OOP.',
      },
    ],
    codeExamples: [
      {
        title: 'Before/After SOLID checkout service using DI, OCP strategy map, and ISP ports',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class CheckoutService {
  // DIP: depends on narrow abstractions injected from the outside
  constructor({ pricing, payment, notifier }) {
    this.pricing = pricing;
    this.payment = payment;
    this.notifier = notifier;
  }

  checkout(order) {
    const totalCents = this.pricing.total(order);
    const receipt = this.payment.charge(order.customerId, totalCents);
    if (!receipt.ok) return receipt;
    this.notifier.send(order.customerId, \`Paid \${totalCents}\`);
    return { ok: true, receiptId: receipt.id, totalCents };
  }
}

// OCP: extend discounts via a registry instead of editing CheckoutService
const discountStrategies = {
  NONE: (sub) => sub,
  VIP10: (sub) => Math.round(sub * 0.9),
};

const pricing = {
  total: (order) => {
    const sub = order.lines.reduce((s, l) => s + l.qty * l.cents, 0);
    const apply = discountStrategies[order.tier] ?? discountStrategies.NONE;
    return apply(sub);
  },
};

const sent = [];
const fakePayment = { charge: (cid, amount) => ({ ok: true, id: \`rcpt_\${cid}_\${amount}\` }) };
const fakeNotifier = { send: (cid, msg) => sent.push(\`\${cid}: \${msg}\`) };

const service = new CheckoutService({ pricing, payment: fakePayment, notifier: fakeNotifier });
const result = service.checkout({
  customerId: 'u42',
  tier: 'VIP10',
  lines: [{ qty: 2, cents: 1000 }],
});

console.log('result:', JSON.stringify(result));
console.log('notifications:', sent.join(' | '));`,
        explanation: [
          'CheckoutService owns orchestration only (SRP); pricing, payment, and notification can change independently.',
          'Adding a NEW20 tier adds one entry to discountStrategies without touching CheckoutService (OCP).',
          'Tests pass plain object fakes directly with zero network calls or heavy mocking frameworks (DIP + ISP).',
        ],
        expectedOutput: `result: {"ok":true,"receiptId":"rcpt_u42_1800","totalCents":1800}
notifications: u42: Paid 1800`,
        executionVerified: true,
        complexity: { time: 'O(n) lines', space: 'O(1) extra' },
        commonWrongCode: {
          code: `class RigidCheckout {
  checkout(order) {
    const stripe = new StripeClient(); // DIP violation: hardcoded!
    const smtp = new SmtpMailer();     // cannot test offline!
    stripe.charge(order.total);
    smtp.send(order.email, 'done');
  }
}`,
          whyItFails: 'Every unit test hits Stripe/SMTP and every pricing or email change forces editing one brittle class.',
        },
      },
    ],
    practicalApplication: {
      summary: 'SOLID shines hardest at module boundaries and rapidly changing business rules.',
      realSystems: [
        { system: 'Spring / NestJS / Go Constructors', howUsed: 'Applications wire DB, cache, and HTTP clients at a single composition root while domain services consume minimal interfaces.' },
        { system: 'Plugin Systems & Payment Routers', howUsed: 'OCP strategy registries allow shipping new regional PSPs without rewriting core checkout state machines.' },
      ],
    },
    tradeoffs: {
      benefits: ['Fast offline unit tests.', 'New variants land as localized additions rather than risky global edits.'],
      costsAndLimits: ['Creating an IUserService interface with only 1 implementation forever adds jump-to-definition friction with zero real payoff.'],
      whenToUse: ['Apply DIP/ISP at volatile I/O boundaries (payments, DB, email, clock) and wherever multiple implementations exist or tests need isolation.'],
      whenNotToUse: ['Do not create 6 tiny wrapper classes for a 40-line throwaway CLI script with one stakeholder and zero changing rules.'],
      alternatives: [
        { option: 'Simple module functions', strengths: 'Zero ceremony, immediate clarity', weaknesses: 'Monkey-patching needed if tightly importing I/O directly', bestFor: 'Small scripts and pure helpers' },
      ],
    },
    commonMistakes: [
      { mistake: 'Confusing SRP with "one method per class".', whyItHappens: 'Taking the word "single" literally.', howToAvoid: 'Group methods that change together for the same business actor or invariant.' },
      { mistake: 'Prematurely inventing plugin frameworks for a single provider.', whyItHappens: 'Misreading OCP as "never edit any file ever".', howToAvoid: 'Wait for a real second variant or clear test boundary before extracting an interface.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'A ReadOnlyUserRepo implements UserRepo { find(), save(), delete() } and throws NotSupportedError in save(). Which principle is violated?',
        options: ['DRY', 'LSP and ISP', 'YAGNI', 'KISS'],
        correctIndex: 1,
        explanation: 'Clients given a UserRepo expect save() to work (LSP breach), and the interface is too wide for read-only consumers (ISP breach).',
      },
      {
        id: 'q2',
        question: 'What is the main testing benefit of Dependency Inversion?',
        options: ['Eliminates the need for assertions', 'Allows passing fast in-memory fakes instead of live databases or payment APIs', 'Removes all TypeScript types', 'Auto-generates docs'],
        correctIndex: 1,
        explanation: 'Injecting small abstractions isolates business logic from slow, flaky external services.',
      },
    ],
    exercises: [
      {
        id: 'ex-les046-1',
        title: 'Split a fat Worker interface (ISP)',
        prompt: 'A Worker interface declares code(), manageBudget(), deploy(), and interview(). Refactor it for Developer, Manager, and Contractor classes without empty no-op methods.',
        requirements: ['Use focused capability interfaces.', 'Ensure no class throws NotImplementedError.'],
        hints: ['Group methods by the callers that invoke them.'],
        evaluationCriteria: ['Zero unused stub methods.', 'Each role composes only capabilities it supports.'],
        solution: 'Split into Coder { code() }, Deployer { deploy() }, BudgetOwner { manageBudget() }, and Interviewer { interview() }. Developer implements Coder + Deployer + Interviewer; Contractor implements Coder.',
      },
    ],
    interviewConnection: {
      summary: 'A staple interview topic for mid-to-senior design reviews and live refactoring rounds.',
      qbankSubjects: ['oop', 'low-level-design', 'software-design-patterns'],
      commonPrompts: [
        'Walk through a real LSP or ISP violation you encountered and how you refactored it.',
        'When does applying SOLID hurt readability instead of helping?',
      ],
      followUps: ['How does DI differ from a global Service Locator?', 'How do you keep a composition root tidy in a large app?'],
    },
    furtherLearning: [
      { title: 'DRY, KISS, YAGNI, Clean Code Organization and Safe Refactoring', reason: 'Learn the discipline that prevents over-engineering.', lessonId: 'LES-047' },
      { title: 'Monoliths, Modular Monoliths, Microservices, SOA and Hexagonal Architecture', reason: 'Scale SOLID boundaries up to system architecture.', lessonId: 'LES-131' },
    ],
    references: [
      { title: 'Martin Fowler: Inversion of Control Containers and the Dependency Injection Pattern', url: 'https://martinfowler.com/articles/injection.html', kind: 'guide', note: 'Clear canonical explanation of constructor injection vs service locators.' },
      { title: 'Wikipedia: SOLID Principles Overview', url: 'https://en.wikipedia.org/wiki/SOLID', kind: 'guide', note: 'Quick cross-reference of the five object-oriented design principles.' },
    ],
  },
  {
    id: 'LES-047',
    domainId: 'DOM-07',
    courseId: 'CRS-10',
    moduleId: 'MOD-10-02',
    lessonType: 'programming',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-045', 'LES-046', 'LES-018'],
    relatedLessonIds: ['LES-053', 'LES-054', 'LES-159'],
    prevLessonId: 'LES-046',
    nextLessonId: 'LES-048',
    tags: ['clean-code', 'dry', 'kiss', 'yagni', 'refactoring', 'code-smells', 'defensive-programming'],
    title: 'DRY, KISS, YAGNI, Clean Code Organization and Safe Refactoring',
    summary: 'Apply all core engineering design principles with trade-offs, diagnose 12 classic code smells, and perform safe behavior-preserving refactors backed by characterization tests.',
    outcomePreview: 'You will distinguish harmful duplication from coincidental duplication and refactor deeply nested code cleanly without altering observable behavior.',
    whyItMatters: 'Features consume most of their lifetime in maintenance, not initial coding. Teams that refactor safely in tiny verified steps keep delivery velocity steady for years; teams that blindly apply DRY create tangled mega-helpers.',
    learningObjectives: [
      'Apply DRY, KISS, YAGNI, Separation of Concerns, Law of Demeter, Fail-Fast, Defensive Programming, and Explicit-over-Implicit with concrete trade-offs.',
      'Diagnose classic code smells including Long Method, Primitive Obsession, Feature Envy, Data Clumps, Shotgun Surgery, and Divergent Change.',
      'Execute safe incremental refactoring techniques (Extract Function, Guard Clauses, Parameter Object, Replace Conditional with Map/Polymorphism, Separate Query from Command).',
    ],
    prerequisiteReview: [
      { concept: 'SOLID and Cohesion', recap: 'Good boundaries isolate change to a single cohesive module.', lessonId: 'LES-046' },
    ],
    coreExplanation: {
      intuition: 'Refactoring is cleaning the kitchen between courses without changing tonight’s menu. If you renovate the plumbing during dinner rush with no smoke alarm (tests), you break orders.',
      definition: 'Design principles (DRY, KISS, YAGNI, SoC, Information Hiding, Least Knowledge, Fail-Fast, Explicitness) balance readability against speculative complexity. Refactoring changes internal code structure without changing observable behavior, verified step-by-step via automated tests.',
      keyTerms: [
        { term: 'DRY vs Coincidental Duplication', meaning: 'Two functions encoding the exact same business rule must share one source of truth; two similar-looking checks that evolve differently should stay separate.' },
        { term: 'Law of Demeter (Least Knowledge)', meaning: 'Avoid train-wreck chains like order.customer.address.country.taxRate; ask order.taxRate() instead.' },
        { term: 'Shotgun Surgery vs Divergent Change', meaning: 'Shotgun Surgery: one change forces edits in 8 files. Divergent Change: one giant file keeps getting edited for 8 unrelated reasons.' },
        { term: 'Separate Query from Command', meaning: 'Functions should either return data without side effects OR mutate state without surprising return tricks.' },
      ],
      mechanics: [
        'Rule of Three before DRY: copy once, notice similarity twice, consider extracting a shared helper on the third real use when the business concept truly matches.',
        'Fail-Fast validates invariants at system boundaries immediately (reject null/NaN/negative amounts at the edge) so inner functions stay clean and defensive checks do not multiply everywhere.',
        'Naming and comments: name functions after intent (reserveInventory), keep nesting shallow with early-return guard clauses, and write comments to explain WHY (constraints, non-obvious edge cases) rather than repeating WHAT the syntax says.',
        '12 classic code smells: Long Method, Large Class/God Object, Primitive Obsession, Feature Envy, Data Clumps, Shotgun Surgery, Divergent Change, Duplicate Code, Deep Nesting, Excessive Conditionals, Inappropriate Intimacy, and Dead Code.',
      ],
      internalSteps: [
        'Lock existing behavior with a passing characterization test (even on ugly code).',
        'Make one tiny structural refactor (rename, guard clause, extract function, introduce parameter object).',
        'Re-run tests immediately; revert instantly if behavior shifts unexpectedly.',
        'Keep refactoring commits separate from feature-behavior commits.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les047-smells',
        kind: 'comparison',
        title: 'Common code smells and their direct refactoring fix',
        caption: 'Treat smells as clues to investigate, never automatic rules to rewrite working code blindly.',
        explanation: 'Always confirm tests cover current outputs before touching structure.',
        table: {
          headers: ['Code Smell', 'Symptom', 'Safe Refactor'],
          rows: [
            ['Deep Nesting', '5 levels of if/else pyramids', 'Invert conditions into early-return guard clauses'],
            ['Primitive Obsession', 'Passing raw string email/cents everywhere', 'Introduce small Value Objects (Email, Money)'],
            ['Data Clumps', 'start, end, tz passed together in 6 calls', 'Introduce DateRange parameter object'],
            ['Feature Envy', 'Helper reaches into another object 5 times', 'Move method onto the object owning the data'],
            ['Shotgun Surgery', '1 rule tweak touches 7 files', 'Consolidate rule into one cohesive module'],
            ['Divergent Change', '1 file edits for billing, auth, and CSV', 'Extract Class/Module per actor'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Flattening nested conditionals with Fail-Fast guard clauses',
        scenario: 'A grantAccess(user, resource) function wraps 4 nested if checks ending in 3 staggered else return false lines.',
        steps: [
          'Invert the outer null check: if (!user) return deny("unauthenticated").',
          'Check banned/expired state next and return early.',
          'Check ownership or role match and return allow().',
          'Happy path now reads top-to-bottom at indentation level 1.',
        ],
        conclusion: 'Guard clauses remove mental stack tracking and make every rejection reason explicit.',
      },
    ],
    codeExamples: [
      {
        title: 'Safe refactor: nested pyramid to clean guard clauses + Parameter Object',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `// Before (deep nesting, duplicated magic strings, raw parameters)
function canPublishBad(user, isDraft, words, hasReview) {
  if (user) {
    if (!user.suspended) {
      if (isDraft) {
        if (words >= 300) {
          if (user.role === 'editor' || hasReview) {
            return { ok: true, reason: 'published' };
          }
          return { ok: false, reason: 'review_required' };
        }
        return { ok: false, reason: 'too_short' };
      }
      return { ok: false, reason: 'not_draft' };
    }
    return { ok: false, reason: 'suspended' };
  }
  return { ok: false, reason: 'no_user' };
}

// After (guard clauses + Parameter Object + explicit constants)
const MIN_WORDS = 300;
function canPublishClean({ user, isDraft, words, hasReview }) {
  if (!user) return { ok: false, reason: 'no_user' };
  if (user.suspended) return { ok: false, reason: 'suspended' };
  if (!isDraft) return { ok: false, reason: 'not_draft' };
  if (words < MIN_WORDS) return { ok: false, reason: 'too_short' };
  if (user.role !== 'editor' && !hasReview) {
    return { ok: false, reason: 'review_required' };
  }
  return { ok: true, reason: 'published' };
}

const cases = [
  { user: null, isDraft: true, words: 500, hasReview: true },
  { user: { role: 'author', suspended: false }, isDraft: true, words: 250, hasReview: true },
  { user: { role: 'author', suspended: false }, isDraft: true, words: 400, hasReview: false },
  { user: { role: 'editor', suspended: false }, isDraft: true, words: 400, hasReview: false },
];

const allMatch = cases.every(
  (c) => JSON.stringify(canPublishBad(c.user, c.isDraft, c.words, c.hasReview)) === JSON.stringify(canPublishClean(c)),
);
console.log('behavior identical:', allMatch, '| checked cases:', cases.length);
console.log('sample:', JSON.stringify(canPublishClean(cases[3])));`,
        explanation: [
          'Every rejection path exits immediately at depth 1 with an explicit machine-readable reason.',
          'The characterization check proves all 4 edge cases produce byte-identical results before removing the old code.',
          'Using a parameter object prevents accidental argument swaps (e.g., passing hasReview before isDraft).',
        ],
        expectedOutput: `behavior identical: true | checked cases: 4
sample: {"ok":true,"reason":"published"}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
        commonWrongCode: {
          code: `// Wrong DRY: forcing unrelated auth and invoice rules into one giant helper
function checkThing(a, b, mode, skipFlag, legacyBool) { /* 15 branches */ }`,
          whyItFails: 'Boolean flag parameters couple unrelated features and turn one bugfix into two regressions.',
        },
      },
    ],
    practicalApplication: {
      summary: 'Strong teams ship cleaner code continuously without stopping product work for giant rewrites.',
      realSystems: [
        { system: 'Characterization Tests on Legacy Modules', howUsed: 'Engineers record exact outputs of legacy functions before extracting clean modules piece by piece.' },
        { system: 'PR Review Hygiene', howUsed: 'Separating pure rename/extract commits from logic changes lets reviewers verify refactors in seconds.' },
      ],
    },
    tradeoffs: {
      benefits: ['Lower bug rate during changes.', 'Faster onboarding for new engineers reading code top-to-bottom.'],
      costsAndLimits: ['Over-DRYing creates brittle mega-abstractions packed with boolean flags.', 'Extreme KISS without modular boundaries can grow into unmaintainable god scripts.'],
      whenToUse: ['Refactor incrementally whenever touching code to fix a bug or add a feature (Boy Scout Rule, scoped to the diff).'],
      whenNotToUse: ['Avoid sweeping unrelated formatting/refactor diffs across untouched files inside an urgent hotfix PR.'],
      alternatives: [
        { option: 'Rule of Three duplication', strengths: 'Waits until real shared semantics emerge', weaknesses: 'Temporary duplicate lines', bestFor: 'Early features with evolving requirements' },
      ],
    },
    commonMistakes: [
      { mistake: 'Combining refactoring and new feature logic inside one giant commit.', whyItHappens: 'Trying to move fast without discipline.', howToAvoid: 'Commit characterization test -> commit pure refactor -> commit behavior change.' },
      { mistake: 'Writing comments that translate obvious code into English.', whyItHappens: 'Using line-by-line comments instead of clear names.', howToAvoid: 'Rename i++ or helper variables clearly; reserve comments for why, invariants, and external quirks.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'When is duplicating a small piece of code BETTER than extracting a shared helper?',
        options: ['Always copy-paste everything', 'When two modules look similar today but belong to different business domains that change independently', 'Whenever tests fail', 'When files exceed 10 lines'],
        correctIndex: 1,
        explanation: 'Wrong abstractions coupled with boolean flags cost far more to unwind than two small independent functions.',
      },
      {
        id: 'q2',
        question: 'What is the FIRST safe step before refactoring an ugly legacy function with no tests?',
        options: ['Delete and rewrite from scratch', 'Write characterization tests capturing current inputs and outputs', 'Rename every variable globally', 'Convert it to a microservice'],
        correctIndex: 1,
        explanation: 'Automated tests prove your structural changes did not silently alter existing behavior.',
      },
    ],
    exercises: [
      {
        id: 'ex-les047-1',
        title: 'Spot and fix 3 code smells in one PR snippet',
        prompt: 'A function calculateInvoice(u, items, d, f, t, isVip) fetches tax rates from a global DB, nests 4 if blocks, and returns -1 on error. List 3 smells and the safe refactor steps.',
        requirements: ['Name exact smells.', 'Include test strategy first.'],
        hints: ['Look at parameter count, global I/O, nesting depth, and sentinel return value -1.'],
        evaluationCriteria: ['Identifies >= 3 accurate smells.', 'Plans characterization test before refactor.'],
        solution: 'Smells: (1) Long parameter list / cryptic names, (2) Hidden I/O dependency (untestable DB call), (3) Deep nesting & magic -1 error code. Refactor: add tests with stubbed tax rate -> introduce parameter object -> inject taxRateProvider -> flatten with guard clauses -> return explicit { ok: false, error } Result.',
      },
    ],
    interviewConnection: {
      summary: 'Directly evaluated in take-home reviews, pair-programming sessions, and PR code review interviews.',
      qbankSubjects: ['oop', 'low-level-design', 'behavioral-leadership'],
      commonPrompts: [
        'Explain why "duplication is far cheaper than the wrong abstraction."',
        'How do you safely refactor a critical untested module in production?',
      ],
      followUps: ['How do you tell Shotgun Surgery apart from Divergent Change?', 'When should you add a code comment vs extract a function?'],
    },
    furtherLearning: [
      { title: 'Creational Patterns: Factory, Builder, Prototype and Singleton Risks', reason: 'Learn repeatable solutions when simple functions stop scaling.', lessonId: 'LES-048' },
      { title: 'Code Review Leadership, Mentorship, Estimation and Managing Technical Debt', reason: 'Turn clean code judgment into team-wide quality.', lessonId: 'LES-159' },
    ],
    references: [
      { title: 'Refactoring.com: Catalog of Refactorings (Martin Fowler)', url: 'https://refactoring.com/catalog/', kind: 'guide', note: 'Canonical names and step-by-step mechanics for safe refactorings.' },
      { title: 'Sandi Metz: The Wrong Abstraction', url: 'https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction', kind: 'guide', note: 'Clear practical essay on avoiding premature DRY coupling.' },
    ],
  },
];
