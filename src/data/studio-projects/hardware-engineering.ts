import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface HardwareStudioSpec {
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

function buildProject(spec: HardwareStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: 'Computer architecture',
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic hardware model.`,
      'Keep hardware results labeled as local educational models.',
      'Reject invalid input without inventing a result.',
      'State that the starter does not execute real machine code or synthesize an FPGA.',
    ],
    prerequisites: ['LES-002', 'LES-007'],
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A hardware model that accepts a broken configuration or invents a measurement will look complete while the answer is already wrong.',
    educationalShortcuts: [
      'The starter keeps the teaching hardware model in process memory. It does not run a real CPU, GPU, or FPGA toolchain.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic hardware inputs.',
        'Reject invalid input without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no production processor or host eval.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs a real CPU, GPU, or FPGA synthesis flow.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the hardware rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach the hardware rule without pretending a production processor is running.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Evaluate learner source with host eval', limitation: 'The course would expose the host environment.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the hardware rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic bits, addresses, or instruction traces.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic input only.', 'Do not call eval or the shell.', 'Do not read host environment variables.'],
      scaling: ['This model is single-process.', 'A real system adds a physical processor, devices, and measurement.'],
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
          `Record one invalid input that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not run a real processor.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a real processor or FPGA flow.',
      'Tests use synthetic input only.',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does invalid input fail closed?', 'What does this starter not run?', 'Which check blocks a bad result?'],
    relatedLessonIds: ['LES-002', 'LES-007', 'LES-010'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: HardwareStudioSpec[] = [
  { id: 'stu-hw-binary-calculator', title: 'Build a Binary Calculator', shortDescription: 'Build a local calculator that converts and adds bounded binary values.', difficulty: 'Beginner', hours: 14, folder: 'hw-binary-calculator', exportName: 'createHwBinaryCalculator', problem: 'A calculator accepts any text and publishes a result even when the bits are invalid.', caseId: 'ecs-clock-not-enough-hypothetical', skill: 'Binary arithmetic', phaseFocus: ['Binary contract', 'Conversion rule', 'Add rule', 'Core implementation', 'Invalid bit reject', 'Review and report'] },
  { id: 'stu-hw-logic-circuit', title: 'Design a Digital Logic Circuit', shortDescription: 'Build a local circuit that evaluates a small gate network and a truth table.', difficulty: 'Beginner', hours: 14, folder: 'hw-logic-circuit', exportName: 'createHwLogicCircuit', problem: 'A circuit report lists gates and never evaluates a complete truth table.', caseId: 'ecs-cache-levels-hypothetical', skill: 'Digital logic', phaseFocus: ['Gate contract', 'Truth-table rule', 'Circuit rule', 'Core implementation', 'Invalid bit reject', 'Review and report'] },
  { id: 'stu-hw-simple-alu', title: 'Build a Simple ALU', shortDescription: 'Build a local ALU that adds, subtracts, and reports a zero flag.', difficulty: 'Beginner', hours: 14, folder: 'hw-simple-alu', exportName: 'createHwSimpleAlu', problem: 'An ALU returns a number and never records overflow or a zero flag.', caseId: 'ecs-clock-not-enough-hypothetical', skill: 'ALU design', phaseFocus: ['ALU contract', 'Opcode rule', 'Flag rule', 'Core implementation', 'Unknown opcode reject', 'Review and report'] },
  { id: 'stu-hw-cpu-emulator', title: 'Create an Educational CPU Emulator', shortDescription: 'Build a local CPU that steps a documented teaching ISA.', difficulty: 'Intermediate', hours: 16, folder: 'hw-cpu-emulator', exportName: 'createHwCpuEmulator', problem: 'A CPU demo jumps to a result and cannot show registers after each phase.', caseId: 'ecs-isa-os-runtime-hypothetical', skill: 'CPU emulation', phaseFocus: ['CPU contract', 'Fetch rule', 'Write-back rule', 'Core implementation', 'Invalid opcode reject', 'Review and report'] },
  { id: 'stu-hw-isa-simulator', title: 'Build an Instruction Set Simulator', shortDescription: 'Build a local ISA simulator that decodes a bounded instruction list.', difficulty: 'Intermediate', hours: 16, folder: 'hw-isa-simulator', exportName: 'createHwIsaSimulator', problem: 'An instruction list is executed without rejecting an unknown opcode.', caseId: 'ecs-isa-compiler-compat-hypothetical', skill: 'ISA decoding', phaseFocus: ['ISA contract', 'Decode rule', 'Operand rule', 'Core implementation', 'Unknown opcode reject', 'Review and report'] },
  { id: 'stu-hw-pipeline-visualizer', title: 'Create a CPU Pipeline Visualizer', shortDescription: 'Build a local pipeline model that records stalls and forwarding.', difficulty: 'Intermediate', hours: 16, folder: 'hw-pipeline-visualizer', exportName: 'createHwPipelineVisualizer', problem: 'A pipeline drawing ignores a data hazard and shows every instruction advancing.', caseId: 'ecs-branch-prediction-hw-hypothetical', skill: 'Pipeline hazards', phaseFocus: ['Pipeline contract', 'Stage rule', 'Hazard rule', 'Core implementation', 'Invalid stage reject', 'Review and report'] },
  { id: 'stu-hw-cache-simulator', title: 'Build a Cache Simulator', shortDescription: 'Build a local cache that reports hits, misses, and contents.', difficulty: 'Intermediate', hours: 16, folder: 'hw-cache-simulator', exportName: 'createHwCacheSimulator', problem: 'A cache report prints a hit rate and cannot show which access missed.', caseId: 'ecs-cache-levels-hypothetical', skill: 'Cache simulation', phaseFocus: ['Cache contract', 'Index rule', 'Hit rule', 'Core implementation', 'Invalid config reject', 'Review and report'] },
  { id: 'stu-hw-cache-replacement', title: 'Implement a Simplified Cache Replacement Engine', shortDescription: 'Build a local replacement engine for LRU, FIFO, and a deterministic random policy.', difficulty: 'Advanced', hours: 18, folder: 'hw-cache-replacement', exportName: 'createHwCacheReplacement', problem: 'A full set always evicts the first line, even when the policy should choose another victim.', caseId: 'ecs-cache-locality-hw-hypothetical', skill: 'Cache replacement', phaseFocus: ['Replacement contract', 'Victim rule', 'Update rule', 'Core implementation', 'Empty set reject', 'Review and report'] },
  { id: 'stu-hw-mesi-simulator', title: 'Create a MESI Cache Coherence Simulator', shortDescription: 'Build a local MESI model for two cores and one shared line.', difficulty: 'Advanced', hours: 18, folder: 'hw-mesi-simulator', exportName: 'createHwMesiSimulator', problem: 'Two caches keep a line after a remote write and never invalidate.', caseId: 'ecs-multicore-shared-memory-hypothetical', skill: 'MESI coherence', phaseFocus: ['MESI contract', 'Read rule', 'Write rule', 'Core implementation', 'Invalid core reject', 'Review and report'] },
  { id: 'stu-hw-memory-hierarchy', title: 'Build a Memory Hierarchy Analyzer', shortDescription: 'Build a local analyzer that compares sequential and random access cost with labeled assumptions.', difficulty: 'Advanced', hours: 18, folder: 'hw-memory-hierarchy', exportName: 'createHwMemoryHierarchy', problem: 'A hierarchy report uses one latency for every access and hides the pattern.', caseId: 'ecs-memory-dominates-hypothetical', skill: 'Memory hierarchy', phaseFocus: ['Hierarchy contract', 'Level rule', 'Pattern rule', 'Core implementation', 'Invalid latency reject', 'Review and report'] },
  { id: 'stu-hw-perf-calculator', title: 'Create a CPU Performance Calculator', shortDescription: 'Build a local calculator for CPU time, CPI, speedup, and Amdahl law.', difficulty: 'Beginner', hours: 14, folder: 'hw-perf-calculator', exportName: 'createHwPerfCalculator', problem: 'A performance note quotes a clock speed and never computes CPU time.', caseId: 'ecs-clock-not-enough-hypothetical', skill: 'Performance formulas', phaseFocus: ['Formula contract', 'CPU-time rule', 'Amdahl rule', 'Core implementation', 'Invalid input reject', 'Review and report'] },
  { id: 'stu-hw-interrupt-dma', title: 'Build an Interrupt and DMA Simulator', shortDescription: 'Build a local I/O model that compares polling, interrupts, and DMA.', difficulty: 'Intermediate', hours: 16, folder: 'hw-interrupt-dma', exportName: 'createHwInterruptDma', problem: 'A transfer report says DMA removes every CPU duty and never records setup or completion.', caseId: 'ecs-dma-cpu-offload-hypothetical', skill: 'Interrupt and DMA', phaseFocus: ['I/O contract', 'Polling rule', 'DMA rule', 'Core implementation', 'Invalid length reject', 'Review and report'] },
  { id: 'stu-hw-gpu-model', title: 'Create a Simplified GPU Execution Model', shortDescription: 'Build a local GPU model that records warp divergence and transfer cost.', difficulty: 'Advanced', hours: 18, folder: 'hw-gpu-model', exportName: 'createHwGpuModel', problem: 'A GPU note claims every kernel is faster and ignores divergence and copies.', caseId: 'ecs-gpu-suitable-work-hypothetical', skill: 'GPU execution', phaseFocus: ['GPU contract', 'Warp rule', 'Divergence rule', 'Core implementation', 'Invalid thread count reject', 'Review and report'] },
  { id: 'stu-hw-verilog-alu', title: 'Build a Basic Verilog ALU and Testbench', shortDescription: 'Write an illustrative Verilog ALU and testbench without claiming synthesis.', difficulty: 'Advanced', hours: 18, folder: 'hw-verilog-alu', exportName: 'createHwVerilogAlu', problem: 'An HDL note claims an FPGA bitstream even though no synthesis toolchain ran.', caseId: 'ecs-isa-compiler-compat-hypothetical', skill: 'Verilog ALU', phaseFocus: ['HDL contract', 'Combinational rule', 'Testbench rule', 'Core implementation', 'Missing port reject', 'Review and report'] },
  { id: 'stu-hw-perf-report', title: 'Create a Hardware Performance Investigation Report', shortDescription: 'Write a local investigation that separates formula results from measured claims.', difficulty: 'Expert', hours: 28, folder: 'hw-perf-report', exportName: 'createHwPerfReport', problem: 'A report invents benchmark numbers and never names the bottleneck class.', caseId: 'ecs-hardware-distributed-hypothetical', skill: 'Performance investigation', phaseFocus: ['Report contract', 'Evidence rule', 'Bottleneck rule', 'Core implementation', 'Invented metric reject', 'Review and report'] },
];

export const STUDIO_HARDWARE_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
