import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface LangStudioSpec {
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
  phaseFocus: string[];
}

function buildProject(spec: LangStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: 'Programming language engineering',
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic language model.`,
      'Keep lexer, parser, interpreter, or runtime results labeled as local educational models.',
      'Reject invalid source or runtime input without inventing a result.',
      'State that the starter does not execute host JavaScript, Python, or shell commands from learner source.',
    ],
    prerequisites: ['LES-004', 'LES-014'],
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A language tool that accepts a broken token, a bad type, or a host eval will look complete while the program meaning is already wrong.',
    educationalShortcuts: [
      'The starter keeps the teaching language in process memory. It does not compile C, run CPython, or start a JVM.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic language inputs.',
        'Reject invalid source or runtime input without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no production compiler or host eval.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs a real language toolchain.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the language rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach lexing, parsing, and runtime checks without pretending a production compiler is running.',
      alternatives: [
        { name: 'Accept every source string', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Evaluate learner source with host eval', limitation: 'The course would expose the host environment.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the lexer, parser, interpreter, or runtime rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic source, tokens, or heap objects.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic source only.', 'Do not call eval or the shell.', 'Do not read host environment variables.'],
      scaling: ['This model is single-process.', 'A real system adds a compiler, runtime, and resource limits.'],
      tradeoffs: ['In-memory state is easy to test and disappears when the process exits.'],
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
          `Record one invalid token, tree, or runtime value that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not run a host compiler.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid source or runtime input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a real compiler or host runtime.',
      'Tests use synthetic source only.',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does invalid input fail closed?', 'What does this starter not run?', 'Which check blocks a bad program?'],
    relatedLessonIds: ['LES-004', 'LES-014', 'LES-016'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: LangStudioSpec[] = [
  { id: 'stu-dfs-tokenizer', title: 'Build a Tokenizer for a Teaching Language', shortDescription: 'Build a local lexer that classifies tokens and reports lexical errors.', difficulty: 'Beginner', hours: 14, folder: 'dfs-lang-tokenizer', exportName: 'createTokenizer', problem: 'Source text is treated as one string, so keywords, numbers, and broken strings cannot be diagnosed.', caseId: 'ecs-parse-recovery-hypothetical', skill: 'Lexical analysis', phaseFocus: ['Token contract', 'Scan rules', 'Error positions', 'Core implementation', 'Lexical reject', 'Review and report'] },
  { id: 'stu-recursive-descent-parser', title: 'Implement a Recursive Descent Parser', shortDescription: 'Build a local parser for a documented expression and statement grammar.', difficulty: 'Intermediate', hours: 16, folder: 'recursive-descent-parser', exportName: 'createRecursiveDescentParser', problem: 'A program with a missing semicolon is accepted and later stages see a partial tree.', caseId: 'ecs-parse-recovery-hypothetical', skill: 'Recursive descent parsing', phaseFocus: ['Grammar contract', 'Expression rules', 'Statement rules', 'Core implementation', 'Syntax reject', 'Review and report'] },
  { id: 'stu-expr-interpreter', title: 'Build an Arithmetic Expression Interpreter', shortDescription: 'Build a local evaluator for numbers, operators, and runtime errors.', difficulty: 'Beginner', hours: 14, folder: 'expr-interpreter', exportName: 'createExprInterpreter', problem: 'An expression evaluator uses host eval and cannot explain division by zero.', caseId: 'ecs-type-mismatch-hypothetical', skill: 'Expression evaluation', phaseFocus: ['Value contract', 'Operator rules', 'Error rules', 'Core implementation', 'Runtime reject', 'Review and report'] },
  { id: 'stu-mini-language', title: 'Create a Small Programming Language', shortDescription: 'Build a local language with variables, control flow, and functions in a documented subset.', difficulty: 'Advanced', hours: 20, folder: 'mini-language', exportName: 'createMiniLanguage', problem: 'The language has syntax sketches and no rules for scope, calls, or errors.', caseId: 'ecs-parse-recovery-hypothetical', skill: 'Language subset design', phaseFocus: ['Language goals', 'Grammar and types', 'Runtime rules', 'Core implementation', 'Invalid program reject', 'Review and report'] },
  { id: 'stu-ast-visualizer', title: 'Implement an AST Visualizer', shortDescription: 'Build a local tree printer that shows node kinds and child structure.', difficulty: 'Beginner', hours: 14, folder: 'ast-visualizer', exportName: 'createAstVisualizer', problem: 'A parse result is stored without a readable tree, so precedence mistakes stay hidden.', caseId: 'ecs-parse-recovery-hypothetical', skill: 'AST inspection', phaseFocus: ['Node contract', 'Tree walk', 'Precedence display', 'Core implementation', 'Malformed tree reject', 'Review and report'] },
  { id: 'stu-bytecode-vm', title: 'Build a Bytecode Virtual Machine', shortDescription: 'Build a local stack VM that steps a documented instruction set.', difficulty: 'Advanced', hours: 18, folder: 'bytecode-vm', exportName: 'createBytecodeVm', problem: 'Instructions run without a visible stack, locals, or halt rule.', caseId: 'ecs-jvm-structure-docs', skill: 'Stack VM execution', phaseFocus: ['Instruction contract', 'Operand stack', 'Call frames', 'Core implementation', 'Underflow reject', 'Review and report'] },
  { id: 'stu-type-checker', title: 'Implement a Basic Type Checker', shortDescription: 'Build a local checker that reports type mismatches for a small subset.', difficulty: 'Intermediate', hours: 16, folder: 'type-checker', exportName: 'createTypeChecker', problem: 'A string initializer is stored in a number binding and fails only at runtime.', caseId: 'ecs-type-mismatch-hypothetical', skill: 'Subset type checking', phaseFocus: ['Type contract', 'Inference rules', 'Mismatch messages', 'Core implementation', 'Type reject', 'Review and report'] },
  { id: 'stu-compiler-pipeline', title: 'Build a Simple Compiler Pipeline', shortDescription: 'Build a local pipeline from tokens to IR and a labeled output listing.', difficulty: 'Expert', hours: 28, folder: 'compiler-pipeline', exportName: 'createCompilerPipeline', problem: 'Source is translated in one opaque step, so a bad tree or IR rewrite cannot be inspected.', caseId: 'ecs-cpython-bytecode-docs', skill: 'Compiler pipeline', phaseFocus: ['Stage contract', 'IR emission', 'Stage comparison', 'Core implementation', 'Broken stage reject', 'Review and report'] },
  { id: 'stu-mark-sweep-gc', title: 'Implement a Mark-and-Sweep Garbage Collector', shortDescription: 'Build a local heap that marks reachable objects and sweeps the rest.', difficulty: 'Intermediate', hours: 16, folder: 'mark-sweep-gc', exportName: 'createMarkSweepGc', problem: 'Unreachable objects, including cycles, stay allocated because roots are ignored.', caseId: 'ecs-gc-cycle-hypothetical', skill: 'Reachability collection', phaseFocus: ['Heap contract', 'Root marking', 'Sweep rule', 'Core implementation', 'Dangling ref reject', 'Review and report'] },
  { id: 'stu-concurrency-scheduler', title: 'Build a Concurrency Scheduler Simulator', shortDescription: 'Build a local deterministic schedule that shows races, locks, and message passing.', difficulty: 'Intermediate', hours: 16, folder: 'concurrency-scheduler', exportName: 'createConcurrencyScheduler', problem: 'Two increments finish at one because the schedule is hidden and unsynchronized.', caseId: 'ecs-data-race-hypothetical', skill: 'Deterministic scheduling', phaseFocus: ['Task contract', 'Interleaving rule', 'Sync rule', 'Core implementation', 'Race report', 'Review and report'] },
  { id: 'stu-static-analyzer', title: 'Create a Static Code Analysis Tool', shortDescription: 'Build a local analyzer that reports undeclared names and unused bindings.', difficulty: 'Advanced', hours: 18, folder: 'static-analyzer', exportName: 'createStaticAnalyzer', problem: 'A program uses a name that was never declared and the tool still reports success.', caseId: 'ecs-type-mismatch-hypothetical', skill: 'Static analysis', phaseFocus: ['Finding contract', 'Name checks', 'Unused checks', 'Core implementation', 'Undeclared reject', 'Review and report'] },
  { id: 'stu-mini-language-server', title: 'Build a Mini Language Server', shortDescription: 'Build a local diagnostic server that returns parse and type messages for a subset.', difficulty: 'Advanced', hours: 18, folder: 'mini-language-server', exportName: 'createMiniLanguageServer', problem: 'An editor receives no diagnostics because the checker is not connected to source locations.', caseId: 'ecs-parse-recovery-hypothetical', skill: 'Diagnostic reporting', phaseFocus: ['Request contract', 'Diagnostic shape', 'Location rule', 'Core implementation', 'Unknown method reject', 'Review and report'] },
  { id: 'stu-source-to-source', title: 'Create a Source-to-Source Compiler', shortDescription: 'Build a local translator that rewrites a tiny source form into another documented form.', difficulty: 'Advanced', hours: 18, folder: 'source-to-source', exportName: 'createSourceToSource', problem: 'A rewrite drops a source construct and still claims the programs are equivalent.', caseId: 'ecs-typescript-erasure-docs', skill: 'Source translation', phaseFocus: ['Rewrite contract', 'Preserve meaning', 'Output listing', 'Core implementation', 'Unsupported form reject', 'Review and report'] },
  { id: 'stu-wasm-learning', title: 'Build a WebAssembly Learning Project', shortDescription: 'Build a local model of validation, stack effects, and embedder imports for a tiny instruction list.', difficulty: 'Expert', hours: 28, folder: 'wasm-learning', exportName: 'createWasmLearning', problem: 'A module is treated as native code with ambient host access.', caseId: 'ecs-wasm-intro-docs', skill: 'Validated instruction model', phaseFocus: ['Module contract', 'Validation rule', 'Import rule', 'Core implementation', 'Invalid module reject', 'Review and report'] },
];

export const STUDIO_LANGUAGE_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
