import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const PROGRAMMING_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-013',
    domainId: 'DOM-03',
    courseId: 'CRS-03',
    moduleId: 'MOD-03-01',
    lessonType: 'programming',
    difficulty: 'Beginner',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-002'],
    relatedLessonIds: ['LES-014', 'LES-019'],
    prevLessonId: 'LES-007',
    nextLessonId: 'LES-014',
    tags: ['variables', 'types', 'ieee-754', 'conditionals', 'boolean-logic'],
    title: 'Variables, Types, Expressions, Operators and Conditionals',
    summary:
      'Store values cleanly with explicit types, avoid IEEE 754 floating-point money bugs and coercion traps, and write clear short-circuit conditional branches.',
    outcomePreview:
      'You will compare static vs dynamic typing accurately and compute prices and rules without rounding or equality defects.',
    whyItMatters:
      'Almost every real program computes expressions on typed values and branches on conditions. Subtle flaws like adding 0.1 + 0.2 in binary floating point or using loose equality (==) silently corrupt totals and bypass permission checks.',
    learningObjectives: [
      'Contrast static typing (Java, C, Rust, TypeScript) against dynamic typing (Python, JS) on error timing.',
      'Prevent binary floating-point rounding bugs for currency by storing integer minor units (cents).',
      'Use short-circuit boolean logic (&&, ||) and strict equality safely in conditional branches.',
    ],
    prerequisiteReview: [
      { concept: 'Binary Representation', recap: 'Computers store all numbers in fixed-width binary bits.', lessonId: 'LES-002' },
    ],
    coreExplanation: {
      intuition:
        'A variable is a labeled box holding a value whose type decides what operations make sense. Adding two integers behaves differently from joining two text strings, and binary floating point cannot represent base-10 fractions like 0.1 exactly (just like 1/3 repeats forever as 0.3333... in base 10).',
      definition:
        'Types classify values (integers, floats, booleans, strings, objects) and constrain legal operations. Static typing checks type compatibility before execution; dynamic typing checks types at runtime. Conditionals evaluate boolean expressions (often short-circuiting) to pick one execution path.',
      keyTerms: [
        { term: 'Static Typing', meaning: 'Type mismatches caught before running (e.g., C, Go, Java, Rust, TypeScript).' },
        { term: 'Dynamic Typing', meaning: 'Variables hold values of any type; mismatches throw when that line runs (e.g., Python, JS).' },
        { term: 'IEEE 754 Float', meaning: 'Binary floating-point format where base-10 fractions like 0.1 are approximate.' },
        { term: 'Short-Circuit Evaluation', meaning: 'In (A && B), if A is false, B never executes (used to guard null access).' },
      ],
      mechanics: [
        'JavaScript == coerces mismatched types implicitly (0 == "" is true); === compares both type and value.',
        'In money math, $19.99 is stored safely as integer 1999 cents (or fixed-precision Decimal) so rounding errors never accumulate.',
        'Early-return guard clauses flatten deeply nested if/else pyramids into readable linear checks.',
      ],
      internalSteps: [
        'Evaluate operand expressions left to right (respecting operator precedence).',
        'Coerce or reject mismatched operand types based on language rules.',
        'Evaluate boolean guard; jump to matching branch without running skipped branches.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les013-branch',
        kind: 'comparison',
        title: 'Static vs dynamic typing across common languages',
        caption: 'Know when each language catches a type mismatch (like passing a string to a tax calculator).',
        explanation: 'Static types help catch contract bugs early across large teams; dynamic languages speed quick scripts when paired with runtime checks and tests.',
        table: {
          headers: ['Language', 'Typing Check', 'Currency-Safe Choice', 'Equality Default'],
          rows: [
            ['C / Rust / Go', 'Static (compile time)', 'int64 cents / Decimal lib', 'Strict typed =='],
            ['Java / C#', 'Static (compile time)', 'BigDecimal / long cents', 'equals() vs == refs'],
            ['Python', 'Dynamic (+ optional mypy)', 'decimal.Decimal / int cents', 'Strict == (no str/int coercion)'],
            ['JavaScript', 'Dynamic (TS adds build check)', 'Integer cents / BigInt', 'Always prefer ==='],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why 0.1 + 0.2 !== 0.3 in IEEE 754 floating point',
        scenario: 'A checkout discount check rejects a payment because float(0.1 + 0.2) !== 0.3.',
        steps: [
          'In binary base-2, 1/10 (0.1) is a repeating fraction: 0.0001100110011...',
          'Both 0.1 and 0.2 round slightly to fit 53 mantissa bits in 64-bit IEEE 754 float.',
          'Adding those rounded numbers produces 0.30000000000000004.',
          'Storing 10 cents + 20 cents = 30 cents using exact integers eliminates the bug completely.',
        ],
        conclusion: 'Never compare floating-point values for exact monetary equality; store integer minor units (cents) or Decimal.',
      },
    ],
    codeExamples: [
      {
        title: 'Safe integer-cents money calculation vs float trap',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const floatSum = 0.1 + 0.2;
console.log('float 0.1 + 0.2 === 0.3:', floatSum === 0.3, floatSum);

const centsSum = 10 + 20;
console.log('cents 10 + 20 === 30:', centsSum === 30, '$' + (centsSum / 100).toFixed(2));

const user = null;
const canAccess = user !== null && user.role === 'admin';
console.log('safe short-circuit:', canAccess);`,
        explanation: [
          'floatSum exposes the classic IEEE 754 representation artifact.',
          'centsSum operates on exact integers before formatting strictly for display.',
          'Short-circuiting user !== null stops JS from crashing on user.role.',
        ],
        expectedOutput: `float 0.1 + 0.2 === 0.3: false 0.30000000000000004
cents 10 + 20 === 30: true $0.30
safe short-circuit: false`,
        executionVerified: true,
        commonWrongCode: {
          code: `if (user.role == 'admin') { /* crashes if user is null */ }`,
          whyItFails: 'Accessing .role on null throws a TypeError before the equality check runs.',
        },
      },
    ],
    practicalApplication: {
      summary: 'Exact types and clean guards protect billing systems and API handlers daily.',
      realSystems: [
        { system: 'Stripe & Payment APIs', howUsed: 'Represent amounts as smallest integer currency units (e.g., 1999 for $19.99 USD) rather than floats.' },
        { system: 'Authorization Middleware', howUsed: 'Use explicit guard clauses (if !user return 401; if !allowed return 403) so default behavior fails closed.' },
      ],
    },
    tradeoffs: {
      benefits: ['Clear types and flat guard clauses catch errors early and keep branching easy to reason about.'],
      costsAndLimits: ['Static typing adds minor upfront annotation boilerplate; integer-cents math needs currency exponent lookup (JPY has 0 decimals, KWD has 3).'],
      whenToUse: ['Use integer minor units or Decimal for finance; use strict equality === in JS/TS.'],
      whenNotToUse: ['Never use floats for ledger balances or invoice totals.'],
      alternatives: [
        { option: 'Integer minor units', strengths: 'Exact, fast, simple', weaknesses: 'Must track currency decimals', bestFor: 'APIs, payments, carts' },
        { option: 'Decimal type (NUMERIC)', strengths: 'Handles arbitrary decimal scale', weaknesses: 'Slightly slower math', bestFor: 'Tax, interest, accounting DB columns' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Using floating-point numbers for money.',
        whyItHappens: 'Prices look like decimals ($1.99), so beginners naturally pick float/double.',
        howToAvoid: 'Use integer cents or SQL NUMERIC/Decimal everywhere.',
      },
      {
        mistake: 'Deeply nested if/else pyramids obscuring the main happy path.',
        whyItHappens: 'Wrapping every validation inside nested positive checks.',
        howToAvoid: 'Invert preconditions and return/throw early on invalid input.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does 0.1 + 0.2 produce 0.30000000000000004 in IEEE 754 binary floating point?',
        options: [
          'CPUs add slowly on Fridays',
          '0.1 and 0.2 are repeating fractions in base-2 and must round slightly to fit fixed binary bits',
          'JavaScript ignores the tenths place',
          'Memory addresses overflowed',
        ],
        correctIndex: 1,
        explanation: 'Just as 1/3 cannot terminate in base-10, 1/10 cannot terminate in base-2 binary floating point.',
      },
      {
        id: 'q2',
        question: 'In (user !== null && user.isActive), what happens when user is null?',
        options: [
          'Throws a null reference error',
          'Returns false immediately without evaluating user.isActive',
          'Returns true',
          'Sets user to an empty object',
        ],
        correctIndex: 1,
        explanation: 'Logical AND short-circuits once the left side is false, safely preventing access to user.isActive.',
      },
    ],
    exercises: [
      {
        id: 'ex-les013-1',
        title: 'Write a safe checkout fee calculator using cents',
        prompt: 'Write a function totalCents(itemsCents, taxRateBps) where taxRateBps is basis points (e.g., 825 = 8.25%). Return rounded integer total cents.',
        requirements: ['Avoid storing prices as floats.', 'Round tax cleanly to nearest integer cent.'],
        hints: ['Math.round(subtotal * taxRateBps / 10000).'],
        evaluationCriteria: ['Zero float price storage.', 'Handles empty array returning 0.'],
        solution: 'function totalCents(items, bps) {\n  const sub = items.reduce((a, b) => a + b, 0);\n  return sub + Math.round((sub * bps) / 10_000);\n}',
      },
    ],
    interviewConnection: {
      summary: 'Tests practical correctness around money math, type coercion, and clean guard clauses.',
      qbankSubjects: ['programming-languages'],
      commonPrompts: ['Why should you never store currency in float/double?', 'Compare static vs dynamic typing trade-offs.'],
      followUps: ['How do you handle currencies without 2 decimals (e.g., JPY)?'],
    },
    furtherLearning: [
      { title: 'Loops, Iteration Patterns, Functions, Scope and Closures', reason: 'Compose expressions into reusable functions and loops.', lessonId: 'LES-014' },
      { title: 'Propositional Logic, Boolean Algebra and De Morgan Laws', reason: 'Simplify complex branching predicates formally.', lessonId: 'LES-019' },
    ],
    references: [
      { title: 'What Every Computer Scientist Should Know About Floating-Point Arithmetic', url: 'https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html', kind: 'paper', note: 'Classic reference explaining IEEE 754 precision and rounding.' },
      { title: 'Stripe Docs: Zero-Decimal & Currency Minor Units', url: 'https://docs.stripe.com/currencies#zero-decimal', kind: 'doc', note: 'Real production API pattern for integer currency amounts.' },
    ],
  },
  {
    id: 'LES-014',
    domainId: 'DOM-03',
    courseId: 'CRS-03',
    moduleId: 'MOD-03-01',
    lessonType: 'programming',
    difficulty: 'Beginner',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-013'],
    relatedLessonIds: ['LES-015', 'LES-017', 'LES-077'],
    prevLessonId: 'LES-013',
    nextLessonId: 'LES-015',
    tags: ['loops', 'functions', 'scope', 'closures', 'pure-functions'],
    title: 'Loops, Iteration Patterns, Functions, Scope and Closures',
    summary:
      'Write off-by-one-free loops, decompose behavior into small pure functions, trace lexical scope rules, and understand how closures capture outer variables.',
    outcomePreview:
      'You will predict tricky loop-closure outputs accurately and refactor giant functions into small testable units.',
    whyItMatters:
      'Closures power callbacks, event listeners, React hooks, middleware factories, and memoization. Misunderstanding scope causes classic stale-state bugs (for example, every button in a loop printing the final index 3 instead of 0, 1, 2).',
    learningObjectives: [
      'Maintain clear loop start/stop invariants preventing off-by-one and infinite loop bugs.',
      'Distinguish pure functions (predictable output, no hidden mutation) from side-effecting functions.',
      'Trace lexical scope and explain why var vs let changes closure capture inside loops.',
    ],
    prerequisiteReview: [
      { concept: 'Variables & Conditionals', recap: 'Expressions and branching control single decisions before loops repeat them.', lessonId: 'LES-013' },
    ],
    coreExplanation: {
      intuition:
        'Think of a closure as a backpack. When a function is created inside another function, it packs up references to the outer local variables it needs so it can keep reading or updating them long after the outer function finishes.',
      definition:
        'Lexical scope determines which variable name refers to which binding purely from where code is written in source files. A closure is a function bundled together with its surrounding lexical environment.',
      keyTerms: [
        { term: 'Loop Invariant', meaning: 'A condition that stays true before and after every iteration, guaranteeing correctness.' },
        { term: 'Pure Function', meaning: 'Always returns the same output for the same inputs and causes zero external side effects.' },
        { term: 'Lexical Scope', meaning: 'Variable visibility resolved by source-code nesting rather than runtime call order.' },
        { term: 'Closure', meaning: 'Function retaining access to variables from its enclosing outer scope after that scope returns.' },
      ],
      mechanics: [
        'Use half-open index ranges [0, length) consistently (i = 0; i < arr.length; i++) to prevent off-by-one bugs.',
        'In JavaScript, var creates one function-scoped slot shared across every loop iteration; let creates a fresh per-iteration binding.',
        'Prefer passing dependencies as parameters over reading mutable globals so functions remain deterministic and easy to unit-test.',
      ],
      internalSteps: [
        'Outer function allocates local binding (e.g., count = 0).',
        'Inner function references count; runtime allocates that binding on the heap instead of discarding it on return.',
        'Each subsequent call to the inner function reads/mutates the captured count binding.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les014-scope',
        kind: 'memory',
        title: 'Closure retaining its enclosing lexical binding',
        caption: 'Two independent calls to makeCounter() create two completely separate count cells.',
        explanation: 'Returning inc keeps its environment box alive even after makeCounter finishes executing on the call stack.',
        items: [
          { label: 'makeCounter() #1', detail: 'count = 2 -> inc1()', tone: 'accent' },
          { label: 'makeCounter() #2', detail: 'count = 0 -> inc2()', tone: 'ok' },
          { label: 'Global Scope', detail: 'Cannot touch count directly', tone: 'default' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'The classic var vs let loop closure bug',
        scenario: 'Three delayed callbacks are created inside a for-loop from 0 to 2.',
        steps: [
          'With var i: only one i variable exists. Loop finishes with i = 3. All three callbacks read that same slot and output 3, 3, 3.',
          'With let i: JS creates three distinct lexical bindings (0, 1, 2), one per iteration.',
          'When each callback runs later, it reads its own preserved binding: 0, 1, 2.',
        ],
        conclusion: 'Block-scoped bindings (let/const) eliminate accidental shared-variable capture in loops.',
      },
    ],
    codeExamples: [
      {
        title: 'Independent closure counters and var vs let loop capture',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function makeCounter(start = 0) {
  let count = start;
  return () => ++count;
}
const c1 = makeCounter(0);
const c2 = makeCounter(10);
console.log('counters:', c1(), c1(), c2());

const withVar = [];
for (var i = 0; i < 3; i++) withVar.push(() => i);
const withLet = [];
for (let j = 0; j < 3; j++) withLet.push(() => j);
console.log('var:', withVar.map((fn) => fn()));
console.log('let:', withLet.map((fn) => fn()));`,
        explanation: [
          'Each makeCounter() call allocates its own private count variable.',
          'withVar callbacks all share one variable whose final value is 3.',
          'withLet callbacks capture per-iteration bindings 0, 1, and 2.',
        ],
        expectedOutput: `counters: 1 2 11
var: [ 3, 3, 3 ]
let: [ 0, 1, 2 ]`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Closures encapsulate small private state and configure reusable callbacks across languages.',
      realSystems: [
        { system: 'Rate Limiters & Debouncers', howUsed: 'Closure holds the timer ID or token count between calls without polluting global variables.' },
        { system: 'React Hooks & Express Middleware', howUsed: 'Handler functions capture config, loggers, and state snapshots cleanly via lexical scope.' },
      ],
    },
    tradeoffs: {
      benefits: ['Clean encapsulation, reusable higher-order functions, and zero global variable pollution.'],
      costsAndLimits: ['Long-lived closures holding giant buffers prevent garbage collection (memory leaks in listeners/caches).'],
      whenToUse: ['Small private state, function factories, middleware, and pure data pipelines.'],
      whenNotToUse: ['Avoid mutating outer shared variables invisibly from deeply nested callbacks when an explicit object/class is clearer.'],
      alternatives: [
        { option: 'Closure factory', strengths: 'Concise, truly private state', weaknesses: 'Harder to inspect state directly', bestFor: 'Callbacks, counters, middleware' },
        { option: 'Class / explicit struct', strengths: 'Clear methods & debuggable fields', weaknesses: 'Slightly more syntax', bestFor: 'Complex stateful services' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Off-by-one loop bounds (<= arr.length instead of < arr.length).',
        whyItHappens: 'Arrays are 0-indexed, so valid indices end at length - 1.',
        howToAvoid: 'Use for-of/for-each when you do not need the index, or half-open i < arr.length.',
      },
      {
        mistake: 'Capturing a huge DOM node or array inside a forgotten global event-listener closure.',
        whyItHappens: 'Retained lexical environment prevents GC from reclaiming that memory.',
        howToAvoid: 'Unsubscribe listeners and capture only the tiny ID/string actually needed.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What does Python/JS lexical scoping look at to resolve a variable name?',
        options: ['The order functions were called at runtime', 'Where the variable and function are written (nested) in source code', 'Alphabetical order', 'Memory size'],
        correctIndex: 1,
        explanation: 'Lexical scope is static at write-time based on enclosing code blocks and functions.',
      },
      {
        id: 'q2',
        question: 'Why does calling makeCounter() twice produce independent counters?',
        options: [
          'JavaScript copies all globals',
          'Each invocation creates a brand-new lexical environment with its own count binding',
          'Numbers are stored on disk',
          'Arrow functions reset variables automatically',
        ],
        correctIndex: 1,
        explanation: 'Every function call creates its own fresh scope frame; each returned closure points to its own frame.',
      },
    ],
    exercises: [
      {
        id: 'ex-les014-1',
        title: 'Write a once(fn) closure helper',
        prompt: 'Write a function once(fn) that calls fn only on the first invocation, caches its result, and returns that same cached result on later calls.',
        requirements: ['Keep called flag and result private inside the closure.', 'Work even if fn returns false or 0.'],
        hints: ['Track a separate boolean called = false instead of checking if (result).'],
        evaluationCriteria: ['Correctly handles falsy return values.', 'Calls fn exactly once.'],
        solution: 'function once(fn) {\n  let called = false;\n  let result;\n  return (...args) => {\n    if (!called) {\n      result = fn(...args);\n      called = true;\n    }\n    return result;\n  };\n}',
      },
    ],
    interviewConnection: {
      summary: 'Closures, pure functions, and loop capture remain staple frontend and backend interview checks.',
      qbankSubjects: ['programming-languages'],
      commonPrompts: ['Explain closures with a concrete example.', 'Fix a var-in-loop callback bug.'],
      followUps: ['How can closures accidentally cause memory leaks?'],
    },
    furtherLearning: [
      { title: 'Arrays, Strings and Immutability Across Languages', reason: 'Apply loops safely without accidental O(n^2) string copying.', lessonId: 'LES-015' },
      { title: 'Recursion, Base Cases and Converting Recursion to Iteration', reason: 'Replace loops cleanly for trees and nested data.', lessonId: 'LES-017' },
    ],
    references: [
      { title: 'MDN: Closures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures', kind: 'doc', note: 'Clear visual examples of lexical environments in JavaScript.' },
      { title: 'Python Docs: Scopes and Namespaces', url: 'https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces', kind: 'doc', note: 'Official explanation of LEGB lookup rules in Python.' },
    ],
  },
  {
    id: 'LES-015',
    domainId: 'DOM-03',
    courseId: 'CRS-03',
    moduleId: 'MOD-03-01',
    lessonType: 'programming',
    difficulty: 'Beginner',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-003', 'LES-014'],
    relatedLessonIds: ['LES-016', 'LES-026'],
    prevLessonId: 'LES-014',
    nextLessonId: 'LES-016',
    tags: ['arrays', 'strings', 'immutability', 'string-builder', 'complexity'],
    title: 'Arrays, Strings and Immutability Across Languages',
    summary:
      'Understand contiguous array storage, why strings are immutable in Python/Java/JS, and why concatenating strings inside a loop silently degrades to O(n^2) work.',
    outcomePreview:
      'You will build large strings cleanly in O(n) time and mutate arrays intentionally without hidden copying bugs.',
    whyItMatters:
      'Repeated string concatenation in a report generator or CSV exporter can turn a 5 ms task into a 2-second CPU spike when inputs reach 50,000 rows.',
    learningObjectives: [
      'Explain why immutable strings force a brand-new copy on every modification.',
      'Replace quadratic s += piece loops with array join / StringBuilder buffers.',
      'Index arrays cleanly in O(1) using contiguous byte-offset arithmetic.',
    ],
    prerequisiteReview: [
      { concept: 'UTF-8 vs UTF-16 Characters', recap: 'Visible characters can span multiple code units or bytes.', lessonId: 'LES-003' },
    ],
    coreExplanation: {
      intuition:
        'An immutable string is like a printed newspaper page: to add one extra word, you cannot stretch the paper; you must copy the whole old article plus the new word onto a fresh sheet. Doing that inside a loop copies 1 word, then 2, then 3, up to N words.',
      definition:
        'An array stores elements side by side in contiguous memory, enabling O(1) index address math (base + index * elementSize). Immutable strings forbid modifying bytes in place, allowing safe sharing, hashing, and caching across threads and code.',
      keyTerms: [
        { term: 'Contiguous Memory', meaning: 'Elements placed immediately next to each other with zero gaps.' },
        { term: 'Immutability', meaning: 'Object contents cannot change after creation; transforms return a new value.' },
        { term: 'StringBuilder / Join', meaning: 'Collect fragments into a mutable list/buffer and copy once at the end in O(n).' },
      ],
      mechanics: [
        'Total characters copied in naive loop s += "x" repeated N times = 1 + 2 + 3 + ... + N = N(N+1)/2 = O(N^2).',
        'Collecting parts into an array (push) and calling parts.join("") touches each piece once: O(N) total.',
        'Java, Python, Go, and JS all make strings immutable so dictionary keys cannot corrupt hashes after insertion.',
      ],
      internalSteps: [
        'Allocate mutable array buffer parts = [].',
        'Push each fragment in O(1) amortized time.',
        'Compute total output length once, allocate final string buffer, copy each fragment sequentially.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les015-concat',
        kind: 'memory',
        title: 'Naive concatenation vs array join allocation',
        caption: 'Immutable += reallocates growing copies every step; join copies once.',
        explanation: 'At small sizes (10 items) both look instant; at 100,000 items O(n^2) copies roughly 5 billion characters.',
        items: [
          { label: 'Step 1..N naive +=', detail: 'Copy 1 + 2 + 3 + ... + N = O(N^2)', tone: 'danger' },
          { label: 'Collect in Array', detail: 'Push references in O(N)', tone: 'accent' },
          { label: 'Single join("")', detail: '1 exact copy = O(N) total', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Calculating copy work for 10,000 single-character appends',
        scenario: 'Building a 10,000-char string one character at a time without optimization.',
        steps: [
          'Naive unoptimized copy count = 10,000 * 10,001 / 2 = 50,005,000 character copies.',
          'Array push + join copy count = 10,000 pushes + 10,000 final copies = ~20,000 ops.',
          'Ratio: roughly 2,500x fewer character copies.',
        ],
        conclusion: 'Always buffer fragments when assembling large strings dynamically.',
      },
    ],
    codeExamples: [
      {
        title: 'Building a CSV line safely in O(n) with proper quote escaping',
        language: 'python',
        runtimeVersion: 'Python 3.9.6',
        dependencies: 'None (standard library)',
        runCommand: 'python3 example.py',
        code: `def to_csv_row(values):
    escaped = []
    for v in values:
        s = str(v)
        if ',' in s or '"' in s:
            s = '"' + s.replace('"', '""') + '"'
        escaped.append(s)
    return ','.join(escaped)

print(to_csv_row(['Alice', 'Austin, TX', 'Said "hi"']))`,
        explanation: [
          'Each value is escaped once and appended to a list in O(1) amortized time.',
          '",".join(escaped) builds the final immutable string in one pass.',
          'Doubling internal quotes follows RFC 4180 CSV rules.',
        ],
        expectedOutput: `Alice,"Austin, TX","Said ""hi"""`,
        executionVerified: true,
        complexity: { time: 'O(total characters)', space: 'O(total characters)' },
      },
    ],
    practicalApplication: {
      summary: 'String immutability enables safe caching and reliable hash-map keys across runtimes.',
      realSystems: [
        { system: 'Hash Maps / Dictionaries', howUsed: 'Immutable string keys guarantee key hashes never change after insertion.' },
        { system: 'HTML / SQL Serializers', howUsed: 'Write chunks to a single buffered writer instead of allocating growing intermediate strings.' },
      ],
    },
    tradeoffs: {
      benefits: ['Immutable strings are thread-safe, hash-safe, and easy to reason about.'],
      costsAndLimits: ['Frequent small edits in loops require explicit buffer/join patterns.'],
      whenToUse: ['Use immutable strings for identifiers/keys and arrays/builders for assembly.'],
      whenNotToUse: ['Do not use naive += inside large loops over unbounded user data.'],
      alternatives: [
        { option: 'parts.join("") / StringBuilder', strengths: 'O(n) linear assembly', weaknesses: 'Two lines instead of one', bestFor: 'CSVs, logs, HTML builders' },
        { option: 'Mutable byte buffer (C / Uint8Array)', strengths: 'Zero extra copies on edits', weaknesses: 'Manual bounds/UTF-8 care', bestFor: 'Network parsers & codecs' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Expecting s.toUpperCase() to modify s in place.',
        whyItHappens: 'Forgetting strings are immutable and ignoring the returned new string.',
        howToAvoid: 'Assign the result: s = s.toUpperCase().',
      },
      {
        mistake: 'Using string.split(",") to parse real CSV files.',
        whyItHappens: 'Quoted fields like "Austin, TX" contain commas inside values.',
        howToAvoid: 'Use a standard RFC 4180 CSV parser module.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why are strings designed as immutable in Java, Python, Go, and JavaScript?',
        options: [
          'CPUs cannot overwrite text bytes',
          'So they are safe to share across code/threads and safe to use as hash-map keys without corrupting hashes',
          'Strings cannot contain digits otherwise',
          'Only arrays support loops',
        ],
        correctIndex: 1,
        explanation: 'If a string key mutated after being placed in a hash map, lookups would check the wrong bucket forever.',
      },
      {
        id: 'q2',
        question: 'What is the worst-case time cost of repeating s = s + chunk N times without compiler rope optimization?',
        options: ['O(1)', 'O(log N)', 'O(N^2)', 'O(2^N)'],
        correctIndex: 2,
        explanation: 'Copying the growing prefix every iteration sums 1 + 2 + ... + N = O(N^2).',
      },
    ],
    exercises: [
      {
        id: 'ex-les015-1',
        title: 'Refactor a slow log formatter',
        prompt: 'Rewrite a loop doing `out = out + "[" + level + "] " + msg + "\\n"` for 50,000 log lines into a linear-time implementation and state the time and space complexity.',
        requirements: ['Use an array/list buffer and single join.', 'State time/space bounds clearly.'],
        hints: ['lines.push(...) then lines.join("\\n").'],
        evaluationCriteria: ['Eliminates loop string concatenation.', 'Accurate O(total chars) analysis.'],
        solution: 'Collect formatted entries inside lines = [] via push(), then return lines.join("\\n"). Both time and space are O(total output characters).',
      },
    ],
    interviewConnection: {
      summary: 'Commonly tested inside coding warmups (palindrome, anagrams, string building) to verify hidden O(n^2) awareness.',
      qbankSubjects: ['programming-languages', 'dsa'],
      commonPrompts: ['Why are strings immutable in Java/Python?', 'Why does StringBuilder beat + inside loops?'],
      followUps: ['How does a hash map break if keys are mutable?'],
    },
    furtherLearning: [
      { title: 'Pointers, References, Stack vs Heap and Garbage Collection Basics', reason: 'Understand when arrays copy values vs share references.', lessonId: 'LES-016' },
      { title: 'Dynamic Arrays, Linked Lists, Stacks, Queues and Deques', reason: 'Study resizing cost behind push() and amortized O(1).', lessonId: 'LES-026' },
    ],
    references: [
      { title: 'RFC 4180: CSV Format Specification', url: 'https://datatracker.ietf.org/doc/html/rfc4180', kind: 'rfc', note: 'Defines proper CSV quoting and escaping rules.' },
      { title: 'Java StringBuilder Documentation', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html', kind: 'doc', note: 'Standard mutable buffer pattern for immutable string languages.' },
    ],
  },
  {
    id: 'LES-016',
    domainId: 'DOM-03',
    courseId: 'CRS-03',
    moduleId: 'MOD-03-02',
    lessonType: 'programming',
    difficulty: 'Intermediate',
    estimatedMinutes: 65,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-015'],
    relatedLessonIds: ['LES-017', 'LES-026', 'LES-040'],
    prevLessonId: 'LES-015',
    nextLessonId: 'LES-017',
    tags: ['pointers', 'references', 'stack', 'heap', 'aliasing', 'garbage-collection'],
    title: 'Pointers, References, Stack vs Heap and Garbage Collection Basics',
    summary:
      'Trace what sits on the call stack versus the heap, understand why mutating one variable can silently mutate another (aliasing), and see how garbage collectors reclaim memory.',
    outcomePreview:
      'You will predict reference-aliasing bugs reliably and distinguish stack lifetime from heap garbage collection.',
    whyItMatters:
      'Bugs like "I edited the copy but the original array changed too", stack overflows, and unexpected GC latency pauses all trace straight back to stack vs heap allocation and shared references.',
    learningObjectives: [
      'Distinguish automatic stack frame allocation from dynamic heap allocation.',
      'Predict mutation effects across aliased object/array references and shallow vs deep copies.',
      'Explain reachability-based mark-and-sweep garbage collection and why leaked references stop reclamation.',
    ],
    prerequisiteReview: [
      { concept: 'Arrays & Immutability', recap: 'Primitive values behave differently from mutable arrays/objects when reassigned.', lessonId: 'LES-015' },
    ],
    coreExplanation: {
      intuition:
        'A reference is like sharing a Google Docs link rather than emailing a PDF copy. If two people hold the same link (aliasing), edits made by either person immediately appear for both. Creating a fresh copy duplicates the document so edits stay isolated.',
      definition:
        'The call stack stores short-lived local function frames freed automatically on return (LIFO). The heap stores dynamically sized objects whose lifetimes outlive a single call. References (and C pointers) hold the address of a heap object rather than copying all its contents.',
      keyTerms: [
        { term: 'Call Stack', meaning: 'Fast contiguous per-thread region holding local variables and return addresses.' },
        { term: 'Heap', meaning: 'Larger shared region for dynamically sized or long-lived objects/arrays.' },
        { term: 'Aliasing', meaning: 'Two variable names referencing the exact same object in heap memory.' },
        { term: 'Mark-and-Sweep GC', meaning: 'Collector starts from roots (stack/globals), marks reachable objects, and frees unreachable ones.' },
      ],
      mechanics: [
        'Shallow copy ({ ...obj } or obj.slice()) copies only top-level fields; nested objects remain aliased!',
        'Manual languages (C/C++) require free/delete (risking leaks or use-after-free). Managed runtimes (Java/Python/JS/Go) run garbage collection. Rust enforces ownership/borrowing at compile time with zero GC.',
        'Reassigning a parameter (`arg = {}`) does NOT replace the caller variable; mutating `arg.x = 2` DOES mutate the shared heap object.',
      ],
      internalSteps: [
        'Allocate `{ items: [1] }` on heap at address 0xA0.',
        'Assign `a = 0xA0`, then `b = a` -> both store 0xA0 (alias).',
        'Mutate `b.items.push(2)` -> reads/writes 0xA0 -> `a.items` now equals `[1, 2]`.',
        'Once neither stack nor globals point to 0xA0, GC marks it unreachable and sweeps it.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les016-heap',
        kind: 'memory',
        title: 'Stack references pointing to one shared heap object',
        caption: 'a and b sit in the stack frame, both pointing to the exact same heap array at 0xA0.',
        explanation: 'A shallow copy duplicates only the outer box; nested arrays still share the same address unless cloned deeply.',
        items: [
          { label: 'Stack: a -> 0xA0', detail: 'Reference value (8 bytes)', tone: 'accent' },
          { label: 'Stack: b -> 0xA0', detail: 'Alias to same object', tone: 'warn' },
          { label: 'Heap @ 0xA0', detail: '[1, 2] (mutated via b!)', tone: 'danger' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'The shallow-copy nested-state bug',
        scenario: 'A developer writes `const copy = { ...user }` expecting `copy.tags.push("vip")` to leave `user.tags` untouched.',
        steps: [
          'Spread `{ ...user }` creates a new outer object on the heap.',
          'However, `copy.tags` copies the reference pointer to the SAME tags array on the heap.',
          'Pushing `"vip"` mutates `user.tags` as well.',
          'Using `structuredClone(user)` (or copying nested arrays explicitly) breaks the shared reference.',
        ],
        conclusion: 'Shallow cloning protects only the top level of an object tree.',
      },
    ],
    codeExamples: [
      {
        title: 'Demonstrating aliasing, shallow copy trap, and structuredClone',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (built-in structuredClone)',
        runCommand: 'node example.mjs',
        code: `const original = { name: 'Ada', tags: ['dev'] };
const shallow = { ...original };
shallow.tags.push('admin');
console.log('after shallow push:', original.tags);

const deep = structuredClone(original);
deep.tags.push('owner');
console.log('after deep push:', original.tags, '| deep:', deep.tags);`,
        explanation: [
          'shallow.tags points to the same array as original.tags, so pushing mutates both.',
          'structuredClone creates a fresh copy of nested arrays and objects.',
        ],
        expectedOutput: `after shallow push: [ 'dev', 'admin' ]
after deep push: [ 'dev', 'admin' ] | deep: [ 'dev', 'admin', 'owner' ]`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Stack/heap intuition prevents state corruption and latency spikes in production services.',
      realSystems: [
        { system: 'React State Updates', howUsed: 'State must be updated immutably (new reference) so React detects changes cleanly without aliased corruption.' },
        { system: 'JVM / Go Backend Services', howUsed: 'High allocation rates inside hot loops trigger frequent GC pauses, hurting p99 latency.' },
      ],
    },
    tradeoffs: {
      benefits: ['Passing references avoids copying megabytes of data on every function call.'],
      costsAndLimits: ['Shared mutable references create hard-to-trace aliasing bugs and thread race conditions.'],
      whenToUse: ['Pass references for large read-only data; clone deliberately before mutating across boundaries.'],
      whenNotToUse: ['Do not share mutable objects across requests, caches, or threads without strict locking or immutability.'],
      alternatives: [
        { option: 'Shallow clone', strengths: 'Cheap O(top keys)', weaknesses: 'Nested refs still shared', bestFor: 'Flat structs or intentional copy-on-write' },
        { option: 'Deep clone (structuredClone)', strengths: 'Total isolation', weaknesses: 'Slower O(all nodes)', bestFor: 'Small config snapshots' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Confusing reference reassignment with object mutation.',
        whyItHappens: 'Inside a function, x = {} changes only the local parameter binding, not the caller.',
        howToAvoid: 'Draw stack boxes and heap arrows whenever tracing tricky mutations.',
      },
      {
        mistake: 'Assuming garbage-collected languages cannot leak memory.',
        whyItHappens: 'Unbounded global caches, event listeners, or open timers keep references reachable forever.',
        howToAvoid: 'Bound caches with LRU/TTL limits and clean up listeners on unmount/close.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'When does a mark-and-sweep garbage collector free a heap object?',
        options: [
          'Immediately when created',
          'When it is no longer reachable from any root (stack frames, globals, active handles)',
          'After 60 seconds always',
          'Only when RAM hits 100%',
        ],
        correctIndex: 1,
        explanation: 'Reachability from roots determines liveness; unreferenced cycles are also collected safely by mark-and-sweep.',
      },
      {
        id: 'q2',
        question: 'What happens to original.scores after: const c = { ...original }; c.scores.push(9);',
        options: ['Nothing changes', '9 is appended to original.scores too because spread is shallow', 'Throws TypeError', 'Deletes original.scores'],
        correctIndex: 1,
        explanation: 'Object spread copies top-level property values; the nested scores array reference stays shared.',
      },
    ],
    exercises: [
      {
        id: 'ex-les016-1',
        title: 'Predict output of reference reassignment vs mutation',
        prompt: 'Trace `function f(o) { o.x = 2; o = { x: 9 }; } const a = { x: 1 }; f(a); console.log(a.x);` and explain each pointer step.',
        requirements: ['Draw/describe stack variables a and o and heap objects.'],
        hints: ['o starts pointing to { x: 1 }; then o is reassigned to a NEW object.'],
        evaluationCriteria: ['Correct final value (2) and clear explanation of why 9 does not overwrite a.'],
        solution: '1) a -> Obj1({x:1}).\n2) f receives copy of pointer: o -> Obj1.\n3) o.x = 2 mutates Obj1 to {x:2}.\n4) o = Obj2({x:9}) moves local o only; a still points to Obj1.\nOutput: 2.',
      },
    ],
    interviewConnection: {
      summary: 'Classic memory model check across Java, C++, Python, Go, and JavaScript interviews.',
      qbankSubjects: ['programming-languages'],
      commonPrompts: ['Explain stack vs heap memory.', 'Is Java/Python/JS pass-by-value or pass-by-reference? (pass-by-value of the reference)'],
      followUps: ['How does mark-and-sweep handle circular references compared to simple reference counting?'],
    },
    furtherLearning: [
      { title: 'Recursion, Base Cases and Converting Recursion to Iteration', reason: 'See what happens when stack frames grow too deeply.', lessonId: 'LES-017' },
      { title: 'Virtual Memory, Page Tables, TLB, Page Faults and Replacement', reason: 'Learn how the OS maps stack and heap addresses to physical RAM.', lessonId: 'LES-040' },
    ],
    references: [
      { title: 'MDN: Memory Management & Garbage Collection', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_management', kind: 'doc', note: 'Clear explanation of reachability and mark-and-sweep GC.' },
      { title: 'MDN: structuredClone()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone', kind: 'doc', note: 'Built-in deep clone algorithm and supported types.' },
    ],
  },
  {
    id: 'LES-017',
    domainId: 'DOM-03',
    courseId: 'CRS-03',
    moduleId: 'MOD-03-02',
    lessonType: 'programming',
    difficulty: 'Beginner',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-014', 'LES-016'],
    relatedLessonIds: ['LES-028', 'LES-030', 'LES-033'],
    prevLessonId: 'LES-016',
    nextLessonId: 'LES-018',
    tags: ['recursion', 'base-case', 'call-stack', 'dfs', 'iteration'],
    title: 'Recursion, Base Cases and Converting Recursion to Iteration',
    summary:
      'Design terminating recursive functions with clear base cases, trace call-stack growth visually, and convert deep recursion to an explicit heap stack safely.',
    outcomePreview:
      'You will write clean tree/nested-data traversals recursively and avoid stack overflow crashes on deep inputs.',
    whyItMatters:
      'Real data is frequently nested (JSON documents, file directories, comment threads, org charts, ASTs). Recursion expresses nested traversal concisely, yet uncontrolled depth crashes processes with RangeError/StackOverflowError.',
    learningObjectives: [
      'Write a valid base case and shrinking step that guarantees termination.',
      'Calculate auxiliary call-stack space complexity for a recursive function.',
      'Convert a recursive traversal into an equivalent iterative loop with an explicit stack.',
    ],
    prerequisiteReview: [
      { concept: 'Call Stack', recap: 'Every active function call consumes one frame on the bounded thread call stack.', lessonId: 'LES-016' },
    ],
    coreExplanation: {
      intuition:
        'Imagine opening nested Russian dolls looking for a note. Each step opens one doll and repeats the exact same rule on the smaller doll inside (recursive step) until you reach the tiny solid doll with no hollow inside (base case).',
      definition:
        'Recursion solves a problem by calling the same function on strictly smaller subproblems until reaching a trivial base case that returns directly without further calls.',
      keyTerms: [
        { term: 'Base Case', meaning: 'Stopping condition returning a direct answer without recursing.' },
        { term: 'Recursive Step', meaning: 'Breaks input into strictly smaller subproblem(s) progressing toward the base case.' },
        { term: 'Stack Overflow', meaning: 'Crash when call depth exhausts the fixed OS thread stack (~1 to 8 MB).' },
      ],
      mechanics: [
        'Each pending call holds local variables and its return address on the call stack until children finish.',
        'If input depth hits 100,000 nested items, recursion crashes the thread stack even when gigabytes of heap RAM remain free.',
        'Moving pending items into a manual heap array (`stack.push(...)`) removes the OS stack-size limit cleanly.',
      ],
      internalSteps: [
        'Check base case first before doing recursive work.',
        'Split or step strictly closer to base case.',
        'Combine child return values as frames unwind.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les017-stack',
        kind: 'memory',
        title: 'Call stack depth expanding and unwinding for fact(3)',
        caption: 'Memory peaks at the deepest call before returning answers upward.',
        explanation: 'fact(3) cannot multiply until fact(2) returns, which waits on fact(1). That waiting chain occupies O(n) stack space.',
        items: [
          { label: 'fact(3): waits on fact(2)', detail: 'Frame 1', tone: 'default' },
          { label: 'fact(2): waits on fact(1)', detail: 'Frame 2', tone: 'accent' },
          { label: 'fact(1): returns 1', detail: 'Base case hit (peak)', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Summing deeply nested JSON arrays safely',
        scenario: 'Input contains nested numbers like [1, [2, [3, 4]], 5] of unknown depth.',
        steps: [
          'Recursive version checks Array.isArray(x): if number, return x; else sum children.',
          'Iterative version initializes stack = [input], pops items, adds numbers, and pushes nested elements onto the heap array.',
          'Both return 15, while the iterative version handles 100,000-level nesting without crashing the OS stack.',
        ],
        conclusion: 'Recursion is clearest for bounded depth (like balanced trees); explicit stacks protect production parsers from hostile deep inputs.',
      },
    ],
    codeExamples: [
      {
        title: 'Recursive vs iterative nested array sum',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function sumRecursive(node) {
  if (typeof node === 'number') return node;
  let total = 0;
  for (const child of node) total += sumRecursive(child);
  return total;
}

function sumIterative(root) {
  let total = 0;
  const stack = [root];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (typeof cur === 'number') total += cur;
    else for (const child of cur) stack.push(child);
  }
  return total;
}

const sample = [1, [2, [3, 4]], 5];
console.log('recursive:', sumRecursive(sample), 'iterative:', sumIterative(sample));`,
        explanation: [
          'Both visit every element exactly once in O(total items) time.',
          'sumIterative uses a heap array instead of the fixed thread call stack.',
        ],
        expectedOutput: `recursive: 15 iterative: 15`,
        executionVerified: true,
        complexity: { time: 'O(N total elements)', space: 'O(D max nesting depth)' },
      },
    ],
    practicalApplication: {
      summary: 'Recursive structure drives file walkers, parsers, and tree/graph algorithms.',
      realSystems: [
        { system: 'JSON / HTML Parsers', howUsed: 'Enforce maximum nesting depth limits (e.g., 64 or 128 levels) or use explicit stacks to block DoS stack-overflow payloads.' },
        { system: 'Build Dependency Graphs', howUsed: 'DFS recursion resolves imports and spots cycles safely.' },
      ],
    },
    tradeoffs: {
      benefits: ['Matches tree/recursive data naturally with compact, readable code.'],
      costsAndLimits: ['Hidden call-stack memory overhead and risk of crashing on hostile/unbounded depth.'],
      whenToUse: ['Balanced trees (depth ~log N), small bounded ASTs, backtracking puzzles.'],
      whenNotToUse: ['Unvalidated user JSON depth or simple linear counting loops.'],
      alternatives: [
        { option: 'Recursion', strengths: 'Readable on trees/divide-conquer', weaknesses: 'Stack overflow risk on huge depth', bestFor: 'Balanced trees, quick DFS' },
        { option: 'Explicit heap stack', strengths: 'Safe at massive depth', weaknesses: 'Slightly longer code', bestFor: 'Production parsers & untrusted input' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Missing base case or forgetting to shrink the argument.',
        whyItHappens: 'Calls repeat forever until hitting Maximum call stack size exceeded.',
        howToAvoid: 'Write and test the base case first (empty input, leaf node, n <= 0).',
      },
      {
        mistake: 'Recomputing identical subproblems exponentially (naive recursive Fibonacci).',
        whyItHappens: 'fib(n-1) and fib(n-2) overlap massively without caching results.',
        howToAvoid: 'Cache results with memoization or switch to a simple bottom-up loop.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does naive recursion crash on a 50,000-node straight linked list even when 4 GB of RAM is free?',
        options: [
          'Arrays cannot exceed 1,000 items',
          'Each pending call occupies a frame on the small fixed thread call stack',
          'CPUs cannot count past 50,000',
          'Garbage collection stops working',
        ],
        correctIndex: 1,
        explanation: 'OS thread stacks are typically capped around 1 to 8 MB, far smaller than total heap RAM.',
      },
      {
        id: 'q2',
        question: 'What two ingredients must every terminating recursive function contain?',
        options: [
          'A class and a database',
          'A base case and a recursive step moving strictly closer to it',
          'Two global variables',
          'A try/catch block',
        ],
        correctIndex: 1,
        explanation: 'Without both a stopping condition and measurable progress toward it, recursion runs infinitely until stack overflow.',
      },
    ],
    exercises: [
      {
        id: 'ex-les017-1',
        title: 'Convert countdown to iterative and add depth guard',
        prompt: 'Write flattenIterative(arr) returning a flat array of numbers in original left-to-right order without recursion.',
        requirements: ['Preserve left-to-right ordering.', 'Use an explicit stack array.'],
        hints: ['Push children in reverse order so the leftmost child pops first!'],
        evaluationCriteria: ['Correct order preservation.', 'Zero recursive self-calls.'],
        solution: 'function flattenIterative(root) {\n  const out = [];\n  const stack = [root];\n  while (stack.length) {\n    const cur = stack.pop();\n    if (Array.isArray(cur)) {\n      for (let i = cur.length - 1; i >= 0; i--) stack.push(cur[i]);\n    } else out.push(cur);\n  }\n  return out;\n}',
      },
    ],
    interviewConnection: {
      summary: 'Directly underlies tree/graph DFS, divide-and-conquer, and DP follow-ups.',
      qbankSubjects: ['dsa', 'programming-languages'],
      commonPrompts: ['How would you convert a recursive DFS to iterative?', 'What is the auxiliary space complexity of recursion?'],
      followUps: ['Why do many production APIs reject JSON nested deeper than 64 or 100 levels?'],
    },
    furtherLearning: [
      { title: 'Error Handling, Modules, File I/O, Debugging and Basic Testing', reason: 'Handle failures cleanly and verify edge cases with automated assertions.', lessonId: 'LES-018' },
      { title: 'Binary Trees, BSTs, AVL Trees and Red-Black Trees', reason: 'Apply recursion directly across balanced tree operations.', lessonId: 'LES-030' },
    ],
    references: [
      { title: 'MDN: Recursion', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Recursion', kind: 'doc', note: 'Clear introductory reference on call frames and base cases.' },
      { title: 'Python Docs: sys.getrecursionlimit', url: 'https://docs.python.org/3/library/sys.html#sys.getrecursionlimit', kind: 'doc', note: 'Illustrates explicit runtime stack safety caps.' },
    ],
  },
  {
    id: 'LES-018',
    domainId: 'DOM-03',
    courseId: 'CRS-03',
    moduleId: 'MOD-03-02',
    lessonType: 'programming',
    difficulty: 'Beginner',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-016'],
    relatedLessonIds: ['LES-041', 'LES-053'],
    prevLessonId: 'LES-017',
    nextLessonId: 'LES-019',
    tags: ['error-handling', 'modules', 'file-io', 'debugging', 'unit-tests'],
    title: 'Error Handling, Modules, File I/O, Debugging and Basic Testing',
    summary:
      'Handle failures loudly instead of swallowing errors, close file handles safely, isolate code in small modules, debug systematically, and write Arrange-Act-Assert unit tests.',
    outcomePreview:
      'You will build modular, resilient functions that close resources reliably and prove correctness on edge cases.',
    whyItMatters:
      'Working on the happy path is easy. Production failures happen on missing files, malformed JSON, timeouts, and partial inputs. Clean error boundaries and automated unit assertions save hours of blind print-debugging.',
    learningObjectives: [
      'Choose explicit Result objects vs exceptions cleanly for expected vs unexpected failures.',
      'Guarantee file handles and resources close reliably using finally / with context managers.',
      'Write focused unit tests following Arrange-Act-Assert across normal and edge cases.',
    ],
    prerequisiteReview: [
      { concept: 'References & Heap', recap: 'Open files and buffers consume OS handles until explicitly closed.', lessonId: 'LES-016' },
    ],
    coreExplanation: {
      intuition:
        'A catch block that ignores an error is like disconnecting your car check-engine light: the dashboard looks quiet right until the engine seizes. Good error handling surfaces clear context at the boundary that actually knows how to recover or report.',
      definition:
        'Expected domain failures (bad user input, missing record) belong as explicit return values or typed error objects; unexpected faults (corrupt state, hardware crash) propagate safely up to a boundary that logs and cleans up resources via finally/using/with blocks.',
      keyTerms: [
        { term: 'Resource Leak', meaning: 'Failing to close files/sockets/locks on error paths until OS limits run out (EMFILE).' },
        { term: 'Result Type', meaning: 'Explicit return object like { ok: true, value } | { ok: false, error } for predictable failures.' },
        { term: 'Arrange-Act-Assert', meaning: 'Clear 3-step unit test layout: set up inputs, invoke behavior, assert output.' },
      ],
      mechanics: [
        'Never swallow errors inside empty catch {} blocks; attach context (filename, record ID) when wrapping or logging.',
        'Isolate pure parsing/validation logic inside small modules separate from disk/network I/O so unit tests run in milliseconds.',
        'Reproduce a bug with a failing minimal test before changing code, then keep that test forever as regression protection.',
      ],
      internalSteps: [
        'Open resource inside try (or Python with-statement).',
        'Parse and validate strictly; return explicit error on bad format.',
        'Run cleanup in finally regardless of success or thrown exception.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les018-aaa',
        kind: 'flowchart',
        title: 'Arrange-Act-Assert unit testing cycle',
        caption: 'Small isolated modules turn debugging from guesswork into repeatable proof.',
        explanation: 'Every test focuses on one clear behavior, making failures point immediately to the exact broken rule.',
        items: [
          { label: '1. Arrange', detail: 'Create explicit input & edge case', tone: 'default' },
          { label: '2. Act', detail: 'Call target function once', tone: 'accent' },
          { label: '3. Assert', detail: 'Check exact output or error', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Returning structured Result objects from a config parser',
        scenario: 'A CLI parses port numbers from user text that might be "8080", "abc", or "99999".',
        steps: [
          'Instead of crashing mid-loop with an uncaught exception, parsePort returns { ok: false, error: "..." } for invalid input.',
          'Callers are forced to check result.ok before using result.port.',
          'Three unit tests verify valid boundary ("65535"), non-numeric ("abc"), and out-of-range ("70000").',
        ],
        conclusion: 'Explicit failure values make invalid states obvious and straightforward to test.',
      },
    ],
    codeExamples: [
      {
        title: 'Pure parser returning Result + Node assert checks',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (built-in node:assert)',
        runCommand: 'node example.mjs',
        code: `import assert from 'node:assert/strict';

function parsePort(raw) {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > 65535) {
    return { ok: false, error: 'Port must be an integer between 1 and 65535' };
  }
  return { ok: true, value: n };
}

assert.deepEqual(parsePort('8080'), { ok: true, value: 8080 });
assert.equal(parsePort('abc').ok, false);
assert.equal(parsePort('70000').ok, false);
console.log('All 3 assertions passed');`,
        explanation: [
          'parsePort performs zero file or network I/O, making it instant to verify.',
          'node:assert/strict throws immediately if any expectation fails.',
        ],
        expectedOutput: `All 3 assertions passed`,
        executionVerified: true,
        commonWrongCode: {
          code: `try { parseAndSave(data); } catch (e) {} // silent failure!`,
          whyItFails: 'Swallowing exceptions hides corruption and returns fake success to users.',
        },
      },
    ],
    practicalApplication: {
      summary: 'Clean error handling and resource cleanup keep backend services stable under faults.',
      realSystems: [
        { system: 'Database Connection Pools', howUsed: 'Release connections inside finally blocks so one failed query never exhausts the pool.' },
        { system: 'CI Test Suites', howUsed: 'Unit tests protect pure modules on every pull request in seconds.' },
      ],
    },
    tradeoffs: {
      benefits: ['Fewer silent failures, zero leaked handles, faster debugging, safer refactors.'],
      costsAndLimits: ['Explicit validation and unit tests add small upfront effort paid back on the first bug caught.'],
      whenToUse: ['Return Result/errors for expected invalid user input; throw/abort for unrecoverable invariant bugs.'],
      whenNotToUse: ['Do not wrap every single line in redundant try/catch blocks that merely log and rethrow unchanged.'],
      alternatives: [
        { option: 'Result object', strengths: 'Makes failure explicit in signature', weaknesses: 'Caller must check ok flag', bestFor: 'Parsers, domain validation' },
        { option: 'Exceptions', strengths: 'Bubbles cleanly across layers', weaknesses: 'Hidden control flow', bestFor: 'Unexpected I/O or fatal faults' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Empty catch blocks hiding bugs.',
        whyItHappens: 'Trying to keep the app "not crashing" during demos.',
        howToAvoid: 'Log structured context and fail loudly or return an explicit degraded response.',
      },
      {
        mistake: 'Testing only happy-path inputs.',
        whyItHappens: 'Assuming valid inputs always arrive.',
        howToAvoid: 'Always test empty, null/invalid, boundary min/max, and duplicate cases.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why should file or database handles always be closed inside a finally block (or Python with-statement)?',
        options: [
          'It makes disk reads faster',
          'So cleanup runs even when an exception interrupts execution mid-function',
          'It encrypts the file automatically',
          'It skips error checks',
        ],
        correctIndex: 1,
        explanation: 'Without guaranteed cleanup, thrown errors leak OS file descriptors until new requests fail with EMFILE.',
      },
      {
        id: 'q2',
        question: 'What is the main advantage of separating pure parsing logic from file I/O?',
        options: [
          'Pure functions use zero RAM',
          'Pure logic can be unit-tested quickly and reliably without touching disk or network',
          'Files cannot hold strings',
          'It removes the need for modules',
        ],
        correctIndex: 1,
        explanation: 'Separating pure computation from side effects makes tests fast, deterministic, and isolated.',
      },
    ],
    exercises: [
      {
        id: 'ex-les018-1',
        title: 'Write 4 edge-case unit tests for an email validator',
        prompt: 'List Arrange-Act-Assert inputs and expected ok/error outcomes covering: normal email, missing "@", empty string, and whitespace-only input.',
        requirements: ['Separate input, call, and assertion.', 'Include at least 3 invalid edge cases.'],
        hints: ['Check trimmed length and presence of local + domain parts.'],
        evaluationCriteria: ['Covers valid, empty, whitespace, and malformed cases clearly.'],
        solution: '1) "a@b.co" -> ok: true.\n2) "ab.co" -> ok: false (missing @).\n3) "" -> ok: false (empty).\n4) "   " -> ok: false (whitespace only).',
      },
    ],
    interviewConnection: {
      summary: 'Evaluates engineering maturity: how cleanly you validate inputs, close resources, and test edge cases.',
      qbankSubjects: ['programming-languages', 'software-design-patterns'],
      commonPrompts: ['When should you throw an exception vs return an error value?', 'How do you prevent resource leaks on error paths?'],
      followUps: ['Why are empty catch blocks dangerous in distributed services?'],
    },
    furtherLearning: [
      { title: 'Propositional Logic, Boolean Algebra and De Morgan Laws', reason: 'Enter CS Mathematics (CRS-04) to strengthen formal reasoning.', lessonId: 'LES-019' },
      { title: 'File Systems, Inodes, File Descriptors, Journaling and fsync', reason: 'See what happens inside the OS kernel when a file handle leaks.', lessonId: 'LES-041' },
    ],
    references: [
      { title: 'Node.js Docs: assert module', url: 'https://nodejs.org/api/assert.html', kind: 'doc', note: 'Built-in strict assertion library for automated checks.' },
      { title: 'Python Docs: Compound statements (with)', url: 'https://docs.python.org/3/reference/compound_stmts.html#the-with-statement', kind: 'doc', note: 'Context manager protocol for guaranteed resource cleanup.' },
    ],
  },
];
