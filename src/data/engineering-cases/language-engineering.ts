import type { EngineeringCaseStudy } from '@/domain/engineering-case';

const ACCESSED = '2026-12-27';

function hypotheticalCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: EngineeringCaseStudy['difficulty'];
  architectureType: string;
  problem: string;
  components: Array<{ name: string; responsibility: string }>;
  decisionTitle: string;
  followUp: string;
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: 'Developer infrastructure',
    difficulty: input.difficulty,
    learningObjectives: [
      'Separate this hypothetical design from any named company architecture.',
      'Trace the language, runtime, or compiler decision that the design must get right.',
      'Name remaining failure modes after the chosen control is applied.',
    ],
    prerequisites: ['LES-004', 'LES-016'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Compilers', 'Runtimes', 'Types', 'Memory'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: ['LES-004', 'LES-014', 'LES-016'],
    relatedPathIds: ['path-lang-fundamentals', 'path-compiler-engineering'],
    glossaryTerms: ['Latency', 'Availability', 'Consistency', 'Fault tolerance'],
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'hypothetical_scenario',
    architectureType: input.architectureType,
    studySequence: [
      'Read LES-004 and LES-016.',
      'Study this hypothetical design.',
      'Complete the language challenge.',
      'Open the language engineering labs and trace the related model.',
    ],
    problemBackground: {
      system: 'A hypothetical teaching system, not a named company architecture.',
      purpose: input.problem,
      users: 'Language implementers, compiler engineers, and on-call operators.',
      problem: input.problem,
      whyInteresting: 'Language failures look like application bugs until the parse, type, runtime, or collector evidence is read.',
    },
    requirements: {
      functional: ['Keep the declared language rule.', 'Reject or stop an invalid program.', 'Record enough evidence to debug a failure.'],
      nonFunctional: ['Keep failure domains explicit.', 'Label educational assumptions separately from measurements.'],
      performance: ['Educational target: name the delay sources. Do not treat this case as a measured SLA.'],
      availability: ['A type error, runtime error, or collector pause should fail visibly.'],
      security: ['Do not execute untrusted source on the host just to make a demo succeed.'],
      data: ['The teaching runtime keeps only the documented subset state.'],
      operational: ['Troubleshooting uses labeled simulations. This case does not run a production compiler.'],
    },
    claims: [
      { statement: 'This case is a hypothetical engineering scenario created for teaching.', kind: 'hypothetical_example', sourceIds: [] },
      { statement: 'A working happy path does not prove that types, memory, or concurrency rules will survive the failure case.', kind: 'engineering_interpretation', sourceIds: [] },
      { statement: 'The identifiers and timings in this case are educational assumptions, not measurements from a live system.', kind: 'educational_assumption', sourceIds: [] },
    ],
    architecture: {
      components: input.components,
      dataFlow: ['A learner or service submits source.', 'The front end parses and checks the program.', 'The runtime executes or rejects it.', 'The operator records the evidence.'],
      communication: ['Source text and diagnostics in the teaching design.'],
      storage: ['Tokens, trees, environments, and heap objects for the teaching design.'],
      externalDependencies: ['A real system would use a compiler or runtime. This case does not run one on the host.'],
      failureBoundaries: ['A syntax or type error stops compilation.', 'A runtime error stops the teaching interpreter.'],
    },
    diagrams: [
      {
        id: `${input.id}-flow`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Hypothetical language flow for teaching.',
        explanation: 'The source reaches the front end, the checker, and the runtime. Each step is an explicit language decision.',
        items: input.components.map((item) => ({ label: item.name, detail: item.responsibility, tone: 'default' as const })),
      },
    ],
    decisions: [
      {
        id: `${input.id}:lang-choice`,
        title: input.decisionTitle,
        context: 'Teams want a small language and also need predictable errors and safe execution.',
        problem: 'An undocumented language design is easy to start and hard to debug when parsing, types, or memory fail.',
        constraints: ['Keep the invariant.', 'Record the parse, type, or runtime evidence.'],
        alternatives: [
          { name: 'Run the source on the host and hope', summary: 'Fast and unsafe.' },
          { name: 'Use a documented subset and record diagnostics', summary: 'More work and a failure that can be tested.' },
        ],
        chosenApproach: 'Document the language decision and test the failure path.',
        reasoning: 'Operators cannot repair a compiler or runtime state they cannot name.',
        tradeoffs: ['More records to maintain.', 'Faster diagnosis when a language control fails.'],
        risks: ['A secondary limit such as a step cap or heap size can still be forgotten.'],
        consequences: ['Reviewers test the failure path, not only the happy path.'],
        reconsiderWhen: ['The system is a single local script with no untrusted source.'],
      },
    ],
    scalingChallenges: ['Larger programs need step and memory limits.', 'Optimization can hide source locations.', 'Concurrent tasks can lose updates.'],
    failureScenarios: [
      { title: 'Invalid program accepted', whatHappens: 'A syntax or type error reaches execution.', architectureResponse: 'The front end rejects the program and keeps the diagnostic.', remainingVulnerability: 'A later stage can still fail on a runtime value the type checker did not model.' },
      { title: 'Lost update or leaked object', whatHappens: 'Two tasks race or an unreachable object stays allocated.', architectureResponse: 'The operator inspects the schedule or the reachability trace.', remainingVulnerability: 'A teaching schedule is not every real interleaving.' },
    ],
    lessons: {
      important: ['Read diagnostics before changing the runtime.', 'Separate a teaching VM from a production VM.', 'Keep this case hypothetical.'],
      misconceptions: ['A successful parse proves the program is correct.', 'A garbage collector prevents every leak.'],
      tradeoffs: ['Stronger checks reject more programs and catch more mistakes before execution.'],
      recommendations: ['Use the language engineering labs.', 'Label simulations.', 'Keep unpublished architecture out of the case.'],
      relatedConcepts: ['Parsing', 'Types', 'Garbage collection'],
      furtherQuestions: ['Which evidence would change first?', 'What happens when the subset limit is reached?'],
    },
    challenges: [
      {
        id: `${input.id}:lang-review`,
        title: input.decisionTitle,
        kind: 'architecture_decision',
        prompt: 'Choose how this hypothetical system should expose and recover its language failure.',
        requirements: ['Name the evidence to collect.', 'Name a failure test.', 'State remaining risk.'],
        alternatives: ['Run the source on the host.', 'Collect parse, type, or runtime evidence and then repair.'],
        evaluationCriteria: ['The answer names a testable failure.', 'The answer stays hypothetical.'],
        referenceDiscussion: 'Collect the evidence, test the failure, and keep the scenario hypothetical.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'What should an engineer inspect first when a program fails and the cause is unclear?', options: ['Only the CSS bundle', 'Tokens, parse errors, types, and the runtime trace'], correctIndex: 1, explanation: 'Language symptoms need front-end and runtime evidence, not page styling.' },
      { id: `${input.id}:q2`, question: 'Why is this case labeled hypothetical?', options: ['It copies a confidential compiler design', 'It is a teaching scenario and not a documented company architecture'], correctIndex: 1, explanation: 'The case must stay separate from named company infrastructure.' },
    ],
    sources: [],
  };
}

function documentedDocsCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  organization: string;
  architectureType: string;
  system: string;
  purpose: string;
  problem: string;
  fact: string;
  secondFact: string;
  interpretation: string;
  sourceId: string;
  sourceTitle: string;
  publisher: string;
  url: string;
  sourceClaims: string[];
  limitation: string;
  components: Array<{ name: string; responsibility: string }>;
  followUp: string;
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: 'Developer infrastructure',
    difficulty: 'intermediate',
    learningObjectives: [
      'Separate the published documentation facts from later engineering interpretation.',
      'Explain the documented language or runtime behavior without inventing internals.',
      'Name one operational limit that the documentation itself describes.',
    ],
    prerequisites: ['LES-004', 'LES-016'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Bytecode', 'Virtual machines', 'Types', 'Ownership'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: ['LES-004', 'LES-013', 'LES-016'],
    relatedPathIds: ['path-lang-fundamentals', 'path-vm-engineering'],
    glossaryTerms: ['Latency', 'Consistency', 'Availability'],
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'documented_product_docs',
    organization: input.organization,
    architectureType: input.architectureType,
    studySequence: [
      'Read the related published lesson.',
      'Open the cited documentation.',
      'Separate verified facts from interpretation.',
      'Practice the related laboratory.',
    ],
    problemBackground: {
      system: input.system,
      purpose: input.purpose,
      users: 'Engineers who operate or design against the documented product.',
      problem: input.problem,
      whyInteresting: 'The documentation states the product behavior. This case does not add unpublished internals.',
    },
    requirements: {
      functional: ['Follow the documented product behavior.', 'Keep teaching claims inside the cited page.'],
      nonFunctional: ['Do not invent benchmarks or private architecture.'],
      performance: ['This case does not publish a measured latency or throughput number.'],
      availability: ['Documented runtime limits remain in force.'],
      security: ['Do not include credentials or private data.'],
      data: ['Execution or type behavior follows the cited documentation.'],
      operational: ['Operators must still read the documentation for the version they run.'],
    },
    claims: [
      { statement: input.fact, kind: 'verified_public_fact', sourceIds: [input.sourceId] },
      { statement: input.secondFact, kind: 'verified_public_fact', sourceIds: [input.sourceId] },
      { statement: input.interpretation, kind: 'engineering_interpretation', sourceIds: [input.sourceId] },
      { statement: `This case follows documentation accessed on ${ACCESSED}. Later product versions may differ.`, kind: 'educational_assumption', sourceIds: [input.sourceId] },
    ],
    architecture: {
      components: input.components,
      dataFlow: ['Source or bytecode enters the documented implementation.', 'The implementation checks or executes according to the cited page.', 'A later reader observes that documented behavior.'],
      communication: ['Compiler or runtime interfaces described by the documentation.'],
      storage: input.components.map((item) => item.name),
      externalDependencies: ['The installed product version and its configuration.'],
      failureBoundaries: ['A later product version may change the documented default or wording.'],
    },
    diagrams: [
      {
        id: `${input.id}-flow`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Based on the cited product documentation.',
        explanation: 'The diagram follows the cited documentation and does not add unpublished internal components.',
        items: input.components.map((item) => ({ label: item.name, detail: item.responsibility, tone: 'default' as const })),
      },
    ],
    decisions: [
      {
        id: `${input.id}:docs-choice`,
        title: 'Use the documented behavior rather than a guessed internal design',
        context: 'Teams often generalize one language implementation to every other implementation.',
        problem: 'A design copied from another product can violate the documented execution or type rules.',
        constraints: ['Stay inside the cited documentation.', 'Do not invent private metrics.'],
        alternatives: [
          { name: 'Assume every runtime works the same way', summary: 'Simple and often wrong.' },
          { name: 'Follow the cited product documentation', summary: 'More reading and a claim that can be checked.' },
        ],
        chosenApproach: 'Cite the documentation and keep interpretation separate.',
        reasoning: 'Operators need the product rule, not a blended myth.',
        tradeoffs: ['Less dramatic storytelling.', 'Claims that a reader can verify.'],
        risks: ['Documentation can change after the access date.'],
        consequences: ['The case stays checkable.'],
        reconsiderWhen: ['The installed major version differs from the cited page.'],
      },
    ],
    scalingChallenges: ['A different implementation can change bytecode or type erasure details.', 'Runtime configuration changes the observed behavior.'],
    failureScenarios: [
      { title: 'Documented implementation limit', whatHappens: 'A program meets a documented check, validation, or ownership rule.', architectureResponse: 'The operator follows the cited rule.', remainingVulnerability: 'A later product version may change the default.' },
    ],
    lessons: {
      important: ['Cite the documentation.', 'Separate interpretation.', 'Do not invent internals.'],
      misconceptions: ['Every language implementation uses the same bytecode or type representation.'],
      tradeoffs: ['Stronger checks and validation reject more programs and catch more mistakes earlier.'],
      recommendations: ['Read the cited page.', 'Check the installed version.'],
      relatedConcepts: ['Bytecode', 'Types', 'Virtual machines'],
      furtherQuestions: ['Which documented limit matters for this workload?'],
    },
    challenges: [
      {
        id: `${input.id}:docs-review`,
        title: 'Apply the documented rule',
        kind: 'architecture_decision',
        prompt: 'State the documented behavior and one operational consequence.',
        requirements: ['Cite the public fact.', 'Name one limit.', 'Do not invent a benchmark.'],
        alternatives: ['Guess the internal design.', 'Use the cited documentation.'],
        evaluationCriteria: ['The answer stays inside the cited facts.', 'The answer does not invent metrics.'],
        referenceDiscussion: 'Use the cited documentation and keep interpretation labeled.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'What must this case avoid?', options: ['Citing the documentation', 'Inventing unpublished internals or benchmarks'], correctIndex: 1, explanation: 'Documented cases stay inside public sources.' },
      { id: `${input.id}:q2`, question: 'Why might a later reader need to recheck the source?', options: ['Documentation never changes', 'The cited page can change after the access date'], correctIndex: 1, explanation: 'The case records an access date and does not freeze future product behavior.' },
    ],
    sources: [
      {
        id: input.sourceId,
        title: input.sourceTitle,
        publisher: input.publisher,
        url: input.url,
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: input.sourceClaims,
        limitation: input.limitation,
      },
    ],
  };
}

export const LANGUAGE_ENGINEERING_CASES: EngineeringCaseStudy[] = [
  documentedDocsCase({
    id: 'ecs-cpython-bytecode-docs',
    title: 'CPython bytecode and the dis module',
    shortDescription: 'A documentation study of CPython bytecode inspection through the dis module, without claiming this app runs CPython.',
    organization: 'Python',
    architectureType: 'Bytecode interpreter documentation',
    system: 'CPython bytecode inspection, as described in the Python dis documentation.',
    purpose: 'Teach that Python implementations can compile to bytecode before interpretation.',
    problem: 'Learners often say an interpreted language never compiles.',
    fact: 'Python documentation says the dis module supports the analysis of CPython bytecode by disassembling it.',
    secondFact: 'The same documentation says the CPython bytecode this module takes as input is used by the compiler and the interpreter.',
    interpretation: 'This is documentation about CPython bytecode inspection. It does not mean every Python implementation uses the same bytecode, and this app does not run CPython.',
    sourceId: 'python-dis',
    sourceTitle: 'Python documentation: dis, Disassembler for Python bytecode',
    publisher: 'Python Software Foundation',
    url: 'https://docs.python.org/3/library/dis.html',
    sourceClaims: [
      'The dis module supports the analysis of CPython bytecode by disassembling it.',
      'The CPython bytecode this module takes as input is used by the compiler and the interpreter.',
    ],
    limitation: 'The case follows the Python 3 dis page accessed on 2026-12-27. Other Python implementations and later versions can differ.',
    components: [
      { name: 'Python source', responsibility: 'Provide the program text.' },
      { name: 'CPython bytecode', responsibility: 'Hold the compiled instruction stream for that implementation.' },
      { name: 'dis output', responsibility: 'Show the documented disassembly for inspection.' },
    ],
    followUp: 'ecs-jvm-structure-docs',
  }),
  documentedDocsCase({
    id: 'ecs-jvm-structure-docs',
    title: 'JVM frames and the operand stack',
    shortDescription: 'A documentation study of JVM structure, including frames and the operand stack described in the Java Virtual Machine Specification.',
    organization: 'Oracle',
    architectureType: 'Stack-based virtual machine',
    system: 'The Java Virtual Machine, as described in JVM Specification chapter 2 for Java SE 21.',
    purpose: 'Teach the documented JVM frame and operand-stack model.',
    problem: 'Learners need a public description of a production VM rather than a guessed internal design.',
    fact: 'The JVM Specification says a frame is used to store data and partial results, and that each frame has its own array of local variables and its own operand stack.',
    secondFact: 'The same specification says each frame contains a last-in-first-out stack known as its operand stack.',
    interpretation: 'The teaching stack VM on the language route is not the JVM. The specification is the source for JVM claims.',
    sourceId: 'jvms-ch2',
    sourceTitle: 'The Java Virtual Machine Specification, Java SE 21, Chapter 2',
    publisher: 'Oracle',
    url: 'https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html',
    sourceClaims: [
      'The JVM Specification describes the structure of the Java Virtual Machine.',
      'A JVM frame includes an operand stack used during instruction execution.',
    ],
    limitation: 'The case follows the Java SE 21 specification chapter accessed on 2026-12-27. Later specification editions can differ.',
    components: [
      { name: 'Class file', responsibility: 'Supply bytecode and metadata to the VM.' },
      { name: 'Frame', responsibility: 'Hold the state of one method invocation.' },
      { name: 'Operand stack', responsibility: 'Hold intermediate values for instructions.' },
    ],
    followUp: 'ecs-wasm-intro-docs',
  }),
  documentedDocsCase({
    id: 'ecs-typescript-erasure-docs',
    title: 'TypeScript static checking and type erasure',
    shortDescription: 'A documentation study of TypeScript static type checking and the fact that type annotations are erased when TypeScript emits JavaScript.',
    organization: 'Microsoft',
    architectureType: 'Typed layer over JavaScript',
    system: 'TypeScript, as described in the TypeScript handbook page on basic types.',
    purpose: 'Teach that TypeScript types are a static check and do not remain as runtime JavaScript types.',
    problem: 'Learners often expect TypeScript annotations to change runtime behavior.',
    fact: 'The TypeScript handbook says a static type-checker like TypeScript uses type information and tells us when things might be going off the rails before the code runs.',
    secondFact: 'The same handbook says type annotations were completely erased in the emitted JavaScript and that type annotations never change the runtime behavior of the program.',
    interpretation: 'A successful TypeScript check is not a proof that every runtime value will match the annotation after JavaScript runs. This app does not run tsc on learner programs.',
    sourceId: 'ts-basic-types',
    sourceTitle: 'TypeScript Handbook: The Basics',
    publisher: 'Microsoft',
    url: 'https://www.typescriptlang.org/docs/handbook/2/basic-types.html',
    sourceClaims: [
      'TypeScript is a static type-checker that reports problems before the code runs.',
      'Type annotations are erased from emitted JavaScript and never change runtime behavior.',
    ],
    limitation: 'The handbook page was accessed on 2026-12-27 and showed a last-updated date of 2026-12-21. Later handbook edits can change wording.',
    components: [
      { name: 'TypeScript source', responsibility: 'Carry types and JavaScript-compatible syntax.' },
      { name: 'Type checker', responsibility: 'Report static type errors.' },
      { name: 'Emitted JavaScript', responsibility: 'Run without the erased annotations.' },
    ],
    followUp: 'ecs-rust-ownership-docs',
  }),
  documentedDocsCase({
    id: 'ecs-rust-ownership-docs',
    title: 'Rust ownership and moves',
    shortDescription: 'A documentation study of Rust ownership, moves, and the rule that a value has one owner at a time.',
    organization: 'Rust project',
    architectureType: 'Ownership and borrowing',
    system: 'Rust ownership, as described in The Rust Programming Language chapter on ownership.',
    purpose: 'Teach ownership as a documented memory-management rule, not as garbage collection.',
    problem: 'Learners often describe Rust as a garbage-collected language.',
    fact: 'The Rust Book says each value in Rust has an owner, and there can only be one owner at a time.',
    secondFact: 'The same chapter says that when the owner goes out of scope, the value is dropped.',
    interpretation: 'Ownership is a compile-time lifetime rule. It is not the same mechanism as a tracing garbage collector.',
    sourceId: 'rust-ownership',
    sourceTitle: 'The Rust Programming Language: What is Ownership?',
    publisher: 'Rust project',
    url: 'https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html',
    sourceClaims: [
      'Each value in Rust has an owner.',
      'There can only be one owner at a time.',
      'When the owner goes out of scope, the value is dropped.',
    ],
    limitation: 'The case follows the Rust Book ownership chapter accessed on 2026-12-27. Later editions can change examples or wording.',
    components: [
      { name: 'Owner binding', responsibility: 'Hold the value.' },
      { name: 'Move', responsibility: 'Transfer ownership to another binding.' },
      { name: 'Drop', responsibility: 'Release the value when the owner leaves scope.' },
    ],
    followUp: 'ecs-cpython-bytecode-docs',
  }),
  documentedDocsCase({
    id: 'ecs-wasm-intro-docs',
    title: 'WebAssembly as a validated portable code format',
    shortDescription: 'A documentation study of WebAssembly as a portable low-level code format with validation and embedder-controlled imports.',
    organization: 'WebAssembly Community Group',
    architectureType: 'Portable virtual instruction set',
    system: 'WebAssembly, as described in the core specification introduction.',
    purpose: 'Teach WebAssembly validation and the lack of ambient operating-system access.',
    problem: 'Learners often treat WebAssembly as unrestricted native code in the browser or host.',
    fact: 'The WebAssembly specification introduction describes WebAssembly as a safe, portable, low-level code format designed for efficient execution and compact representation.',
    secondFact: 'The same introduction says WebAssembly provides no ambient access to the computing environment, and any interaction can only be performed by invoking functions provided by the embedder.',
    interpretation: 'A host still decides which capabilities to provide. Validation is not the same as unrestricted native execution.',
    sourceId: 'wasm-intro',
    sourceTitle: 'WebAssembly Specification: Introduction',
    publisher: 'WebAssembly Community Group',
    url: 'https://webassembly.github.io/spec/core/intro/introduction.html',
    sourceClaims: [
      'WebAssembly is a safe, portable, low-level code format.',
      'WebAssembly code is validated.',
      'WebAssembly provides no ambient access to the computing environment; the embedder supplies imported functions.',
    ],
    limitation: 'The introduction page was accessed on 2026-12-27 and identified WebAssembly 3.0 dated 2026-12-11. Later specification editions can differ.',
    components: [
      { name: 'Module', responsibility: 'Carry validated WebAssembly code.' },
      { name: 'Validator', responsibility: 'Reject modules that break the documented rules.' },
      { name: 'Embedder', responsibility: 'Supply the imports the module may call.' },
    ],
    followUp: 'ecs-typescript-erasure-docs',
  }),
  hypotheticalCase({
    id: 'ecs-parse-recovery-hypothetical',
    title: 'Hypothetical parser that accepts a broken teaching program',
    shortDescription: 'A teaching scenario where a missing semicolon is ignored and a later stage runs a partial tree.',
    difficulty: 'beginner',
    architectureType: 'Parser error recovery',
    problem: 'A teaching compiler continues after a syntax error and produces a misleading result.',
    components: [
      { name: 'Lexer', responsibility: 'Produce tokens for the subset.' },
      { name: 'Parser', responsibility: 'Reject or recover from a missing semicolon.' },
      { name: 'Later stage', responsibility: 'Refuse to run a program that did not parse.' },
    ],
    decisionTitle: 'Stop execution when the subset does not parse',
    followUp: 'ecs-type-mismatch-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-type-mismatch-hypothetical',
    title: 'Hypothetical type mismatch that reaches runtime',
    shortDescription: 'A teaching scenario where a string is stored in a number binding because the checker was skipped.',
    difficulty: 'intermediate',
    architectureType: 'Static type check',
    problem: 'A program that should fail a type check is executed and fails later with a less precise runtime error.',
    components: [
      { name: 'Annotated binding', responsibility: 'Declare the expected type.' },
      { name: 'Type checker', responsibility: 'Compare the initializer with the annotation.' },
      { name: 'Runtime', responsibility: 'Execute only after the subset check succeeds.' },
    ],
    decisionTitle: 'Run the subset type checker before interpretation',
    followUp: 'ecs-gc-cycle-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-gc-cycle-hypothetical',
    title: 'Hypothetical cycle that reference counting does not free',
    shortDescription: 'A teaching scenario where two unreachable objects point at each other and a count never reaches zero.',
    difficulty: 'advanced',
    architectureType: 'Tracing versus reference counting',
    problem: 'Heap usage grows because a cycle remains after the roots are gone.',
    components: [
      { name: 'Roots', responsibility: 'Name the objects the program can still reach.' },
      { name: 'Cycle', responsibility: 'Keep nonzero counts on unreachable objects.' },
      { name: 'Tracing collector', responsibility: 'Free objects that roots cannot reach.' },
    ],
    decisionTitle: 'Use reachability when cycles are possible',
    followUp: 'ecs-data-race-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-data-race-hypothetical',
    title: 'Hypothetical lost update on a shared counter',
    shortDescription: 'A teaching scenario where two tasks both read zero and both write one, so one increment disappears.',
    difficulty: 'advanced',
    architectureType: 'Shared-memory race',
    problem: 'A counter ends at one after two increments because the updates were not synchronized.',
    components: [
      { name: 'Task A', responsibility: 'Read and write the counter.' },
      { name: 'Task B', responsibility: 'Read and write the same counter.' },
      { name: 'Lock or atomic', responsibility: 'Make the increment one indivisible step.' },
    ],
    decisionTitle: 'Synchronize the shared increment',
    followUp: 'ecs-parse-recovery-hypothetical',
  }),
];
