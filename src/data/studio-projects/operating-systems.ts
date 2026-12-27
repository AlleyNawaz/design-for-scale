import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface OsStudioSpec {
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
  category: StudioProject['category'];
  phaseFocus: string[];
}

function buildProject(spec: OsStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: spec.category,
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic operating-system model.`,
      'Keep process, memory, and Linux results labeled as local educational models.',
      'Reject invalid scheduling, memory, or file input without inventing a result.',
      'State that the starter does not inspect or control the host operating system.',
    ],
    prerequisites: ['LES-035', 'LES-036'],
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'An operating-system model that accepts a negative burst, a missing page, or an unsafe lock order will look complete while the calculation is already wrong.',
    educationalShortcuts: [
      'The starter keeps records in process memory. It does not inspect host processes, run a shell, or load kernel modules.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic operating-system inputs.',
        'Reject invalid process, memory, or file input without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no host operating-system access.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs a real kernel or shell.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the operating-system rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach scheduling, memory, and diagnosis without pretending a kernel or shell is running.',
      alternatives: [
        { name: 'Accept every burst or address', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Inspect the host process table from the starter', limitation: 'The course would read the learner machine.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the scheduling, memory, or file rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic processes, addresses, or sample outputs.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic identifiers only.', 'Do not execute host commands.', 'Do not store real credentials.'],
      scaling: ['This model is single-process.', 'A real system adds a kernel, devices, and telemetry.'],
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
          `Record one invalid burst, address, or sample that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not inspect the host operating system.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid process, memory, or file input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a real kernel or shell.',
      'Tests use synthetic identifiers only.',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does invalid input fail closed?', 'What does this starter not run?', 'Which check blocks a bad calculation?'],
    relatedLessonIds: ['LES-035', 'LES-036', 'LES-040'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: OsStudioSpec[] = [
  { id: 'stu-process-scheduler-sim', title: 'Build a Process Scheduler Simulator', shortDescription: 'Build a local scheduler that calculates waiting, turnaround, and response times for teaching workloads.', difficulty: 'Intermediate', hours: 16, folder: 'process-scheduler-sim', exportName: 'createProcessSchedulerSim', problem: 'A teaching scheduler prints a Gantt chart without waiting or response times.', caseId: 'ecs-scheduler-convoy-hypothetical', skill: 'Scheduling math', category: 'Infrastructure engineering', phaseFocus: ['Workload contract', 'Gantt chart', 'Metric table', 'Core implementation', 'Invalid burst', 'Review and report'] },
  { id: 'stu-virtual-memory-sim', title: 'Build a Virtual Memory Simulator', shortDescription: 'Build a local translator for page size, VPN, offset, and frame mapping.', difficulty: 'Intermediate', hours: 16, folder: 'virtual-memory-sim', exportName: 'createVirtualMemorySim', problem: 'Address translation is described in prose and never checked with a numeric example.', caseId: 'ecs-memory-pressure-hypothetical', skill: 'Address translation', category: 'Infrastructure engineering', phaseFocus: ['Page contract', 'VPN split', 'Frame map', 'Core implementation', 'Page fault', 'Review and report'] },
  { id: 'stu-thread-sync-demo', title: 'Implement a Thread Synchronization Demonstration', shortDescription: 'Build a local counter model that shows a lost update and a mutex-protected update.', difficulty: 'Beginner', hours: 14, folder: 'thread-sync-demo', exportName: 'createThreadSyncDemo', problem: 'A shared counter is updated without showing the lost-update interleaving.', caseId: 'ecs-thread-contention-hypothetical', skill: 'Race demonstration', category: 'Backend engineering', phaseFocus: ['Shared state', 'Lost update', 'Mutex path', 'Core implementation', 'Unlocked reject', 'Review and report'] },
  { id: 'stu-deadlock-detect', title: 'Build a Deadlock Detection Tool', shortDescription: 'Build a local wait-for graph checker that reports a cycle.', difficulty: 'Intermediate', hours: 16, folder: 'deadlock-detect', exportName: 'createDeadlockDetect', problem: 'Lock waits are listed without a cycle check.', caseId: 'ecs-deadlock-orders-hypothetical', skill: 'Cycle detection', category: 'Backend engineering', phaseFocus: ['Edge contract', 'Graph build', 'Cycle search', 'Core implementation', 'Self edge', 'Review and report'] },
  { id: 'stu-memory-allocator-sim', title: 'Design a Memory Allocation Simulator', shortDescription: 'Build a local first-fit allocator over a free list.', difficulty: 'Intermediate', hours: 16, folder: 'memory-allocator-sim', exportName: 'createMemoryAllocatorSim', problem: 'Allocations ignore holes and fragmentation.', caseId: 'ecs-memory-pressure-hypothetical', skill: 'Free list allocation', category: 'Infrastructure engineering', phaseFocus: ['Free list', 'First fit', 'Split hole', 'Core implementation', 'Oversized request', 'Review and report'] },
  { id: 'stu-linux-monitor-dash', title: 'Create a Linux System Monitoring Dashboard', shortDescription: 'Build a local dashboard model that reads controlled sample process and memory rows.', difficulty: 'Beginner', hours: 14, folder: 'linux-monitor-dash', exportName: 'createLinuxMonitorDash', problem: 'Sample CPU and memory rows are displayed without a threshold decision.', caseId: 'ecs-memory-pressure-hypothetical', skill: 'Sample interpretation', category: 'Infrastructure engineering', phaseFocus: ['Sample schema', 'CPU row', 'Memory row', 'Core implementation', 'Bad sample', 'Review and report'] },
  { id: 'stu-filesystem-explorer', title: 'Build a Filesystem Explorer', shortDescription: 'Build a local inode and directory model for create, open, and unlink.', difficulty: 'Intermediate', hours: 16, folder: 'filesystem-explorer', exportName: 'createFilesystemExplorer', problem: 'File names and open descriptors are treated as the same object.', caseId: 'ecs-inode-full-hypothetical', skill: 'Inode model', category: 'Infrastructure engineering', phaseFocus: ['Directory entry', 'Inode record', 'Open descriptor', 'Core implementation', 'Unlink open file', 'Review and report'] },
  { id: 'stu-ipc-example', title: 'Design an IPC Communication Example', shortDescription: 'Build a local pipe model that exchanges one bounded message between two teaching processes.', difficulty: 'Beginner', hours: 14, folder: 'ipc-example', exportName: 'createIpcExample', problem: 'Two processes need a channel and a message boundary.', caseId: 'ecs-thread-contention-hypothetical', skill: 'Pipe messaging', category: 'Backend engineering', phaseFocus: ['Channel contract', 'Writer rule', 'Reader rule', 'Core implementation', 'Empty read', 'Review and report'] },
  { id: 'stu-linux-process-handbook', title: 'Build a Linux Process Investigation Handbook', shortDescription: 'Build a local handbook that maps process symptoms to controlled sample checks.', difficulty: 'Beginner', hours: 14, folder: 'linux-process-handbook', exportName: 'createLinuxProcessHandbook', problem: 'Operators restart processes without recording state, parent, or CPU evidence.', caseId: 'ecs-scheduler-convoy-hypothetical', skill: 'Process triage', category: 'Infrastructure engineering', phaseFocus: ['Symptom list', 'Sample choice', 'Output reading', 'Core implementation', 'Safe limits', 'Review and report'] },
  { id: 'stu-cpu-performance-analysis', title: 'Analyze a CPU Performance Problem', shortDescription: 'Build a local analysis model that separates busy CPU from I/O wait.', difficulty: 'Intermediate', hours: 16, folder: 'cpu-performance-analysis', exportName: 'createCpuPerformanceAnalysis', problem: 'A slow service is blamed on application code before CPU and wait samples are separated.', caseId: 'ecs-scheduler-convoy-hypothetical', skill: 'CPU analysis', category: 'Infrastructure engineering', phaseFocus: ['Baseline sample', 'Busy process', 'Wait clue', 'Core implementation', 'Finding report', 'Review and report'] },
  { id: 'stu-memory-pressure-investigation', title: 'Investigate a Memory Pressure Scenario', shortDescription: 'Build a local investigation model for available memory, swap, and a growing process.', difficulty: 'Intermediate', hours: 16, folder: 'memory-pressure-investigation', exportName: 'createMemoryPressureInvestigation', problem: 'Low free memory is treated as proof of a leak without checking cache and swap.', caseId: 'ecs-memory-pressure-hypothetical', skill: 'Memory triage', category: 'Infrastructure engineering', phaseFocus: ['Memory sample', 'Swap clue', 'Process trend', 'Core implementation', 'Cache distinction', 'Review and report'] },
  { id: 'stu-container-isolation-demo', title: 'Build a Container Resource Isolation Demonstration', shortDescription: 'Build a local model that separates namespace visibility from a cgroup memory limit.', difficulty: 'Advanced', hours: 18, folder: 'container-isolation-demo', exportName: 'createContainerIsolationDemo', problem: 'A container limit is described as if the container had its own kernel.', caseId: 'ecs-container-oom-hypothetical', skill: 'Isolation model', category: 'Infrastructure engineering', phaseFocus: ['Namespace view', 'Memory limit', 'Host comparison', 'Core implementation', 'Limit kill', 'Review and report'] },
  { id: 'stu-high-perf-io', title: 'Design a High-Performance I/O Architecture', shortDescription: 'Build a local comparison of blocking, non-blocking, and event-driven I/O results.', difficulty: 'Advanced', hours: 18, folder: 'high-perf-io', exportName: 'createHighPerfIo', problem: 'One blocking read model is used for every connection count.', caseId: 'ecs-thread-contention-hypothetical', skill: 'I/O model choice', category: 'Backend engineering', phaseFocus: ['Readiness contract', 'Blocking path', 'Event path', 'Core implementation', 'Not ready case', 'Review and report'] },
  { id: 'stu-syscall-trace-edu', title: 'Build a System Call Tracing Educational Tool', shortDescription: 'Build a local trace model that labels library calls and system calls separately.', difficulty: 'Intermediate', hours: 16, folder: 'syscall-trace-edu', exportName: 'createSyscallTraceEdu', problem: 'A teaching trace treats every library call as a kernel entry.', caseId: 'ecs-inode-full-hypothetical', skill: 'Syscall labeling', category: 'Infrastructure engineering', phaseFocus: ['Call list', 'Library label', 'Kernel label', 'Core implementation', 'Unknown call', 'Review and report'] },
  { id: 'stu-os-internals-capstone', title: 'Complete an Operating System Internals Capstone', shortDescription: 'Build a local capstone that joins scheduling, translation, deadlock checks, and sample diagnosis.', difficulty: 'Expert', hours: 30, folder: 'os-internals-capstone', exportName: 'createOsInternalsCapstone', problem: 'Scheduling, memory, and diagnosis notes live in separate unchecked models.', caseId: 'ecs-memory-pressure-hypothetical', skill: 'OS internals integration', category: 'Infrastructure engineering', phaseFocus: ['Scope contract', 'Scheduling check', 'Memory check', 'Core implementation', 'Diagnosis sample', 'Review and report'] },
];

export const STUDIO_OPERATING_SYSTEMS_PROJECTS: StudioProject[] = SPECS.map(buildProject);
