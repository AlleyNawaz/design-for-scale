import type { StudioCategory, StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface MathStudioSpec {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: StudioDifficulty;
  hours: number;
  folder: string;
  exportName: string;
  problem: string;
  caseId: string;
  skill: string;
  lessons: string[];
  phaseFocus: string[];
}

function buildProject(spec: MathStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  const category: StudioCategory = 'Algorithm engineering';
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category,
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic teaching model.`,
      'Keep results labeled as local educational models.',
      'Reject invalid input without inventing a proof or a production measurement.',
      'State that the starter does not run a computer-algebra system, a production cryptographic library, a SAT competition solver, or host execution of learner code.',
    ],
    prerequisites: spec.lessons.slice(0, 2),
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A calculator that prints a number can still skip a domain check, a proof obligation, or a floating-point limit.',
    educationalShortcuts: [
      'The starter keeps the teaching mathematics model in one process. It does not run a computer-algebra system, a production cryptographic library, a SAT competition solver, or host execution of learner code.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Publish a deterministic result for valid input.',
        'Reject invalid input.',
        'Keep a decision trace.',
        spec.problem,
      ],
      nonFunctional: [
        'The same input always publishes the same output.',
        'An invalid domain is rejected.',
        'The published result stays deterministic and labeled as a local educational model.',
        'Approximate floating-point output is labeled as approximate.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter ran a computer-algebra system, a production cryptographic library, or a SAT competition solver.',
        'A valid input publishes.',
        'The README says this is not a general-purpose mathematical system.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the mathematical rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach the mathematical rule without pretending a computer-algebra system is running.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Evaluate learner source with host eval', limitation: 'The course would expose the host environment.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the mathematical rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`, 'Valid input returns ok true.', 'Invalid input returns ok false.'],
      dataDesign: ['Teaching records keep the input, the result, and the trace.'],
      failureBoundaries: ['Invalid domain is rejected.', 'Division by zero is rejected where the project uses division.'],
      security: ['Use synthetic input only.', 'Do not evaluate learner source on the host.'],
      scaling: ['Keep the teaching input bounded.', 'Do not claim a production benchmark.'],
      tradeoffs: ['In-memory state is easy to test and disappears when the process exits.', 'Unit test the valid path and the reject path.'],
    },
    phases: spec.phaseFocus.map((focus, index) =>
      phase(
        index + 1,
        `${spec.folder}-${index + 1}`,
        focus,
        [`Complete the ${focus.toLowerCase()} step for ${spec.title}.`],
        [
          `Write the ${focus.toLowerCase()} behavior for ${spec.id}.`,
          `Keep the ${spec.folder} records synthetic and deterministic.`,
          `Record one invalid input that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not run a computer-algebra system, a production cryptographic library, a SAT competition solver, or host execution of learner code.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a computer-algebra system or a production cryptographic library.',
      'Tests use synthetic input only.',
      'Which mathematical rule was implemented?',
      'Which input was rejected?',
      'What does this starter not compute?',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['Which mathematical rule was implemented?', 'Which input was rejected?', 'What does this starter not compute?'],
    relatedLessonIds: spec.lessons,
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: MathStudioSpec[] = [
  {
    "id": "stu-math-truth-table",
    "title": "Interactive Truth-Table Generator",
    "shortDescription": "Evaluate a teaching Boolean formula and reject an unknown operator.",
    "difficulty": "Beginner",
    "hours": 12,
    "folder": "math-truth-table",
    "exportName": "createMathTruthTable",
    "problem": "A truth-table tool accepts an unknown operator and prints a guessed row. Foundations: propositions and truth tables. Input: a formula and variable names. Output: every assignment and the formula value. Algorithm: enumerate 2^n rows. Complexity: Theta(2^n). Correctness: each row uses the Boolean definition of the operators. Edge cases: empty formula, unknown operator, more than four variables. Testing: check A AND B, then reject A XOR B if XOR is outside the subset. Performance: bound n. Acceptance: valid formula publishes a table, invalid operator is rejected, a trace is kept.",
    "caseId": "ecs-math-formal-verify-hypothetical",
    "skill": "Boolean truth tables",
    "lessons": [
      "LES-019",
      "LES-020"
    ],
    "phaseFocus": [
      "Formula contract",
      "Operator rule",
      "Row enumeration",
      "Core implementation",
      "Unknown operator reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-set-ops",
    "title": "Set Operations Calculator",
    "shortDescription": "Compute union and intersection for teaching sets and reject an oversized universe.",
    "difficulty": "Beginner",
    "hours": 12,
    "folder": "math-set-ops",
    "exportName": "createMathSetOps",
    "problem": "A set calculator treats duplicates as extra members and accepts an unbounded universe. Foundations: sets, union, intersection, difference. Input: two finite sets. Output: the requested operation. Algorithm: normalize to unique members, then apply the definition. Complexity: linear in the input size for these operations. Correctness: a member is in the union if it is in either set. Edge cases: empty set, duplicate tokens, set larger than the teaching bound. Testing: union of {a,b,c} and {c,d}. Performance: bound the set size. Acceptance: a valid operation publishes, an oversized set is rejected, a trace is kept.",
    "caseId": "ecs-math-index-hypothetical",
    "skill": "Finite set operations",
    "lessons": [
      "LES-020",
      "LES-055"
    ],
    "phaseFocus": [
      "Set contract",
      "Normalize rule",
      "Operation rule",
      "Core implementation",
      "Oversized set reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-prime-explorer",
    "title": "Prime Number Explorer",
    "shortDescription": "Factor a teaching integer and reject a non-positive input.",
    "difficulty": "Beginner",
    "hours": 14,
    "folder": "math-prime-explorer",
    "exportName": "createMathPrimeExplorer",
    "problem": "A factoring helper accepts 0 and reports a guessed factor list. Foundations: primes and prime factorization. Input: a positive integer in the teaching bound. Output: the prime factors. Algorithm: trial division. Complexity: O(sqrt n) trial steps in the teaching bound. Correctness: the product of the factors equals n. Edge cases: 1, primes, composite numbers, values above the bound. Testing: 84 = 2 * 2 * 3 * 7. Performance: bound n. Acceptance: a valid integer publishes factors, a non-positive value is rejected, a trace is kept.",
    "caseId": "ecs-math-crypto-hypothetical",
    "skill": "Prime factorization",
    "lessons": [
      "LES-021",
      "LES-114"
    ],
    "phaseFocus": [
      "Integer contract",
      "Bound rule",
      "Factor rule",
      "Core implementation",
      "Non-positive reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-combinatorics",
    "title": "Combinatorics Calculator",
    "shortDescription": "Compute C(n,k) and P(n,k) and reject k greater than n.",
    "difficulty": "Beginner",
    "hours": 12,
    "folder": "math-combinatorics",
    "exportName": "createMathCombinatorics",
    "problem": "A counting helper uses permutations when the problem asked for combinations. Foundations: factorials, permutations, combinations. Input: n and k. Output: C(n,k) or P(n,k). Algorithm: multiplicative formula to limit overflow in the teaching bound. Complexity: O(k). Correctness: C(n,k) = P(n,k) / k!. Edge cases: k = 0, k > n, n above the bound. Testing: C(10,3) = 120 and P(10,3) = 720. Performance: bound n at 20. Acceptance: valid counts publish, k greater than n is rejected, a trace is kept.",
    "caseId": "ecs-math-password-space-hypothetical",
    "skill": "Combinations and permutations",
    "lessons": [
      "LES-021",
      "LES-023"
    ],
    "phaseFocus": [
      "Count contract",
      "Bound rule",
      "Combination rule",
      "Core implementation",
      "Invalid k reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-probability-sim",
    "title": "Probability Experiment Simulator",
    "shortDescription": "Compute a teaching probability and reject a trial count of zero.",
    "difficulty": "Beginner",
    "hours": 14,
    "folder": "math-probability-sim",
    "exportName": "createMathProbabilitySim",
    "problem": "A simulator reports a sample frequency as if it were the exact probability. Foundations: sample spaces and events. Input: favorable and total outcomes. Output: the exact ratio, labeled separately from any sample. Algorithm: divide after validating the domain. Complexity: constant. Correctness: P = favorable / total when total > 0. Edge cases: total 0, favorable greater than total, negative counts. Testing: 1 of 6 is 1/6. Performance: keep the teaching sample bounded. Acceptance: a valid ratio publishes, total 0 is rejected, a trace is kept.",
    "caseId": "ecs-math-hash-collision-hypothetical",
    "skill": "Exact probability ratios",
    "lessons": [
      "LES-023",
      "LES-024"
    ],
    "phaseFocus": [
      "Probability contract",
      "Domain rule",
      "Ratio rule",
      "Core implementation",
      "Zero total reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-graph-viz",
    "title": "Graph Visualization Tool",
    "shortDescription": "Count teaching graph components and reject an edge to an unknown vertex.",
    "difficulty": "Beginner",
    "hours": 16,
    "folder": "math-graph-viz",
    "exportName": "createMathGraphViz",
    "problem": "A graph helper draws an edge to a missing vertex and still reports a component count. Foundations: vertices, edges, connected components. Input: a vertex list and an edge list. Output: component count and a readable edge list. Algorithm: union-find or DFS on at most eight vertices. Complexity: linear in V+E for this bound. Correctness: two vertices share a component if a path exists. Edge cases: empty graph, unknown vertex, duplicate edge. Testing: A-B, B-C, C-A plus isolated D has 2 components. Performance: bound the graph at eight nodes. Acceptance: a valid graph publishes, an unknown vertex is rejected, a trace is kept.",
    "caseId": "ecs-math-routing-hypothetical",
    "skill": "Graph components",
    "lessons": [
      "LES-022",
      "LES-030"
    ],
    "phaseFocus": [
      "Graph contract",
      "Vertex rule",
      "Component rule",
      "Core implementation",
      "Unknown vertex reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-expr-parser",
    "title": "Mathematical Expression Parser",
    "shortDescription": "Parse a teaching arithmetic expression and reject division by zero.",
    "difficulty": "Intermediate",
    "hours": 18,
    "folder": "math-expr-parser",
    "exportName": "createMathExprParser",
    "problem": "A parser evaluates user text with host eval and divides by zero. Foundations: expressions, precedence, and parse trees. Input: a bounded arithmetic string. Output: the numeric value. Algorithm: recursive descent for + - * / and parentheses. Complexity: linear in the token count. Correctness: multiplication binds tighter than addition. Edge cases: unmatched parenthesis, division by zero, unknown token. Testing: 2 + 3 * 4 = 14. Performance: bound the input length. Acceptance: a valid expression publishes, division by zero is rejected, a trace is kept. This is not a full language parser.",
    "caseId": "ecs-math-float-money-hypothetical",
    "skill": "Expression parsing",
    "lessons": [
      "LES-044",
      "LES-019"
    ],
    "phaseFocus": [
      "Token contract",
      "Precedence rule",
      "Eval rule",
      "Core implementation",
      "Division by zero reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-modular-workbench",
    "title": "Modular Arithmetic Workbench",
    "shortDescription": "Compute a teaching modular product and reject a missing inverse.",
    "difficulty": "Intermediate",
    "hours": 18,
    "folder": "math-modular-workbench",
    "exportName": "createMathModularWorkbench",
    "problem": "A crypto worksheet asks for an inverse when gcd is not 1. Foundations: congruences and modular inverses. Input: a, b, and modulus m. Output: (a*b) mod m or the inverse of a. Algorithm: extended Euclid for inverses. Complexity: logarithmic in the modulus for Euclid. Correctness: an inverse exists iff gcd(a, m) = 1. Edge cases: modulus 0, non-coprime inverse, negative residues in the teaching subset. Testing: 7 inverse modulo 26 is 15, and 6 has no inverse modulo 26. Performance: bound the integers. Acceptance: a valid inverse publishes, a missing inverse is rejected, a trace is kept.",
    "caseId": "ecs-math-crypto-hypothetical",
    "skill": "Modular inverses",
    "lessons": [
      "LES-021",
      "LES-114"
    ],
    "phaseFocus": [
      "Modulus contract",
      "Gcd rule",
      "Inverse rule",
      "Core implementation",
      "Missing inverse reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-matrix-calc",
    "title": "Matrix Calculator",
    "shortDescription": "Multiply two teaching 2 by 2 matrices and reject a shape mismatch.",
    "difficulty": "Intermediate",
    "hours": 18,
    "folder": "math-matrix-calc",
    "exportName": "createMathMatrixCalc",
    "problem": "A matrix helper multiplies mismatched shapes and returns a guessed product. Foundations: matrix multiplication and transpose. Input: two matrices up to 3 by 3. Output: the product. Algorithm: row-column dots. Complexity: O(n^3) for square n. Correctness: each output entry is a dot product. Edge cases: empty matrix, shape mismatch, non-numeric cell. Testing: [[1,2],[3,4]] times [[5,6],[7,8]] = [[19,22],[43,50]]. Performance: bound n at 3. Acceptance: a valid product publishes, a shape mismatch is rejected, a trace is kept.",
    "caseId": "ecs-math-recommend-hypothetical",
    "skill": "Matrix multiplication",
    "lessons": [
      "LES-126",
      "LES-025"
    ],
    "phaseFocus": [
      "Shape contract",
      "Dot rule",
      "Product rule",
      "Core implementation",
      "Shape mismatch reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-graph-algos",
    "title": "Graph Algorithms Visualization",
    "shortDescription": "Trace a teaching BFS and reject a start vertex that is missing.",
    "difficulty": "Intermediate",
    "hours": 20,
    "folder": "math-graph-algos",
    "exportName": "createMathGraphAlgos",
    "problem": "A traversal demo starts at a missing vertex and still prints a path. Foundations: BFS, DFS, and connectivity. Input: vertices, edges, and a start vertex. Output: the visit order. Algorithm: BFS with a queue on a bounded graph. Complexity: O(V+E). Correctness: BFS visits a vertex when it is first reached. Edge cases: missing start, disconnected vertex, empty edge list. Testing: A-B, B-C from A visits A then B then C. Performance: bound the graph at eight nodes. Acceptance: a valid traversal publishes, a missing start is rejected, a trace is kept. Step 48 remains the fuller algorithm-trace route.",
    "caseId": "ecs-math-routing-hypothetical",
    "skill": "Graph traversal traces",
    "lessons": [
      "LES-022",
      "LES-031"
    ],
    "phaseFocus": [
      "Traversal contract",
      "Start rule",
      "Visit rule",
      "Core implementation",
      "Missing start reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-huffman",
    "title": "Huffman Compression Demonstration",
    "shortDescription": "Build teaching Huffman codes and reject an empty frequency table.",
    "difficulty": "Intermediate",
    "hours": 18,
    "folder": "math-huffman",
    "exportName": "createMathHuffman",
    "problem": "A compressor prints codes without checking that they form a prefix code. Foundations: entropy, prefix codes, and Huffman coding. Input: symbol frequencies. Output: a prefix code table. Algorithm: repeatedly merge the two lowest frequencies. Complexity: O(n log n) for n symbols. Correctness: no code is a prefix of another. Edge cases: empty table, one symbol, zero frequency. Testing: a:5, b:2, c:1, d:1 yields a prefix code. Performance: bound the alphabet. Acceptance: a valid table publishes, an empty table is rejected, a trace is kept. This is not a production compressor.",
    "caseId": "ecs-math-compression-hypothetical",
    "skill": "Huffman prefix codes",
    "lessons": [
      "LES-023",
      "LES-072"
    ],
    "phaseFocus": [
      "Frequency contract",
      "Merge rule",
      "Prefix rule",
      "Core implementation",
      "Empty table reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-automata",
    "title": "Finite Automata Simulator",
    "shortDescription": "Run a teaching DFA for an even number of 1s and reject a symbol outside the alphabet.",
    "difficulty": "Intermediate",
    "hours": 20,
    "folder": "math-automata",
    "exportName": "createMathAutomata",
    "problem": "A DFA demo accepts a symbol that is not 0 or 1. Foundations: DFA states and transitions. Input: a binary string. Output: accept or reject. Algorithm: follow the two-state even-parity machine. Complexity: linear in the string length. Correctness: the machine accepts iff the number of 1s is even. Edge cases: empty string, symbol 2, overlong input. Testing: 1010 accepts and 111 rejects. Performance: bound the string length. Acceptance: a valid string publishes accept or reject, a bad symbol is rejected, a trace is kept.",
    "caseId": "ecs-math-scheduling-hypothetical",
    "skill": "DFA simulation",
    "lessons": [
      "LES-044",
      "LES-019"
    ],
    "phaseFocus": [
      "Alphabet contract",
      "Transition rule",
      "Accept rule",
      "Core implementation",
      "Bad symbol reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-numeric-precision",
    "title": "Numerical Precision Explorer",
    "shortDescription": "Show a teaching float sum and reject a division by zero.",
    "difficulty": "Intermediate",
    "hours": 18,
    "folder": "math-numeric-precision",
    "exportName": "createMathNumericPrecision",
    "problem": "A money helper compares 0.1 + 0.2 with 0.3 by exact equality. Foundations: floating-point representation and rounding. Input: a named operation. Output: the computed value, labeled as floating point. Algorithm: evaluate the JavaScript operation and report the limitation. Complexity: constant. Correctness: the laboratory reports the language result, not a decimal identity. Edge cases: division by zero, NaN, integer cents as the alternative. Testing: 0.1 + 0.2 is 0.30000000000000004. Performance: constant work. Acceptance: a valid operation publishes, division by zero is rejected, a trace is kept.",
    "caseId": "ecs-math-float-money-hypothetical",
    "skill": "Floating-point limits",
    "lessons": [
      "LES-025",
      "LES-024"
    ],
    "phaseFocus": [
      "Numeric contract",
      "Float rule",
      "Integer alternative",
      "Core implementation",
      "Division by zero reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-proof-assistant",
    "title": "Formal Proof Assistant for a Controlled Logical Subset",
    "shortDescription": "Check a teaching implication proof and reject a missing premise.",
    "difficulty": "Advanced",
    "hours": 28,
    "folder": "math-proof-assistant",
    "exportName": "createMathProofAssistant",
    "problem": "A proof checker accepts a conclusion with no premise. Foundations: propositions, implication, and direct proof. Input: premises and a claimed conclusion in a tiny subset. Output: accepted or rejected with a reason. Algorithm: check a named rule such as modus ponens. Complexity: linear in the proof length. Correctness: modus ponens needs P and P implies Q. Edge cases: missing premise, unknown rule, empty proof. Testing: from P and P implies Q, conclude Q. Performance: bound the proof length. Acceptance: a valid proof publishes, a missing premise is rejected, a trace is kept. This is not a general proof assistant.",
    "caseId": "ecs-math-formal-verify-hypothetical",
    "skill": "Controlled proof checking",
    "lessons": [
      "LES-019",
      "LES-020"
    ],
    "phaseFocus": [
      "Proof contract",
      "Premise rule",
      "Modus ponens rule",
      "Core implementation",
      "Missing premise reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-symbolic-simplify",
    "title": "Symbolic Expression Simplifier",
    "shortDescription": "Rewrite a teaching Boolean expression and reject an unknown token.",
    "difficulty": "Advanced",
    "hours": 28,
    "folder": "math-symbolic-simplify",
    "exportName": "createMathSymbolicSimplify",
    "problem": "A simplifier rewrites an unknown token and claims the result is equivalent. Foundations: Boolean identities and De Morgan laws. Input: a bounded Boolean string. Output: a rewritten expression. Algorithm: apply a named identity. Complexity: linear in the expression length for the teaching rules. Correctness: a rewrite must preserve the truth table of the subset. Edge cases: unknown token, empty expression, nested not. Testing: !(A and B) becomes not A or not B. Performance: bound the expression length. Acceptance: a valid rewrite publishes, an unknown token is rejected, a trace is kept. This is not a computer-algebra system.",
    "caseId": "ecs-math-formal-verify-hypothetical",
    "skill": "Boolean rewriting",
    "lessons": [
      "LES-019",
      "LES-020"
    ],
    "phaseFocus": [
      "Rewrite contract",
      "Identity rule",
      "Equivalence rule",
      "Core implementation",
      "Unknown token reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-sat-edu",
    "title": "SAT Solver Educational Implementation",
    "shortDescription": "Check a tiny teaching formula and reject a variable count above the bound.",
    "difficulty": "Advanced",
    "hours": 30,
    "folder": "math-sat-edu",
    "exportName": "createMathSatEdu",
    "problem": "A SAT demo searches an unbounded formula and claims a competition solver. Foundations: SAT, certificates, and NP. Input: a tiny CNF formula. Output: sat or unsat for that instance. Algorithm: enumerate assignments up to the teaching bound. Complexity: exponential in the variable count. Correctness: a satisfying assignment is a certificate. Edge cases: empty formula, too many variables, unknown variable. Testing: a 3-variable teaching formula can be checked by substitution. Performance: bound variables at 8. Acceptance: a tiny formula publishes sat or unsat, an oversized formula is rejected, a trace is kept. P versus NP remains unsolved.",
    "caseId": "ecs-math-scheduling-hypothetical",
    "skill": "Educational SAT checking",
    "lessons": [
      "LES-025",
      "LES-019"
    ],
    "phaseFocus": [
      "CNF contract",
      "Bound rule",
      "Assignment rule",
      "Core implementation",
      "Oversized formula reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-graph-opt",
    "title": "Graph Optimization Workbench",
    "shortDescription": "Compute a teaching maximum flow and reject a negative capacity.",
    "difficulty": "Advanced",
    "hours": 30,
    "folder": "math-graph-opt",
    "exportName": "createMathGraphOpt",
    "problem": "A flow demo accepts a negative capacity and reports a guessed throughput. Foundations: flow networks, max flow, and min cut. Input: the teaching network. Output: max flow 5 for the documented instance. Algorithm: augmenting paths on the teaching graph. Complexity: bounded by the small instance. Correctness: a cut of capacity 5 is an upper bound, and a flow of 5 matches it. Edge cases: negative capacity, missing sink, disconnected sink. Testing: the teaching network has max flow 5. Performance: keep the network small. Acceptance: the teaching flow publishes, a negative capacity is rejected, a trace is kept. This is not a production capacity measurement.",
    "caseId": "ecs-math-routing-hypothetical",
    "skill": "Teaching maximum flow",
    "lessons": [
      "LES-022",
      "LES-031"
    ],
    "phaseFocus": [
      "Flow contract",
      "Capacity rule",
      "Cut rule",
      "Core implementation",
      "Negative capacity reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-ecc",
    "title": "Error-Correcting Code Implementation",
    "shortDescription": "Correct one teaching Hamming bit flip and reject a two-bit corruption as uncorrectable in this code.",
    "difficulty": "Advanced",
    "hours": 28,
    "folder": "math-ecc",
    "exportName": "createMathEcc",
    "problem": "A storage helper treats every checksum mismatch as a successful repair. Foundations: Hamming distance and Hamming (7,4). Input: a 4-bit teaching word and an optional flip index. Output: the recovered word after one flip. Algorithm: encode, optionally flip, compute the syndrome, correct one bit. Complexity: constant for (7,4). Correctness: distance 3 corrects one error. Edge cases: two flips, wrong length, non-bit symbol. Testing: flip one bit in 1011 and recover 1011. Performance: constant work. Acceptance: a single flip is corrected, a two-bit corruption is reported as beyond this code, a trace is kept.",
    "caseId": "ecs-math-error-correction-hypothetical",
    "skill": "Hamming single-bit correction",
    "lessons": [
      "LES-067",
      "LES-021"
    ],
    "phaseFocus": [
      "Code contract",
      "Encode rule",
      "Syndrome rule",
      "Core implementation",
      "Two-bit limit report",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-stats-engine",
    "title": "Statistical Analysis Engine",
    "shortDescription": "Compute teaching mean and median and reject an empty sample.",
    "difficulty": "Advanced",
    "hours": 28,
    "folder": "math-stats-engine",
    "exportName": "createMathStatsEngine",
    "problem": "A dashboard reports only the mean of an empty or tail-heavy sample. Foundations: mean, median, and percentiles. Input: a numeric sample. Output: mean, median, and a named percentile. Algorithm: sort for the median and use nearest rank for a teaching percentile. Complexity: O(n log n) for the sort. Correctness: the median of an odd sample is the middle ordered value. Edge cases: empty sample, one value, a single outlier. Testing: 10, 12, 11, 13, 80 has median 12. Performance: bound the sample size. Acceptance: a valid sample publishes summaries, an empty sample is rejected, a trace is kept. Correlation is not treated as causation.",
    "caseId": "ecs-math-perf-stats-hypothetical",
    "skill": "Sample summaries",
    "lessons": [
      "LES-024",
      "LES-023"
    ],
    "phaseFocus": [
      "Sample contract",
      "Mean rule",
      "Median rule",
      "Core implementation",
      "Empty sample reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-constraint-opt",
    "title": "Constraint Optimization Engine",
    "shortDescription": "Maximize a teaching linear objective and reject a negative coordinate outside the feasible region.",
    "difficulty": "Advanced",
    "hours": 30,
    "folder": "math-constraint-opt",
    "exportName": "createMathConstraintOpt",
    "problem": "A planner picks a point outside the feasible polygon and still reports an optimum. Foundations: linear programming and vertex optima. Input: the teaching constraints. Output: max 19 at (1,4). Algorithm: evaluate the objective at feasible vertices. Complexity: constant for the teaching polygon. Correctness: a linear objective on a polygon attains an optimum at a vertex. Edge cases: infeasible point, negative coordinate, empty constraint set. Testing: vertices include (1,4) with value 19. Performance: constant work for this 2D instance. Acceptance: the teaching optimum publishes, an infeasible point is rejected, a trace is kept. This is not a general LP solver.",
    "caseId": "ecs-math-scheduling-hypothetical",
    "skill": "Teaching linear programming",
    "lessons": [
      "LES-024",
      "LES-025"
    ],
    "phaseFocus": [
      "LP contract",
      "Feasible region rule",
      "Vertex rule",
      "Core implementation",
      "Infeasible point reject",
      "Review and report"
    ]
  },
  {
    "id": "stu-math-model-check",
    "title": "Model Checking Educational Environment",
    "shortDescription": "Check a teaching safety property on a tiny state graph and reject an unknown state.",
    "difficulty": "Advanced",
    "hours": 32,
    "folder": "math-model-check",
    "exportName": "createMathModelCheck",
    "problem": "A lock demo treats one successful run as a proof that two holders never occur. Foundations: state spaces, safety, and liveness. Input: a tiny teaching graph and a bad-state name. Output: whether the bad state is reachable. Algorithm: BFS on the finite graph. Complexity: linear in the finite state space. Correctness: if BFS never reaches the bad state, the teaching model satisfies the safety claim. Edge cases: unknown state, empty graph, a liveness claim that BFS alone does not prove. Testing: a graph that can reach two holders fails the safety check. Performance: bound the state count. Acceptance: a safe teaching model publishes, an unknown state is rejected, a trace is kept. This is not a production model checker.",
    "caseId": "ecs-math-formal-verify-hypothetical",
    "skill": "Finite safety checking",
    "lessons": [
      "LES-020",
      "LES-053"
    ],
    "phaseFocus": [
      "Model contract",
      "State rule",
      "Reachability rule",
      "Core implementation",
      "Unknown state reject",
      "Review and report"
    ]
  }
];

export const STUDIO_MATHEMATICS_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
