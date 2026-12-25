import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const CS_MATH_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-019',
    domainId: 'DOM-04',
    courseId: 'CRS-04',
    moduleId: 'MOD-04-01',
    lessonType: 'conceptual',
    difficulty: 'Beginner',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: [],
    relatedLessonIds: ['LES-013', 'LES-020'],
    prevLessonId: 'LES-018',
    nextLessonId: 'LES-020',
    tags: ['boolean-logic', 'truth-tables', 'de-morgan', 'logic-gates'],
    title: 'Propositional Logic, Boolean Algebra and De Morgan Laws',
    summary:
      'Simplify tangled if conditions, SQL WHERE predicates, and access rules accurately using truth tables, AND/OR/XOR logic, and De Morgan laws.',
    outcomePreview:
      'You will prove whether two complex boolean conditions match across every input and negate compound checks without bugs.',
    whyItMatters:
      'Permission bugs and broken query filters often come from flipping AND and OR incorrectly inside negated statements. Boolean algebra removes guesswork completely.',
    learningObjectives: [
      'Construct truth tables for AND, OR, NOT, XOR, and implication (A -> B).',
      'Apply De Morgan laws reliably to simplify negated compound conditions.',
      'Spot real-world SQL and authorization bugs caused by wrong negation logic.',
    ],
    prerequisiteReview: [],
    coreExplanation: {
      intuition:
        'Suppose a door unlocks only if you have both a badge AND a PIN. When is entry blocked? When you lack a badge OR lack a PIN (not both missing!). Flipping "and" to "or" when distributing "not" is the heart of De Morgan laws.',
      definition:
        'Propositional logic combines true/false statements (propositions) using logical operators. De Morgan laws state: !(A && B) is equivalent to (!A || !B), and !(A || B) is equivalent to (!A && !B).',
      keyTerms: [
        { term: 'Proposition', meaning: 'Statement that evaluates cleanly to either true or false.' },
        { term: 'XOR (Exclusive OR)', meaning: 'True when inputs differ (one true, one false), false when identical.' },
        { term: 'De Morgan Laws', meaning: 'Exact rewrite rules distributing negation across AND and OR by flipping the operator.' },
      ],
      mechanics: [
        'Use truth tables to verify refactoring on 2 or 3 variables (2^2 = 4 or 2^3 = 8 rows).',
        'In SQL, NOT (status = "paid" OR status = "shipped") equals status <> "paid" AND status <> "shipped" (watching out for NULL!).',
        'XOR is self-inverse: x ^ y ^ y === x, useful for finding an unpaired value in O(1) space.',
      ],
      internalSteps: [
        'List all combinations of true/false for each atomic variable.',
        'Evaluate original expression and simplified rewrite column by column.',
        'Confirm both columns match identically across every row.',
      ],
      formulasOrRules: ['!(A && B) === (!A || !B)', '!(A || B) === (!A && !B)', 'x ^ x === 0, x ^ 0 === x'],
    },
    diagrams: [
      {
        id: 'diag-les019-tt',
        kind: 'comparison',
        title: 'Truth table proving De Morgan law !(A && B) === (!A || !B)',
        caption: 'Both rightmost columns match identically on all 4 rows.',
        explanation: 'Whenever a refactoring touches security or billing predicates, checking all rows prevents inverted logic.',
        table: {
          headers: ['A', 'B', 'A && B', '!(A && B)', '!A || !B'],
          rows: [
            ['T', 'T', 'T', 'F', 'F'],
            ['T', 'F', 'F', 'T', 'T'],
            ['F', 'T', 'F', 'T', 'T'],
            ['F', 'F', 'F', 'T', 'T'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Fixing an inverted admin/owner guard',
        scenario: 'Code writes `if (!(isAdmin || isOwner)) return 403;` and a refactor mistakenly changes it to `if (!isAdmin || !isOwner) return 403;`.',
        steps: [
          'Take a normal owner who is NOT an admin: isAdmin=false, isOwner=true.',
          'Original: !(false || true) = !true = false (allowed in!).',
          'Broken refactor: !false || !true = true || false = true (403 blocked!).',
          'Correct De Morgan rewrite: `if (!isAdmin && !isOwner) return 403;`.',
        ],
        conclusion: 'Distributing NOT over OR always turns OR into AND.',
      },
    ],
    codeExamples: [
      {
        title: 'Exhaustively verifying De Morgan laws in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `let allMatch = true;
for (const a of [false, true]) {
  for (const b of [false, true]) {
    const law1 = !(a && b) === (!a || !b);
    const law2 = !(a || b) === (!a && !b);
    if (!law1 || !law2) allMatch = false;
  }
}
console.log('De Morgan verified across all 4 pairs:', allMatch);`,
        explanation: [
          'Testing all 2^2 input pairs exhaustively proves logical equivalence.',
          'This exact brute-force verification pattern catches subtle predicate bugs in unit tests.',
        ],
        expectedOutput: `De Morgan verified across all 4 pairs: true`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Boolean algebra governs query optimizers, firewalls, CPU circuits, and authorization code.',
      realSystems: [
        { system: 'CPU Logic Gates', howUsed: 'Physical NAND/NOR gates implement boolean algebra directly in silicon transistors.' },
        { system: 'SQL & Search Query Engines', howUsed: 'Optimizers rewrite complex WHERE filters using De Morgan and distributive laws to hit indexes.' },
      ],
    },
    tradeoffs: {
      benefits: ['Mathematically guaranteed equivalence eliminates guesswork when refactoring guards.'],
      costsAndLimits: ['SQL introduces a third value (NULL / UNKNOWN), so classical two-value truth tables need extra IS NULL checks.'],
      whenToUse: ['Simplifying negated flags, authorization checks, and multi-condition filters.'],
      whenNotToUse: ['Do not chain 6 operators on one line; extract named booleans (const isEligible = ...).'],
      alternatives: [
        { option: 'Named intermediate booleans', strengths: 'High human readability', weaknesses: 'Extra local variable lines', bestFor: 'Business rules & permissions' },
        { option: 'Decision table', strengths: 'Zero hidden combinations', weaknesses: 'Larger code footprint', bestFor: 'Complex pricing/policy matrices' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting to flip && to || (or || to &&) when pushing ! inside parentheses.',
        whyItHappens: 'Treating ! loosely like a minus sign without flipping the connective.',
        howToAvoid: 'Test with a single asymmetric case (true, false) immediately after rewriting.',
      },
      {
        mistake: 'Using double negation (!notDisabled) variable names.',
        whyItHappens: 'Legacy flags accumulate negative prefixes over time.',
        howToAvoid: 'Name booleans positively (isEnabled, hasAccess).',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which expression is ALWAYS equivalent to !(isAdmin || isOwner)?',
        options: ['!isAdmin || !isOwner', '!isAdmin && !isOwner', 'isAdmin && !isOwner', 'isAdmin || !isOwner'],
        correctIndex: 1,
        explanation: 'De Morgan law flips OR to AND when distributing NOT.',
      },
      {
        id: 'q2',
        question: 'When is A XOR B equal to true?',
        options: ['When both A and B are true', 'When both A and B are false', 'When A and B have opposite truth values', 'Always'],
        correctIndex: 2,
        explanation: 'XOR (exclusive OR) returns true if and only if exactly one operand is true.',
      },
    ],
    exercises: [
      {
        id: 'ex-les019-1',
        title: 'Simplify a double-negated filter safely',
        prompt: 'Rewrite `!(age < 18 || !hasVerifiedEmail)` without an outer negation, then check with (age=20, hasVerifiedEmail=false).',
        requirements: ['Eliminate outer ! cleanly.', 'Verify with the sample input.'],
        hints: ['Flip || to && and simplify !(!hasVerifiedEmail).'],
        evaluationCriteria: ['Correct rewrite age >= 18 && hasVerifiedEmail.', 'Matches test input (false).'],
        solution: '!(age < 18 || !hasVerifiedEmail) => !(age < 18) && !(!hasVerifiedEmail) => age >= 18 && hasVerifiedEmail.\nCheck (20, false): original !(false || true) = false; rewritten true && false = false.',
      },
    ],
    interviewConnection: {
      summary: 'Surfaces inside bit manipulation (XOR), auth predicate debugging, and SQL filter optimization.',
      qbankSubjects: ['cs-architecture', 'dsa'],
      commonPrompts: [
        'Find the single unique number in an array where every other number appears twice (XOR).',
        'Simplify a negated authorization predicate safely using De Morgan laws.',
      ],
      followUps: ['How does SQL NULL affect De Morgan negation?'],
    },
    furtherLearning: [
      { title: 'Sets, Relations, Functions and Mathematical Induction', reason: 'Step from single true/false expressions to collections and relational algebra.', lessonId: 'LES-020' },
      { title: 'Two Pointers, Sliding Window, Prefix Sums and Bit Manipulation', reason: 'Apply bitwise XOR and masks to compact problems.', lessonId: 'LES-029' },
    ],
    references: [
      { title: 'Wikipedia: De Morgan laws', url: 'https://en.wikipedia.org/wiki/De_Morgan%27s_laws', kind: 'guide', note: 'Formal statement in propositional logic and set theory.' },
      { title: 'PostgreSQL Docs: Logical Operators', url: 'https://www.postgresql.org/docs/current/functions-logical.html', kind: 'doc', note: 'Exact 3-valued truth table including NULL (UNKNOWN).' },
    ],
  },
  {
    id: 'LES-020',
    domainId: 'DOM-04',
    courseId: 'CRS-04',
    moduleId: 'MOD-04-01',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-019'],
    relatedLessonIds: ['LES-021', 'LES-022', 'LES-055'],
    prevLessonId: 'LES-019',
    nextLessonId: 'LES-021',
    tags: ['sets', 'relations', 'functions', 'induction', 'relational-algebra'],
    title: 'Sets, Relations, Functions and Mathematical Induction',
    summary:
      'Connect discrete math sets, Cartesian products, injective/bijective mappings, and induction proofs directly to SQL joins, hash uniqueness, and loop correctness.',
    outcomePreview:
      'You will map SQL set operations to mathematical sets and write clean base-case + inductive-step correctness proofs.',
    whyItMatters:
      'Relational databases are literally built on set theory and relations. Understanding bijections guarantees reversible URL shorteners; induction proves why algorithms work for every input size N, not just the 3 examples you tested.',
    learningObjectives: [
      'Map UNION, INTERSECT, EXCEPT, and CROSS JOIN to mathematical set operations.',
      'Distinguish injective (no collisions) and bijective (reversible 1-to-1) functions.',
      'Structure a valid mathematical induction proof (base case + inductive hypothesis + step).',
    ],
    prerequisiteReview: [
      { concept: 'Boolean Logic', recap: 'Set membership predicates rely on true/false logic.', lessonId: 'LES-019' },
    ],
    coreExplanation: {
      intuition:
        'Induction works like an endless line of dominoes: prove the first domino falls (base case), and prove that whenever domino k falls, domino k+1 must fall too (inductive step). Together, every domino down to infinity falls without checking them one by one.',
      definition:
        'A set is an unordered collection of distinct elements. A relation between sets A and B is a subset of their Cartesian product A x B (pairs). A function maps every input in domain A to exactly one output in codomain B. Induction proves a statement P(n) holds for all integers n >= n0.',
      keyTerms: [
        { term: 'Cartesian Product (A x B)', meaning: 'All ordered pairs (a, b); matches an unfiltered SQL CROSS JOIN.' },
        { term: 'Injective (1-to-1)', meaning: 'Distinct inputs never map to the same output (zero hash collisions).' },
        { term: 'Bijective', meaning: 'Both injective and surjective; perfectly reversible in both directions (like Base62 ID encoding).' },
        { term: 'Induction', meaning: 'Proof technique establishing P(0/1) and showing P(k) implies P(k+1).' },
      ],
      mechanics: [
        'SQL tables behave like bags (allowing duplicates unless PRIMARY KEY / DISTINCT enforces set uniqueness).',
        'A URL shortener needs an injective map from integer IDs to short strings so two URLs never collide; making it bijective lets you decode the ID straight back from the slug.',
        'Partial orders (reflexive, antisymmetric, transitive) model DAG dependencies and build orderings.',
      ],
      internalSteps: [
        'Induction template: State claim P(n).',
        'Prove base case P(1) explicitly by substitution.',
        'Assume P(k) holds (inductive hypothesis) and algebraically show P(k+1) follows.',
      ],
      formulasOrRules: ['Sum of first n integers: 1 + 2 + ... + n = n(n + 1) / 2', '|A x B| = |A| * |B|'],
    },
    diagrams: [
      {
        id: 'diag-les020-map',
        kind: 'comparison',
        title: 'Discrete math concepts mapped directly to engineering tools',
        caption: 'Every abstract term underpins concrete backend and database systems.',
        explanation: 'Seeing the engineering twin turns discrete math into a practical reasoning tool rather than memorized symbols.',
        table: {
          headers: ['Math Concept', 'Engineering Equivalent', 'Why It Matters'],
          rows: [
            ['Set Union / Diff', 'SQL UNION / EXCEPT, JS Set', 'Deduplication and permission diffs'],
            ['Cartesian Product', 'SQL CROSS JOIN / nested loop', 'Explains accidental row explosions'],
            ['Bijection', 'Base62 ID <-> short slug', 'Zero collision, reversible encoding'],
            ['Partial Order', 'DAG / build / migration order', 'Validates acyclic execution plans'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Proving 1 + 2 + ... + n = n(n + 1)/2 by induction',
        scenario: 'Explaining why a naive nested loop comparing every pair takes n(n-1)/2 = O(n^2) steps.',
        steps: [
          'Base case (n = 1): left side = 1; right side = 1(2)/2 = 1. True.',
          'Inductive hypothesis: assume 1 + 2 + ... + k = k(k + 1)/2.',
          'Step for k + 1: k(k + 1)/2 + (k + 1) = (k + 1)(k/2 + 1) = (k + 1)(k + 2)/2.',
          'Formula matches P(k + 1) exactly, so it holds for every positive integer n.',
        ],
        conclusion: 'Induction turns observed patterns into universal guarantees across all input sizes.',
      },
    ],
    codeExamples: [
      {
        title: 'Set operations mirroring SQL UNION, INTERSECT, and EXCEPT',
        language: 'python',
        runtimeVersion: 'Python 3.9.6',
        dependencies: 'None (standard library)',
        runCommand: 'python3 example.py',
        code: `role_read = {'orders', 'users', 'reports'}
role_edit = {'orders', 'inventory'}

print('UNION:', sorted(role_read | role_edit))
print('INTERSECT:', sorted(role_read & role_edit))
print('EXCEPT (read only):', sorted(role_read - role_edit))`,
        explanation: [
          'Python sets store distinct elements in O(1) average lookup time via hashing.',
          'Set difference computes missing or revoked permissions in one clean expression.',
        ],
        expectedOutput: `UNION: ['inventory', 'orders', 'reports', 'users']
INTERSECT: ['orders']
EXCEPT (read only): ['reports', 'users']`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Sets and relations directly clarify SQL joins, hash uniqueness, and permission reconciliation.',
      realSystems: [
        { system: 'Relational Databases', howUsed: 'Based on relational algebra (selection, projection, join, union, difference).' },
        { system: 'URL Shorteners & Encoders', howUsed: 'Use bijective integer-to-Base62 encoding to guarantee collision-free short codes.' },
      ],
    },
    tradeoffs: {
      benefits: ['Set operations eliminate duplicate-handling bugs; induction verifies loop invariants beyond spot checks.'],
      costsAndLimits: ['Hashing sets requires immutable hashable elements and O(N) extra memory.'],
      whenToUse: ['Membership checks, permission diffs, deduplication, and proving recursive/loop correctness.'],
      whenNotToUse: ['Do not use an unordered set when duplicate counts or original sequence order matter (use a Map/counter or List).'],
      alternatives: [
        { option: 'Set', strengths: 'Fast O(1) membership & dedupe', weaknesses: 'Drops duplicates & order', bestFor: 'Unique IDs, tags, permissions' },
        { option: 'Map / Frequency Table', strengths: 'Tracks counts & key-values', weaknesses: 'Slightly more memory', bestFor: 'Histograms, duplicate detection' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting the base case in an induction proof (or recursion!).',
        whyItHappens: 'Focusing only on the k -> k+1 step.',
        howToAvoid: 'Always prove the smallest valid input explicitly (n=0 or n=1).',
      },
      {
        mistake: 'Confusing SQL UNION (dedupes like a set) with UNION ALL (keeps duplicates).',
        whyItHappens: 'UNION performs an extra sort/hash dedupe step you may not need.',
        howToAvoid: 'Use UNION ALL when inputs are already disjoint to save CPU and memory.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which mathematical property guarantees that a hash/encoding function produces ZERO collisions?',
        options: ['Injective (1-to-1)', 'Reflexive', 'Symmetric', 'Constant'],
        correctIndex: 0,
        explanation: 'An injective function maps distinct inputs to distinct outputs, guaranteeing no two inputs collide.',
      },
      {
        id: 'q2',
        question: 'Which SQL query mirrors the Cartesian product A x B?',
        options: ['INNER JOIN', 'CROSS JOIN', 'EXCEPT', 'INTERSECT'],
        correctIndex: 1,
        explanation: 'CROSS JOIN pairs every row of A with every row of B, yielding |A| * |B| rows.',
      },
    ],
    exercises: [
      {
        id: 'ex-les020-1',
        title: 'Spot a Cartesian row explosion',
        prompt: 'Table users has 1,000 rows and roles has 50 rows. A developer writes `SELECT * FROM users, roles` forgetting the JOIN ON clause. How many rows return, and why?',
        requirements: ['Compute exact row count.', 'Name the math operation causing it.'],
        hints: ['|A x B| = |A| * |B|.'],
        evaluationCriteria: ['Accurate count 50,000.', 'Identifies Cartesian product / implicit CROSS JOIN.'],
        solution: '1,000 * 50 = 50,000 rows. Omitting the join predicate produces a Cartesian product pairing every user with every role.',
      },
    ],
    interviewConnection: {
      summary: 'Directly underlies SQL UNION vs UNION ALL, deduplication, Base62 encoding, and proving algorithm correctness.',
      qbankSubjects: ['dbms-sql', 'dsa'],
      commonPrompts: ['Explain SQL UNION vs UNION ALL.', 'Why does Base62 encoding of auto-increment IDs prevent collisions?'],
      followUps: ['When is a real-world hash function NOT injective? (Always when mapping larger inputs to fixed bits - Pigeonhole Principle)'],
    },
    furtherLearning: [
      { title: 'Combinatorics, Modular Arithmetic and Recurrence Relations', reason: 'Count keyspaces and solve divide-and-conquer algorithm recurrences.', lessonId: 'LES-021' },
      { title: 'Relational Model, Keys, Foreign Keys and Integrity Constraints', reason: 'Apply set theory directly to SQL schemas.', lessonId: 'LES-055' },
    ],
    references: [
      { title: 'PostgreSQL Docs: Combining Queries (UNION/INTERSECT/EXCEPT)', url: 'https://www.postgresql.org/docs/current/queries-union.html', kind: 'doc', note: 'Real SQL semantics of set operations.' },
      { title: 'Open Logic Project / Discrete Math Open Text', url: 'https://discrete.openmathbooks.org/dmoi3.html', kind: 'book', note: 'Free textbook covering sets, functions, and induction.' },
    ],
  },
  {
    id: 'LES-021',
    domainId: 'DOM-04',
    courseId: 'CRS-04',
    moduleId: 'MOD-04-01',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-020'],
    relatedLessonIds: ['LES-025', 'LES-090', 'LES-115'],
    prevLessonId: 'LES-020',
    nextLessonId: 'LES-022',
    tags: ['combinatorics', 'pigeonhole', 'modulo', 'recurrence', 'master-theorem'],
    title: 'Combinatorics, Modular Arithmetic and Recurrence Relations',
    summary:
      'Estimate keyspaces and brute-force costs with permutations/combinations, wrap indices with modulo, and solve algorithm recurrences like T(n) = 2T(n/2) + n.',
    outcomePreview:
      'You will size URL shortener lengths confidently, apply modular ring math, and explain why Merge Sort runs in O(n log n).',
    whyItMatters:
      'System design and security both rely on counting: how many short URLs fit in 7 Base62 characters, why collisions are inevitable (Pigeonhole Principle), and how quickly divide-and-conquer algorithms grow.',
    learningObjectives: [
      'Distinguish permutations (order matters) from combinations (order does not matter).',
      'Apply the Pigeonhole Principle and modular arithmetic to hashing and ring buffers.',
      'Estimate runtime of common recurrences (binary search, merge sort, linear scan) via recursion trees.',
    ],
    prerequisiteReview: [
      { concept: 'Bijection & Induction', recap: 'Counting distinct states shows when collisions become impossible vs guaranteed.', lessonId: 'LES-020' },
    ],
    coreExplanation: {
      intuition:
        'If 11 pigeons must sleep in 10 holes, at least one hole holds 2 or more pigeons. That simple Pigeonhole Principle proves lossless compression cannot shrink every file AND fixed-length hashes must eventually collide.',
      definition:
        'Permutations count ordered arrangements P(n, k) = n! / (n - k)!. Combinations count unordered subsets C(n, k) = n! / (k!(n - k)!). Modular arithmetic (a mod m) wraps integers cyclically into 0..m-1. A recurrence expresses a function in terms of smaller inputs (e.g., T(n) = 2T(n/2) + n).',
      keyTerms: [
        { term: 'Combination C(n, k)', meaning: 'Ways to pick k items when order does not matter (e.g., pairs of servers: n(n-1)/2).' },
        { term: 'Pigeonhole Principle', meaning: 'Mapping > M items into M buckets guarantees at least one collision.' },
        { term: 'Modular Arithmetic', meaning: 'Remainder arithmetic wrapping numbers around a circle of size m.' },
        { term: 'Recurrence Relation', meaning: 'Equation defining runtime of a recursive algorithm from smaller subproblems.' },
      ],
      mechanics: [
        'Base62 alphabet [0-9, a-z, A-Z] gives 62^7 ≈ 3.5 trillion unique 7-character URLs.',
        'Watch negative modulo in C/JS: (-1) % 5 returns -1, NOT 4! Always compute ((a % m) + m) % m for circular buffers.',
        'Recursion tree for T(n) = 2T(n/2) + n does n work at each of log2(n) levels -> O(n log n).',
      ],
      internalSteps: [
        'Binary search: T(n) = T(n/2) + O(1) -> log2(n) levels * 1 = O(log n).',
        'Merge sort: T(n) = 2T(n/2) + O(n) -> log2(n) levels * n = O(n log n).',
        'All-pairs graph check: C(n, 2) = n(n-1)/2 = O(n^2).',
      ],
      formulasOrRules: ['62^6 ≈ 56.8 billion; 62^7 ≈ 3.52 trillion', 'C(n, 2) = n(n - 1) / 2', 'Safe wrap: ((i % m) + m) % m'],
    },
    diagrams: [
      {
        id: 'diag-les021-tree',
        kind: 'flowchart',
        title: 'Merge Sort recursion tree T(n) = 2T(n/2) + n',
        caption: 'Total work sums to n at EVERY horizontal level across log2(n) levels.',
        explanation: 'Multiplying work-per-level (n) by number of levels (log2 n) gives O(n log n) directly without memorizing complex formulas.',
        items: [
          { label: 'Level 0: 1 call of n', detail: 'Work = n', tone: 'default' },
          { label: 'Level 1: 2 calls of n/2', detail: 'Work = n', tone: 'accent' },
          { label: 'Level 2: 4 calls of n/4', detail: 'Work = n', tone: 'accent' },
          { label: 'Level log2(n): n leaves', detail: 'Total = n * log2(n)', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Sizing URL shortener keyspace for 100 years',
        scenario: 'A service generates 1,000 new short URLs every second (~31.5 billion/year). Will 6 Base62 characters last 10 years?',
        steps: [
          '10 years * 31.5 billion/year = 315 billion short URLs needed.',
          '6 Base62 chars give 62^6 = 56.8 billion codes (runs out in < 2 years!).',
          '7 Base62 chars give 62^7 = 3.52 trillion codes (~111 years of headroom).',
        ],
        conclusion: 'Adding just 1 character multiplies Base62 capacity by 62x.',
      },
    ],
    codeExamples: [
      {
        title: 'Keyspace sizing and safe circular modulo in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const b62_6 = 62 ** 6;
const b62_7 = 62 ** 7;
console.log('62^6:', b62_6.toLocaleString('en-US'));
console.log('62^7:', b62_7.toLocaleString('en-US'));

const safeMod = (i, m) => ((i % m) + m) % m;
console.log('raw -1 % 5:', -1 % 5, '| safeMod(-1, 5):', safeMod(-1, 5));`,
        explanation: [
          '62^7 comfortably covers trillions of short links with room for random/encrypted IDs.',
          'safeMod prevents negative array index bugs when stepping backward around a ring buffer.',
        ],
        expectedOutput: `62^6: 56,800,235,584
62^7: 3,521,614,606,208
raw -1 % 5: -1 | safeMod(-1, 5): 4`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Counting and modulo underpin shorteners, gossip/mesh scaling, cryptography, and ring buffers.',
      realSystems: [
        { system: 'Microservice Mesh Pairs', howUsed: 'Full mesh between N services forms C(N, 2) links (100 services = 4,950 edges), showing why hub/gateway patterns exist.' },
        { system: 'Hash Rings & Ring Buffers', howUsed: 'Modulo arithmetic maps unbounded keys cleanly into fixed slot ranges.' },
      ],
    },
    tradeoffs: {
      benefits: ['Quick counting catches impossible capacities before writing a single line of code.'],
      costsAndLimits: ['Large combinatorics ignore birthday-paradox collision risk if keys are chosen randomly (check CRS-05).'],
      whenToUse: ['Estimating ID length, brute-force password strength, shard count, and recurrence runtime.'],
      whenNotToUse: ['Do not multiply huge factorials naively in fixed-width floats (use logarithms or BigInt).'],
      alternatives: [
        { option: 'Recursion tree', strengths: 'Visual, builds intuition', weaknesses: 'Slightly verbose', bestFor: 'Learning & interview explanations' },
        { option: 'Master Theorem', strengths: 'Fast formula lookup', weaknesses: 'Easy to forget cases', bestFor: 'Quick verification of T(n)=aT(n/b)+f(n)' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting negative modulo stays negative in JS, Java, Go, and C.',
        whyItHappens: 'Those languages define % as remainder, not mathematical modulo.',
        howToAvoid: 'Use ((i % m) + m) % m when indexing circular queues backward.',
      },
      {
        mistake: 'Using naive hash % N for distributed server routing.',
        whyItHappens: 'Adding 1 server changes N to N+1 and remaps almost every cached key.',
        howToAvoid: 'Use consistent hashing (CRS-21) when cluster membership changes dynamically.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'If 1,000 servers communicate directly with every other server in a full mesh, roughly how many pairwise connections exist?',
        options: ['1,000', '~500,000 (n(n-1)/2)', '10,000', '100'],
        correctIndex: 1,
        explanation: 'C(1000, 2) = 1000 * 999 / 2 = 499,500 pairwise connections.',
      },
      {
        id: 'q2',
        question: 'What is the runtime of T(n) = T(n/2) + O(1)?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'Halving the problem size each step with constant work takes log2(n) steps (like binary search).',
      },
    ],
    exercises: [
      {
        id: 'ex-les021-1',
        title: 'Estimate minimum code length for alphanumeric order codes',
        prompt: 'An app uses uppercase letters + digits (36 chars) for order IDs and plans for 1 billion total orders. Is 5 characters enough? What about 6?',
        requirements: ['Compute 36^5 and 36^6.', 'State safety headroom.'],
        hints: ['36^5 is ~60 million.'],
        evaluationCriteria: ['Accurate powers and clear yes/no decision.'],
        solution: '36^5 = 60,466,176 (too small for 1 billion).\n36^6 = 2,176,782,336 (~2.17x headroom; 7 chars gives 78 billion if avoiding easy guessing).',
      },
    ],
    interviewConnection: {
      summary: 'Frequently tested directly in URL shortener estimation, full-mesh scaling, and complexity derivation.',
      qbankSubjects: ['high-level-design', 'dsa'],
      commonPrompts: ['Why are 7 Base62 characters enough for a URL shortener?', 'Why is T(n)=2T(n/2)+n equal to O(n log n)?'],
      followUps: ['Why does Pigeonhole Principle guarantee hash collisions?'],
    },
    furtherLearning: [
      { title: 'Graphs, Trees, DAGs, Connectivity and Real Engineering Models', reason: 'Model networks, dependencies, and hierarchies using graph theory.', lessonId: 'LES-022' },
      { title: 'Big O, Big Omega, Big Theta and Amortized Complexity', reason: 'Formalize algorithm growth rates next inside DSA.', lessonId: 'LES-025' },
    ],
    references: [
      { title: 'Introduction to Algorithms (CLRS) - Divide-and-Conquer', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', kind: 'book', note: 'Authoritative textbook reference for recurrences and Master Theorem.' },
      { title: 'MDN: Remainder (%) operator', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Remainder', kind: 'doc', note: 'Documents negative remainder semantics in JavaScript.' },
    ],
  },
  {
    id: 'LES-022',
    domainId: 'DOM-04',
    courseId: 'CRS-04',
    moduleId: 'MOD-04-02',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-020'],
    relatedLessonIds: ['LES-030', 'LES-032'],
    prevLessonId: 'LES-021',
    nextLessonId: 'LES-025',
    tags: ['graphs', 'trees', 'dag', 'adjacency-list', 'modeling'],
    title: 'Graphs, Trees, DAGs, Connectivity and Real Engineering Models',
    summary:
      'Model networks, package managers, social follows, and microservice calls accurately as directed/undirected graphs, trees, and DAGs using adjacency lists vs matrices.',
    outcomePreview:
      'You will pick the right graph representation based on density and spot when a problem is actually a Tree or DAG.',
    whyItMatters:
      'Nearly every complex system maps to nodes and edges: npm dependencies, Git commits, road maps, CI pipelines, and database query plans. Choosing the wrong representation wastes huge RAM (e.g., an N x N matrix for millions of users).',
    learningObjectives: [
      'Classify real systems into undirected graphs, directed graphs, weighted graphs, DAGs, or trees.',
      'Compare adjacency list O(V + E) memory against adjacency matrix O(V^2) memory.',
      'Verify the defining property of a tree (connected, acyclic, exactly V - 1 edges).',
    ],
    prerequisiteReview: [
      { concept: 'Relations & Partial Orders', recap: 'A graph is literally a set of vertices V plus a relation (edge set E) between pairs.', lessonId: 'LES-020' },
    ],
    coreExplanation: {
      intuition:
        'A city road map is a graph: intersections are vertices (nodes), roads are edges. One-way streets make edges directed; travel time turns edges weighted; a family tree forbids looping back to your own ancestor (acyclic).',
      definition:
        'A graph G = (V, E) consists of vertices V and edges E connecting pairs of vertices. A Directed Acyclic Graph (DAG) has one-way edges and zero cycles. A Tree is a connected undirected graph with zero cycles (always |E| = |V| - 1).',
      keyTerms: [
        { term: 'Directed vs Undirected', meaning: 'Twitter/X follows are directed (A->B != B->A); Facebook friendships are undirected.' },
        { term: 'DAG', meaning: 'Directed Acyclic Graph: enables valid topological ordering (used in Git, Airflow, CI builds).' },
        { term: 'Sparse vs Dense', meaning: 'Real social/web graphs are sparse (E << V^2), favoring adjacency lists.' },
      ],
      mechanics: [
        'Adjacency list stores each node neighbor array: space O(V + E), fast neighbor iteration.',
        'Adjacency matrix stores V x V booleans/weights: space O(V^2), O(1) edge-exists lookup, disastrous RAM for large sparse graphs.',
        'A cycle in a package/course dependency DAG makes installation/scheduling impossible without breaking a link.',
      ],
      internalSteps: [
        'Identify what entity is a vertex (e.g., service, user, task).',
        'Identify edge directionality, weight, and whether cycles are allowed.',
        'Choose adjacency list (default for sparse graphs) or matrix (tiny dense graphs).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les022-rep',
        kind: 'comparison',
        title: 'Adjacency List vs Adjacency Matrix',
        caption: 'Memory and lookup trade-offs for a graph with V vertices and E edges.',
        explanation: 'For 100,000 users with 50 friends each (~5M edges), an adjacency matrix would demand 10 billion booleans (~10 GB) whereas an adjacency list uses ~40 MB.',
        table: {
          headers: ['Operation', 'Adjacency List', 'Adjacency Matrix'],
          rows: [
            ['Space Complexity', 'O(V + E)', 'O(V^2)'],
            ['Check edge (u, v)', 'O(degree(u))', 'O(1)'],
            ['Iterate neighbors of u', 'O(degree(u))', 'O(V)'],
            ['Best suited for', 'Social, web, maps, DAGs', 'Tiny dense graphs'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Sizing a social-network graph representation',
        scenario: '1,000,000 users average 100 follow edges each (100M edges).',
        steps: [
          'Adjacency matrix needs 1,000,000^2 = 1 trillion cells (~1 TB even at 1 byte per cell!).',
          'Adjacency list stores 100M 4-byte IDs = ~400 MB (+ small per-user list header).',
          'Adjacency list uses over 2,000x less memory for sparse real-world graphs.',
        ],
        conclusion: 'Almost all real-world software graphs are sparse, so default to adjacency lists.',
      },
    ],
    codeExamples: [
      {
        title: 'Representing a course dependency DAG as an adjacency list',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const dag = {
  'CRS-01': ['CRS-03', 'CRS-04'],
  'CRS-03': ['CRS-06'],
  'CRS-04': ['CRS-06'],
  'CRS-06': [],
};

const edgeCount = Object.values(dag).reduce((sum, list) => sum + list.length, 0);
console.log('Vertices:', Object.keys(dag).length, '| Edges:', edgeCount);
console.log('Unlocks after CRS-01:', dag['CRS-01']);`,
        explanation: [
          'Each key maps directly to outgoing neighbor edges (dependent courses).',
          'Memory scales strictly with vertices + actual edges, never V^2.',
        ],
        expectedOutput: `Vertices: 4 | Edges: 4
Unlocks after CRS-01: [ 'CRS-03', 'CRS-04' ]`,
        executionVerified: true,
        complexity: { time: 'O(V + E) scan', space: 'O(V + E)' },
      },
    ],
    practicalApplication: {
      summary: 'Graph models directly power infrastructure tools and discovery features.',
      realSystems: [
        { system: 'Git Commit History & Airflow/CI', howUsed: 'Represent commits and pipeline tasks strictly as DAGs so execution order is well-defined.' },
        { system: 'Maps & Routing Engines', howUsed: 'Model intersections and weighted roads as sparse directed graphs for Dijkstra/A* routing.' },
      ],
    },
    tradeoffs: {
      benefits: ['Expresses arbitrary many-to-many relationships cleanly and unlocks battle-tested traversal algorithms.'],
      costsAndLimits: ['Deep cyclic graphs require visited sets to avoid infinite loops; distributed graph sharding is hard.'],
      whenToUse: ['Dependencies, networks, routing, permissions, recommendations, social feeds.'],
      whenNotToUse: ['Do not spin up a dedicated graph database just for simple 1-level parent/child SQL foreign keys.'],
      alternatives: [
        { option: 'Adjacency list', strengths: 'Compact on sparse data', weaknesses: 'Linear neighbor edge check', bestFor: 'Default for almost all apps' },
        { option: 'Adjacency matrix', strengths: 'Instant O(1) edge check', weaknesses: 'Quadratic RAM', bestFor: 'Dense small graphs (< 1k nodes)' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Traversing a graph without a visited set.',
        whyItHappens: 'Forgetting cycles exist when moving from trees to general graphs.',
        howToAvoid: 'Mark nodes visited immediately when pushing onto BFS queue / DFS stack.',
      },
      {
        mistake: 'Assuming every undirected acyclic graph is a single connected tree.',
        whyItHappens: 'Disconnected components form a forest, not one tree.',
        howToAvoid: 'Check both acyclic AND connected (|E| = |V| - 1 for connected component).',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'A connected undirected tree has 12 vertices. Exactly how many edges must it have?',
        options: ['10', '11', '12', '24'],
        correctIndex: 1,
        explanation: 'Every tree on V vertices has exactly V - 1 edges (12 - 1 = 11). Adding one more creates a cycle.',
      },
      {
        id: 'q2',
        question: 'Which property distinguishes a DAG from a general directed graph?',
        options: ['Edges have equal weight', 'It contains zero directed cycles', 'Every node has at most 2 edges', 'It uses an adjacency matrix'],
        correctIndex: 1,
        explanation: 'A DAG (Directed Acyclic Graph) forbids directed loops, guaranteeing a valid topological order exists.',
      },
    ],
    exercises: [
      {
        id: 'ex-les022-1',
        title: 'Classify 4 software systems as graph types',
        prompt: 'Classify each as Tree, DAG, Weighted Directed Graph, or Undirected Graph: (1) HTML DOM, (2) Git commit history, (3) Road navigation map, (4) Two-way mutual friendship graph.',
        requirements: ['State directedness and cycle/weight allowance for each.'],
        hints: ['Can merge commits have 2 parents? Yes (DAG, not tree!).'],
        evaluationCriteria: ['Accurate classification for all 4 real-world systems.'],
        solution: '1) HTML DOM: Tree (single root, one parent per node).\n2) Git commits: DAG (merge commits give nodes multiple parents, no cycles).\n3) Road map: Weighted directed graph (one-way streets + travel time).\n4) Mutual friendships: Undirected graph (symmetric edges, cycles allowed).',
      },
    ],
    interviewConnection: {
      summary: 'Graph representation choices decide whether coding and HLD solutions fit in memory and time bounds.',
      qbankSubjects: ['dsa', 'high-level-design'],
      commonPrompts: ['Adjacency list vs matrix trade-offs?', 'Why must build/CI dependencies form a DAG?'],
      followUps: ['How do you verify a directed graph has no cycles? (Kahn topological sort / DFS 3-color)'],
    },
    furtherLearning: [
      { title: 'Big O, Big Omega, Big Theta and Amortized Complexity', reason: 'Begin core DSA (`CRS-06`) now that discrete math foundations are complete.', lessonId: 'LES-025' },
      { title: 'Graph Traversal (BFS, DFS), Topological Sort and Shortest Paths', reason: 'Run shortest-path and cycle-detection algorithms on these graph models.', lessonId: 'LES-032' },
    ],
    references: [
      { title: 'Visualgo: Graph Data Structures', url: 'https://visualgo.net/en/graphds', kind: 'guide', note: 'Interactive visualizer comparing adjacency lists and matrices.' },
      { title: 'Wikipedia: Directed acyclic graph', url: 'https://en.wikipedia.org/wiki/Directed_acyclic_graph', kind: 'guide', note: 'Properties and topological ordering theorem.' },
    ],
  },
];
