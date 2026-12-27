import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface DistributedStudioSpec {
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

function buildProject(spec: DistributedStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: 'Distributed systems',
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic distributed model.`,
      'Keep distributed results labeled as local educational models.',
      'Reject invalid input without inventing a result.',
      'State that the starter does not deploy a real multi-node cluster.',
    ],
    prerequisites: spec.lessons.slice(0, 2),
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A distributed model that accepts a broken input or invents a success will look complete while the remote outcome is already wrong.',
    educationalShortcuts: [
      'The starter keeps the teaching distributed model in one process. It does not deploy real machines or open a network.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic distributed inputs.',
        'Reject invalid input without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no production cluster or host eval.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs a real multi-node deployment.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the distributed rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach the distributed rule without pretending a production cluster is running.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Evaluate learner source with host eval', limitation: 'The course would expose the host environment.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the distributed rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic nodes, messages, clocks, or records.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic input only.', 'Do not call eval or the shell.', 'Do not scan a network or read host secrets.'],
      scaling: ['This model is single-process.', 'A real system adds independent machines, a network, and durable storage.'],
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
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not deploy a real cluster.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a real multi-node deployment.',
      'Tests use synthetic input only.',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does invalid input fail closed?', 'What does this starter not run?', 'Which check blocks a bad result?'],
    relatedLessonIds: spec.lessons,
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: DistributedStudioSpec[] = [
  { id: 'stu-ds-message-pass', title: 'Build a Multi-Node Message Passing Simulator', shortDescription: 'Build a local simulator that sends messages between teaching nodes and records loss.', difficulty: 'Beginner', hours: 14, folder: 'ds-message-pass', exportName: 'createDsMessagePass', problem: 'A message demo prints success even when the destination node is crashed or partitioned.', caseId: 'ecs-ds-partition-app-hypothetical', skill: 'Message passing', lessons: ['LES-087', 'LES-070'], phaseFocus: ['Message contract', 'Delivery rule', 'Partition rule', 'Core implementation', 'Lost message reject', 'Review and report'] },
  { id: 'stu-ds-lamport-clock', title: 'Implement Lamport Logical Clocks', shortDescription: 'Build a local Lamport clock that advances on local events and received messages.', difficulty: 'Beginner', hours: 14, folder: 'ds-lamport-clock', exportName: 'createDsLamportClock', problem: 'A log orders events by wall clock and hides the causal receive rule.', caseId: 'ecs-ds-replica-coord-hypothetical', skill: 'Lamport clocks', lessons: ['LES-091', 'LES-087'], phaseFocus: ['Clock contract', 'Local tick rule', 'Receive rule', 'Core implementation', 'Invalid node reject', 'Review and report'] },
  { id: 'stu-ds-vector-clock', title: 'Implement Vector Clocks', shortDescription: 'Build a local vector clock that detects concurrent events.', difficulty: 'Beginner', hours: 14, folder: 'ds-vector-clock', exportName: 'createDsVectorClock', problem: 'A conflict checker treats every later timestamp as causal and misses concurrency.', caseId: 'ecs-ds-crdt-collab-hypothetical', skill: 'Vector clocks', lessons: ['LES-091', 'LES-088'], phaseFocus: ['Vector contract', 'Merge rule', 'Concurrency rule', 'Core implementation', 'Unknown node reject', 'Review and report'] },
  { id: 'stu-ds-leader-election', title: 'Build a Leader Election Simulator', shortDescription: 'Build a local election model that requires a majority before a leader is chosen.', difficulty: 'Intermediate', hours: 16, folder: 'ds-leader-election', exportName: 'createDsLeaderElection', problem: 'A cluster marks the first node that speaks as leader, even from a minority.', caseId: 'ecs-ds-leader-election-hypothetical', skill: 'Leader election', lessons: ['LES-092', 'LES-093'], phaseFocus: ['Election contract', 'Vote rule', 'Majority rule', 'Core implementation', 'Minority leader reject', 'Review and report'] },
  { id: 'stu-ds-raft-engine', title: 'Implement a Simplified Raft Consensus Engine', shortDescription: 'Build a local Raft teaching engine with votes, log matching, and majority commit.', difficulty: 'Advanced', hours: 18, folder: 'ds-raft-engine', exportName: 'createDsRaftEngine', problem: 'A consensus demo copies a log without RequestVote, terms, or a commit rule.', caseId: 'ecs-ds-leader-recovery-hypothetical', skill: 'Raft consensus', lessons: ['LES-092', 'LES-091'], phaseFocus: ['Raft contract', 'Vote rule', 'Append rule', 'Core implementation', 'Stale log reject', 'Review and report'] },
  { id: 'stu-ds-paxos-lab', title: 'Build a Paxos Learning Simulator', shortDescription: 'Build a local single-decree Basic Paxos model with prepare, promise, and accept.', difficulty: 'Advanced', hours: 18, folder: 'ds-paxos-lab', exportName: 'createDsPaxosLab', problem: 'A Paxos note chooses the latest proposal and ignores an already accepted value.', caseId: 'ecs-ds-leader-election-hypothetical', skill: 'Basic Paxos', lessons: ['LES-092', 'LES-089'], phaseFocus: ['Paxos contract', 'Prepare rule', 'Accept rule', 'Core implementation', 'Minority promise reject', 'Review and report'] },
  { id: 'stu-ds-replicated-kv', title: 'Create a Teaching Replicated Key-Value Store', shortDescription: 'Build a local replicated key-value model that shows stale reads and later convergence.', difficulty: 'Intermediate', hours: 16, folder: 'ds-replicated-kv', exportName: 'createDsReplicatedKv', problem: 'A replica page always returns the latest write and never shows lag.', caseId: 'ecs-ds-quorum-rw-hypothetical', skill: 'Replicated storage', lessons: ['LES-088', 'LES-089'], phaseFocus: ['Replica contract', 'Write rule', 'Read rule', 'Core implementation', 'Unknown key reject', 'Review and report'] },
  { id: 'stu-ds-consistent-hash', title: 'Implement a Distributed Consistent Hashing Library', shortDescription: 'Build a local hash ring that places keys and reports movement after a membership change.', difficulty: 'Intermediate', hours: 16, folder: 'ds-consistent-hash', exportName: 'createDsConsistentHash', problem: 'A cache remap uses node count and moves almost every key when one node joins.', caseId: 'ecs-ds-consistent-hash-hypothetical', skill: 'Consistent hashing', lessons: ['LES-090', 'LES-063'], phaseFocus: ['Ring contract', 'Placement rule', 'Rebalance rule', 'Core implementation', 'Empty ring reject', 'Review and report'] },
  { id: 'stu-ds-lock-manager', title: 'Build a Distributed Lock Manager', shortDescription: 'Build a local lock model with leases and fencing tokens.', difficulty: 'Intermediate', hours: 16, folder: 'ds-lock-manager', exportName: 'createDsLockManager', problem: 'A lock expires and the paused holder can still overwrite the new owner.', caseId: 'ecs-ds-fencing-token-hypothetical', skill: 'Distributed locks', lessons: ['LES-093', 'LES-087'], phaseFocus: ['Lock contract', 'Lease rule', 'Fencing rule', 'Core implementation', 'Stale token reject', 'Review and report'] },
  { id: 'stu-ds-twopc', title: 'Implement a Two-Phase Commit Coordinator', shortDescription: 'Build a local two-phase commit model that leaves prepared participants in doubt after a coordinator crash.', difficulty: 'Advanced', hours: 18, folder: 'ds-twopc', exportName: 'createDsTwoPc', problem: 'A coordinator crash is treated as an automatic rollback.', caseId: 'ecs-ds-payment-partial-hypothetical', skill: 'Two-phase commit', lessons: ['LES-094', 'LES-087'], phaseFocus: ['Commit contract', 'Prepare rule', 'Decision rule', 'Core implementation', 'Coordinator crash doubt', 'Review and report'] },
  { id: 'stu-ds-saga-order', title: 'Build a Saga-Based Order Processing System', shortDescription: 'Build a local saga that compensates completed steps after a later failure.', difficulty: 'Intermediate', hours: 16, folder: 'ds-saga-order', exportName: 'createDsSagaOrder', problem: 'An order flow fails payment and leaves reserved stock forever.', caseId: 'ecs-ds-saga-partial-hypothetical', skill: 'Saga compensation', lessons: ['LES-094', 'LES-086'], phaseFocus: ['Saga contract', 'Step rule', 'Compensation rule', 'Core implementation', 'Failed step compensate', 'Review and report'] },
  { id: 'stu-ds-crdt-counter', title: 'Create a CRDT Counter', shortDescription: 'Build a local G-Counter or PN-Counter that merges concurrent increments.', difficulty: 'Beginner', hours: 14, folder: 'ds-crdt-counter', exportName: 'createDsCrdtCounter', problem: 'Two replicas increment and a last-write merge drops one increment.', caseId: 'ecs-ds-crdt-collab-hypothetical', skill: 'CRDT counters', lessons: ['LES-094', 'LES-091'], phaseFocus: ['Counter contract', 'Increment rule', 'Merge rule', 'Core implementation', 'Unknown replica reject', 'Review and report'] },
  { id: 'stu-ds-crdt-set', title: 'Implement a Conflict-Free Set', shortDescription: 'Build a local observed-remove set so a concurrent add can survive a remove.', difficulty: 'Beginner', hours: 14, folder: 'ds-crdt-set', exportName: 'createDsCrdtSet', problem: 'A set remove deletes an element that another replica added concurrently.', caseId: 'ecs-ds-crdt-collab-hypothetical', skill: 'OR-Set merge', lessons: ['LES-094', 'LES-088'], phaseFocus: ['Set contract', 'Add rule', 'Remove rule', 'Core implementation', 'Missing tag reject', 'Review and report'] },
  { id: 'stu-ds-failure-inject', title: 'Build a Distributed Failure Injection Simulator', shortDescription: 'Build a local failure model for crashes, lost messages, duplicates, and partitions.', difficulty: 'Advanced', hours: 18, folder: 'ds-failure-inject', exportName: 'createDsFailureInject', problem: 'A reliability demo only shows a full cluster crash and hides partial failure.', caseId: 'ecs-ds-cascade-failure-hypothetical', skill: 'Failure injection', lessons: ['LES-087', 'LES-095'], phaseFocus: ['Failure contract', 'Loss rule', 'Partition rule', 'Core implementation', 'Unknown fault reject', 'Review and report'] },
  { id: 'stu-ds-multiregion', title: 'Create a Multi-Region Architecture Demonstration', shortDescription: 'Build a local regional model that shows lag, failover, and an unreplicated write window.', difficulty: 'Advanced', hours: 18, folder: 'ds-multiregion', exportName: 'createDsMultiregion', problem: 'A failover note claims every write survived asynchronous regional copy.', caseId: 'ecs-ds-regional-outage-hypothetical', skill: 'Multi-region design', lessons: ['LES-104', 'LES-089'], phaseFocus: ['Region contract', 'Copy rule', 'Failover rule', 'Core implementation', 'Missing write report', 'Review and report'] },
  { id: 'stu-ds-job-system', title: 'Build a Distributed Job Processing Simulator', shortDescription: 'Build a local job model with assignment, retry, and duplicate execution checks.', difficulty: 'Intermediate', hours: 16, folder: 'ds-job-system', exportName: 'createDsJobSystem', problem: 'A worker crash causes the same job to run twice with two side effects.', caseId: 'ecs-ds-duplicate-events-hypothetical', skill: 'Job processing', lessons: ['LES-120', 'LES-086'], phaseFocus: ['Job contract', 'Assign rule', 'Retry rule', 'Core implementation', 'Duplicate job reject', 'Review and report'] },
  { id: 'stu-ds-idempotent-msg', title: 'Implement Idempotent Message Processing', shortDescription: 'Build a local consumer that applies each message id once.', difficulty: 'Beginner', hours: 14, folder: 'ds-idempotent-msg', exportName: 'createDsIdempotentMsg', problem: 'A redelivered message applies the business effect a second time.', caseId: 'ecs-ds-idempotent-finance-hypothetical', skill: 'Idempotent consumers', lessons: ['LES-086', 'LES-120'], phaseFocus: ['Consumer contract', 'Inbox rule', 'Apply rule', 'Core implementation', 'Duplicate message skip', 'Review and report'] },
  { id: 'stu-ds-event-log', title: 'Create a Distributed Event Log', shortDescription: 'Build a local event log with an outbox publish step and consumer dedupe.', difficulty: 'Intermediate', hours: 16, folder: 'ds-event-log', exportName: 'createDsEventLog', problem: 'A service commits a row and crashes before the event is published.', caseId: 'ecs-ds-event-log-hypothetical', skill: 'Event logs', lessons: ['LES-094', 'LES-120'], phaseFocus: ['Log contract', 'Outbox rule', 'Publish rule', 'Core implementation', 'Unpublished event retry', 'Review and report'] },
  { id: 'stu-ds-service-discovery', title: 'Build a Fault-Tolerant Service Discovery Model', shortDescription: 'Build a local membership model that treats a missed heartbeat as suspicion, not proof of death.', difficulty: 'Intermediate', hours: 16, folder: 'ds-service-discovery', exportName: 'createDsServiceDiscovery', problem: 'A missed heartbeat immediately removes a slow node and creates two owners.', caseId: 'ecs-ds-lock-failure-hypothetical', skill: 'Service discovery', lessons: ['LES-093', 'LES-087'], phaseFocus: ['Membership contract', 'Heartbeat rule', 'Suspicion rule', 'Core implementation', 'False death reject', 'Review and report'] },
  { id: 'stu-ds-failure-report', title: 'Produce a Distributed Systems Architecture and Failure Analysis Report', shortDescription: 'Write a local failure analysis that separates teaching traces from production claims.', difficulty: 'Expert', hours: 28, folder: 'ds-failure-report', exportName: 'createDsFailureReport', problem: 'A report invents cluster measurements and never names the failure model.', caseId: 'ecs-ds-multiregion-tradeoff-hypothetical', skill: 'Failure analysis', lessons: ['LES-087', 'LES-092', 'LES-104'], phaseFocus: ['Report contract', 'Evidence rule', 'Failure rule', 'Core implementation', 'Invented metric reject', 'Review and report'] },
];

export const STUDIO_DISTRIBUTED_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
