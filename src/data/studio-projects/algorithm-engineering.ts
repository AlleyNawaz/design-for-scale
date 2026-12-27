import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface AlgoStudioSpec {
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

function buildProject(spec: AlgoStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: 'Algorithm engineering',
    projectType: 'library',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic algorithm model.`,
      'Keep algorithm results labeled as local educational models.',
      'Reject invalid input without inventing a result.',
      'State that the starter does not execute learner solutions on the host web app.',
    ],
    prerequisites: ['LES-025', 'LES-028'],
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'An algorithm that accepts a broken precondition or invents a result will look complete while the answer is already wrong.',
    educationalShortcuts: [
      'The starter keeps the teaching algorithm in process memory. It does not run a production database, cache, or host compiler.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic algorithm inputs.',
        'Reject invalid input without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no production engine or host eval.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs a real database, cache, or host compiler.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the algorithm rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach the algorithm without pretending a production engine is running.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Evaluate learner source with host eval', limitation: 'The course would expose the host environment.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the algorithm or structure rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic arrays, graphs, or keys.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic input only.', 'Do not call eval or the shell.', 'Do not read host environment variables.'],
      scaling: ['This model is single-process.', 'A real system adds persistence, concurrency, and resource limits.'],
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
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not run a host engine.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a production engine.',
      'Tests use synthetic input only.',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does invalid input fail closed?', 'What does this starter not run?', 'Which check blocks a bad result?'],
    relatedLessonIds: ['LES-025', 'LES-028', 'LES-031'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: AlgoStudioSpec[] = [
  { id: 'stu-algo-hash-table', title: 'Build a Custom Hash Table', shortDescription: 'Build a local hash table with collision handling and a deterministic lookup.', difficulty: 'Beginner', hours: 14, folder: 'algo-hash-table', exportName: 'createAlgoHashTable', problem: 'Keys are stored in one list, so lookup scans every entry and collisions are invisible.', caseId: 'ecs-hash-flood-hypothetical', skill: 'Hash table design', phaseFocus: ['Hash contract', 'Collision rule', 'Lookup rule', 'Core implementation', 'Invalid key reject', 'Review and report'] },
  { id: 'stu-algo-avl-tree', title: 'Implement a Balanced Search Tree', shortDescription: 'Build a local balanced search tree that restores height balance after inserts.', difficulty: 'Intermediate', hours: 16, folder: 'algo-avl-tree', exportName: 'createAlgoAvlTree', problem: 'Sorted inserts turn a search tree into a chain and lookups degrade.', caseId: 'ecs-avl-imbalance-hypothetical', skill: 'Balanced search trees', phaseFocus: ['Tree contract', 'Insert rule', 'Rotation rule', 'Core implementation', 'Duplicate key reject', 'Review and report'] },
  { id: 'stu-algo-priority-queue', title: 'Build a Priority Queue', shortDescription: 'Build a local binary heap that returns the current minimum item.', difficulty: 'Beginner', hours: 14, folder: 'algo-priority-queue', exportName: 'createAlgoPriorityQueue', problem: 'Urgent jobs wait behind older jobs because the queue has no priority order.', caseId: 'ecs-avl-imbalance-hypothetical', skill: 'Binary heaps', phaseFocus: ['Heap contract', 'Insert rule', 'Extract rule', 'Core implementation', 'Empty extract reject', 'Review and report'] },
  { id: 'stu-algo-trie-autocomplete', title: 'Implement a Trie Autocomplete Engine', shortDescription: 'Build a local trie that stores words and returns prefix completions.', difficulty: 'Intermediate', hours: 16, folder: 'algo-trie-autocomplete', exportName: 'createAlgoTrieAutocomplete', problem: 'Prefix search scans every stored word instead of walking shared prefixes.', caseId: 'ecs-hash-flood-hypothetical', skill: 'Trie search', phaseFocus: ['Trie contract', 'Insert rule', 'Prefix rule', 'Core implementation', 'Empty prefix reject', 'Review and report'] },
  { id: 'stu-algo-graph-routing', title: 'Build a Graph Routing Engine', shortDescription: 'Build a local graph model that stores nodes, edges, and a traversal order.', difficulty: 'Intermediate', hours: 16, folder: 'algo-graph-routing', exportName: 'createAlgoGraphRouting', problem: 'Routes are guessed from a drawing and unreachable nodes are reported as reached.', caseId: 'ecs-dijkstra-negative-hypothetical', skill: 'Graph traversal', phaseFocus: ['Graph contract', 'Edge rule', 'Traversal rule', 'Core implementation', 'Unknown node reject', 'Review and report'] },
  { id: 'stu-algo-shortest-path', title: 'Build a Shortest Path Service', shortDescription: 'Build a local shortest-path service that refuses Dijkstra on negative weights.', difficulty: 'Advanced', hours: 18, folder: 'algo-shortest-path', exportName: 'createAlgoShortestPath', problem: 'A negative edge is accepted and Dijkstra publishes a wrong settled distance.', caseId: 'ecs-dijkstra-negative-hypothetical', skill: 'Shortest paths', phaseFocus: ['Path contract', 'Weight rule', 'Distance rule', 'Core implementation', 'Negative weight reject', 'Review and report'] },
  { id: 'stu-algo-text-search', title: 'Implement a Text Search Engine', shortDescription: 'Build a local pattern search that reports every match index, including overlaps.', difficulty: 'Intermediate', hours: 16, folder: 'algo-text-search', exportName: 'createAlgoTextSearch', problem: 'A text scan misses overlapping matches and cannot explain a mismatch.', caseId: 'ecs-greedy-coin-hypothetical', skill: 'String matching', phaseFocus: ['Search contract', 'Prefix rule', 'Match rule', 'Core implementation', 'Oversized text reject', 'Review and report'] },
  { id: 'stu-algo-dp-solver', title: 'Build a Dynamic Programming Solver', shortDescription: 'Build a local optimizer that fills a table and reconstructs one solution.', difficulty: 'Advanced', hours: 18, folder: 'algo-dp-solver', exportName: 'createAlgoDpSolver', problem: 'An optimizer prints a final number and cannot show the state or the chosen items.', caseId: 'ecs-greedy-coin-hypothetical', skill: 'Dynamic programming', phaseFocus: ['State contract', 'Transition rule', 'Reconstruction rule', 'Core implementation', 'Invalid capacity reject', 'Review and report'] },
  { id: 'stu-algo-sliding-window-limit', title: 'Implement a Sliding Window Rate Limiter', shortDescription: 'Build a local sliding-window limiter that counts recent events per key.', difficulty: 'Intermediate', hours: 16, folder: 'algo-sliding-window-limit', exportName: 'createAlgoSlidingWindowLimit', problem: 'A limiter forgets event times and either allows bursts or blocks a recovered client forever.', caseId: 'ecs-redis-eviction-docs', skill: 'Sliding window counting', phaseFocus: ['Window contract', 'Timestamp rule', 'Reject rule', 'Core implementation', 'Expired event rule', 'Review and report'] },
  { id: 'stu-algo-lfu-cache', title: 'Build an LFU Cache', shortDescription: 'Build a local least-frequently-used cache that evicts the lowest frequency key.', difficulty: 'Advanced', hours: 18, folder: 'algo-lfu-cache', exportName: 'createAlgoLfuCache', problem: 'A cache evicts a frequently used key because it tracks recency only.', caseId: 'ecs-redis-eviction-docs', skill: 'LFU eviction', phaseFocus: ['Cache contract', 'Frequency rule', 'Eviction rule', 'Core implementation', 'Missing key reject', 'Review and report'] },
  { id: 'stu-algo-consistent-hash', title: 'Implement a Consistent Hashing Ring', shortDescription: 'Build a local hash ring that maps keys to nodes and remaps only nearby keys after a change.', difficulty: 'Advanced', hours: 18, folder: 'algo-consistent-hash', exportName: 'createAlgoConsistentHash', problem: 'Adding one node remaps almost every key because the map uses modulo node count.', caseId: 'ecs-hash-flood-hypothetical', skill: 'Consistent hashing', phaseFocus: ['Ring contract', 'Placement rule', 'Remap rule', 'Core implementation', 'Empty ring reject', 'Review and report'] },
  { id: 'stu-algo-stream-frequency', title: 'Build a Streaming Frequency Estimator', shortDescription: 'Build a local frequency estimator that counts a stream with bounded memory.', difficulty: 'Advanced', hours: 18, folder: 'algo-stream-frequency', exportName: 'createAlgoStreamFrequency', problem: 'A stream counter stores every distinct key and runs out of memory.', caseId: 'ecs-hash-flood-hypothetical', skill: 'Streaming counting', phaseFocus: ['Stream contract', 'Counter rule', 'Estimate rule', 'Core implementation', 'Empty stream reject', 'Review and report'] },
  { id: 'stu-algo-spatial-search', title: 'Create a Spatial Search Engine', shortDescription: 'Build a local spatial index that returns points inside a bounded query box.', difficulty: 'Advanced', hours: 18, folder: 'algo-spatial-search', exportName: 'createAlgoSpatialSearch', problem: 'A map search scans every point for every rectangle query.', caseId: 'ecs-postgres-btree-indexes', skill: 'Spatial indexing', phaseFocus: ['Spatial contract', 'Insert rule', 'Query rule', 'Core implementation', 'Invalid box reject', 'Review and report'] },
  { id: 'stu-algo-job-schedule', title: 'Implement a Job Scheduling Engine', shortDescription: 'Build a local scheduler that orders jobs by a documented priority or deadline rule.', difficulty: 'Intermediate', hours: 16, folder: 'algo-job-schedule', exportName: 'createAlgoJobSchedule', problem: 'Jobs run in arrival order even when a deadline or priority should change the order.', caseId: 'ecs-greedy-coin-hypothetical', skill: 'Job scheduling', phaseFocus: ['Schedule contract', 'Priority rule', 'Deadline rule', 'Core implementation', 'Invalid job reject', 'Review and report'] },
  { id: 'stu-algo-index-choice', title: 'Build a Query Optimization Index Exercise', shortDescription: 'Build a local chooser that selects a B-tree or hash index from a documented query shape.', difficulty: 'Expert', hours: 28, folder: 'algo-index-choice', exportName: 'createAlgoIndexChoice', problem: 'Every query is given a hash index, including range queries that need order.', caseId: 'ecs-postgres-btree-indexes', skill: 'Index selection', phaseFocus: ['Query contract', 'Equality rule', 'Range rule', 'Core implementation', 'Unknown query reject', 'Review and report'] },
];

export const STUDIO_ALGORITHM_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
