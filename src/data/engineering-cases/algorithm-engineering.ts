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
    domain: 'Performance engineering',
    difficulty: input.difficulty,
    learningObjectives: [
      'Separate this hypothetical design from any named company architecture.',
      'Trace the algorithm or data-structure decision that the design must get right.',
      'Name remaining failure modes after the chosen control is applied.',
    ],
    prerequisites: ['LES-025', 'LES-032'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Complexity', 'Graphs', 'Data structures', 'Correctness'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: ['LES-025', 'LES-032', 'LES-033'],
    relatedPathIds: ['path-algorithm-engineering', 'path-graph-algorithms'],
    glossaryTerms: ['Latency', 'Consistency', 'Availability'],
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'hypothetical_scenario',
    architectureType: input.architectureType,
    studySequence: [
      'Read LES-025 and LES-032.',
      'Study this hypothetical design.',
      'Complete the algorithm challenge.',
      'Open the algorithm engineering labs and trace the related model.',
    ],
    problemBackground: {
      system: 'A hypothetical teaching system, not a named company architecture.',
      purpose: input.problem,
      users: 'Engineers choosing algorithms for a bounded workload.',
      problem: input.problem,
      whyInteresting: 'Algorithm failures look like ordinary bugs until the precondition and invariant are checked.',
    },
    requirements: {
      functional: ['Keep the declared algorithm rule.', 'Reject an invalid input.', 'Record enough evidence to debug a failure.'],
      nonFunctional: ['Keep failure domains explicit.', 'Label educational assumptions separately from measurements.'],
      performance: ['Educational target: name the cost class. Do not treat this case as a measured SLA.'],
      availability: ['An invalid precondition should fail visibly.'],
      security: ['Do not execute untrusted learner code on the host just to make a demo succeed.'],
      data: ['The teaching model keeps only the documented subset state.'],
      operational: ['Troubleshooting uses labeled simulations. This case does not run a production engine.'],
    },
    claims: [
      { statement: 'This case is a hypothetical engineering scenario created for teaching.', kind: 'hypothetical_example', sourceIds: [] },
      { statement: 'A working happy path does not prove that the algorithm precondition will survive the failure case.', kind: 'engineering_interpretation', sourceIds: [] },
      { statement: 'The identifiers and costs in this case are educational assumptions, not measurements from a live system.', kind: 'educational_assumption', sourceIds: [] },
    ],
    architecture: {
      components: input.components,
      dataFlow: ['A learner or service submits a bounded input.', 'The checker validates the precondition.', 'The algorithm runs or refuses.', 'The operator records the evidence.'],
      communication: ['Inputs and traces in the teaching design.'],
      storage: ['Arrays, graphs, tables, and traces for the teaching design.'],
      externalDependencies: ['A real system would use a production library. This case does not run one on the host.'],
      failureBoundaries: ['An invalid precondition stops the algorithm.', 'A teaching trace is not a production measurement.'],
    },
    diagrams: [
      {
        id: `${input.id}-flow`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Hypothetical algorithm flow for teaching.',
        explanation: 'The input reaches the precondition check and the algorithm. Each step is an explicit algorithm decision.',
        items: input.components.map((item) => ({ label: item.name, detail: item.responsibility, tone: 'default' as const })),
      },
    ],
    decisions: [
      {
        id: `${input.id}:algo-choice`,
        title: input.decisionTitle,
        context: 'Teams want a fast answer and also need a correct precondition.',
        problem: 'An undocumented algorithm choice is easy to start and hard to debug when the invariant fails.',
        constraints: ['Keep the invariant.', 'Record the refusal or the trace.'],
        alternatives: [
          { name: 'Run the algorithm and hope', summary: 'Fast and unsafe.' },
          { name: 'Check the precondition and record the result', summary: 'More work and a failure that can be tested.' },
        ],
        chosenApproach: 'Document the algorithm decision and test the failure path.',
        reasoning: 'Operators cannot repair a result they cannot connect to a precondition.',
        tradeoffs: ['More records to maintain.', 'Faster diagnosis when an algorithm control fails.'],
        risks: ['A secondary limit such as input size can still be forgotten.'],
        consequences: ['Reviewers test the failure path, not only the happy path.'],
        reconsiderWhen: ['The system is a single local script with no invalid inputs.'],
      },
    ],
    scalingChallenges: ['Larger inputs need size limits.', 'A better asymptotic class can still lose on small inputs.', 'Approximate structures need an exact fallback.'],
    failureScenarios: [
      { title: 'Invalid precondition accepted', whatHappens: 'An algorithm runs outside its documented constraints.', architectureResponse: 'The checker refuses the run and keeps the reason.', remainingVulnerability: 'A later stage can still misuse a valid result.' },
      { title: 'Approximate answer treated as exact', whatHappens: 'A filter or sample is used as an authoritative membership test.', architectureResponse: 'The operator keeps an exact store for decisions that cannot tolerate error.', remainingVulnerability: 'A teaching model is not every production access pattern.' },
    ],
    lessons: {
      important: ['Read the precondition before changing the algorithm.', 'Separate a teaching model from a production engine.', 'Keep this case hypothetical.'],
      misconceptions: ['A successful demo proves the algorithm is valid for every input.', 'A better Big O class always wins.'],
      tradeoffs: ['Stronger checks reject more inputs and catch more mistakes before a wrong result is published.'],
      recommendations: ['Use the algorithm engineering labs.', 'Label simulations.', 'Keep unpublished architecture out of the case.'],
      relatedConcepts: ['Complexity', 'Graphs', 'Correctness'],
      furtherQuestions: ['Which evidence would change first?', 'What happens when the subset limit is reached?'],
    },
    challenges: [
      {
        id: `${input.id}:algo-review`,
        title: input.decisionTitle,
        kind: 'architecture_decision',
        prompt: 'Choose how this hypothetical system should expose and recover its algorithm failure.',
        requirements: ['Name the evidence to collect.', 'Name a failure test.', 'State remaining risk.'],
        alternatives: ['Run the algorithm and hope.', 'Check the precondition and then repair.'],
        evaluationCriteria: ['The answer names a testable failure.', 'The answer stays hypothetical.'],
        referenceDiscussion: 'Check the precondition, test the failure, and keep the scenario hypothetical.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'What should an engineer inspect first when an algorithm result looks wrong?', options: ['Only the page styling', 'The precondition, invariant, and trace'], correctIndex: 1, explanation: 'Algorithm symptoms need the documented constraints, not page styling.' },
      { id: `${input.id}:q2`, question: 'Why is this case labeled hypothetical?', options: ['It copies a confidential production design', 'It is a teaching scenario and not a documented company architecture'], correctIndex: 1, explanation: 'The case must stay separate from named company infrastructure.' },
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
  domain: EngineeringCaseStudy['domain'];
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: input.domain,
    difficulty: 'intermediate',
    learningObjectives: [
      'Separate the published documentation facts from later engineering interpretation.',
      'Explain the documented index or eviction behavior without inventing internals.',
      'Name one operational limit that the documentation itself describes.',
    ],
    prerequisites: ['LES-027', 'LES-030'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Indexes', 'Hashing', 'Eviction', 'Ordering'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: ['LES-027', 'LES-030', 'LES-031'],
    relatedPathIds: ['path-algorithm-engineering', 'path-advanced-data-structures'],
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
      availability: ['Documented product limits remain in force.'],
      security: ['Do not include credentials or private data.'],
      data: ['Index or eviction behavior follows the cited documentation.'],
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
      dataFlow: ['A query or cache write enters the documented product.', 'The product applies the cited index or eviction rule.', 'A later reader observes that documented behavior.'],
      communication: ['Query or cache interfaces described by the documentation.'],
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
        context: 'Teams often generalize one product implementation to every other implementation.',
        problem: 'A design copied from another product can violate the documented index or eviction rules.',
        constraints: ['Stay inside the cited documentation.', 'Do not invent private metrics.'],
        alternatives: [
          { name: 'Assume every cache or database works the same way', summary: 'Simple and often wrong.' },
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
    scalingChallenges: ['A different product version can change defaults.', 'Index choice depends on query shape and update rate.'],
    failureScenarios: [
      { title: 'Documented implementation limit', whatHappens: 'A query or eviction meets a documented rule.', architectureResponse: 'The operator follows the cited rule.', remainingVulnerability: 'A later product version may change the default.' },
    ],
    lessons: {
      important: ['Cite the documentation.', 'Separate interpretation.', 'Do not invent internals.'],
      misconceptions: ['Every database index is a hash table.', 'Every cache uses exact LRU.'],
      tradeoffs: ['A more specialized index can help one query shape and cost extra writes.'],
      recommendations: ['Read the cited page.', 'Check the installed version.'],
      relatedConcepts: ['B-trees', 'Hash indexes', 'Eviction'],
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

export const ALGORITHM_ENGINEERING_CASES: EngineeringCaseStudy[] = [
  documentedDocsCase({
    id: 'ecs-postgres-btree-indexes',
    title: 'PostgreSQL B-tree and hash index types',
    shortDescription: 'A documentation study of PostgreSQL index types, including default B-tree indexes and equality-only hash indexes.',
    organization: 'PostgreSQL',
    architectureType: 'Database index documentation',
    domain: 'Database engineering',
    system: 'PostgreSQL indexes, as described in the current index-types documentation.',
    purpose: 'Teach that index choice follows documented query operators.',
    problem: 'Learners often treat every index as a hash table.',
    fact: 'PostgreSQL documentation says that by default the CREATE INDEX command creates B-tree indexes.',
    secondFact: 'The same documentation says hash indexes store a 32-bit hash code and can only handle simple equality comparisons.',
    interpretation: 'This is documentation about PostgreSQL index types. It does not mean the teaching B-tree on the algorithm route is PostgreSQL, and this app does not run PostgreSQL.',
    sourceId: 'postgres-index-types',
    sourceTitle: 'PostgreSQL documentation: Index Types',
    publisher: 'PostgreSQL Global Development Group',
    url: 'https://www.postgresql.org/docs/current/indexes-types.html',
    sourceClaims: [
      'By default, the CREATE INDEX command creates B-tree indexes.',
      'Hash indexes store a 32-bit hash code derived from the value of the indexed column and can only handle simple equality comparisons.',
    ],
    limitation: 'The case follows the PostgreSQL current index-types page accessed on 2026-12-27. Later versions can differ.',
    components: [
      { name: 'Query clause', responsibility: 'Name the comparison the planner may support.' },
      { name: 'B-tree index', responsibility: 'Handle documented equality and range comparisons on sortable data.' },
      { name: 'Hash index', responsibility: 'Handle documented equality comparisons only.' },
    ],
    followUp: 'ecs-postgres-bitmap-scans',
  }),
  documentedDocsCase({
    id: 'ecs-postgres-bitmap-scans',
    title: 'PostgreSQL bitmap scans and lost index order',
    shortDescription: 'A documentation study of PostgreSQL bitmap index combination, including physical row order and a possible separate sort.',
    organization: 'PostgreSQL',
    architectureType: 'Bitmap index combination',
    domain: 'Database engineering',
    system: 'PostgreSQL multiple-index combination, as described in the bitmap scans documentation.',
    purpose: 'Teach that combining indexes can lose the original index order.',
    problem: 'Learners often assume a combined index scan still returns rows in index order.',
    fact: 'PostgreSQL documentation says the system can combine multiple indexes by preparing bitmaps of matching row locations.',
    secondFact: 'The same documentation says table rows are visited in physical order, so any ordering of the original indexes is lost and a separate sort step is needed if the query has an ORDER BY clause.',
    interpretation: 'This is documentation about PostgreSQL bitmap scans. A teaching query plan in this app is not the PostgreSQL planner.',
    sourceId: 'postgres-bitmap-scans',
    sourceTitle: 'PostgreSQL documentation: Combining Multiple Indexes',
    publisher: 'PostgreSQL Global Development Group',
    url: 'https://www.postgresql.org/docs/current/indexes-bitmap-scans.html',
    sourceClaims: [
      'PostgreSQL can combine multiple indexes by preparing a bitmap of matching table row locations.',
      'Rows are visited in physical order, so original index ordering is lost and ORDER BY may need a separate sort.',
    ],
    limitation: 'The case follows the PostgreSQL current bitmap-scans page accessed on 2026-12-27. Later versions can differ.',
    components: [
      { name: 'Index scans', responsibility: 'Collect matching row locations for each usable clause.' },
      { name: 'Bitmap combine', responsibility: 'AND or OR the bitmaps as the query requires.' },
      { name: 'Heap visit', responsibility: 'Read matching rows in physical order.' },
    ],
    followUp: 'ecs-redis-eviction-docs',
  }),
  documentedDocsCase({
    id: 'ecs-redis-eviction-docs',
    title: 'Redis approximated LRU and LFU eviction',
    shortDescription: 'A documentation study of Redis eviction policies, including approximated LRU sampling and LFU Morris counters.',
    organization: 'Redis',
    architectureType: 'Cache eviction documentation',
    domain: 'Performance engineering',
    system: 'Redis key eviction, as described in the Redis eviction documentation.',
    purpose: 'Teach that a production cache may approximate LRU to save memory.',
    problem: 'Learners often assume every cache keeps an exact recency list.',
    fact: 'Redis documentation says the Redis LRU algorithm uses an approximation of the least recently used keys rather than calculating them exactly, sampling a small number of keys and evicting those with the longest time since last access.',
    secondFact: 'The same documentation says LFU uses a probabilistic Morris counter combined with a decay period, and that Redis does not use true LRU because it costs more memory.',
    interpretation: 'This is documentation about Redis eviction. The existing exact LRU Studio project is a different teaching model, and this app does not run Redis.',
    sourceId: 'redis-eviction',
    sourceTitle: 'Redis documentation: Key eviction',
    publisher: 'Redis',
    url: 'https://redis.io/docs/latest/develop/reference/eviction/',
    sourceClaims: [
      'Redis LRU is an approximation that samples keys rather than calculating exact least recently used keys.',
      'LFU uses a Morris counter and a decay period, and Redis avoids true LRU because of memory cost.',
    ],
    limitation: 'The case follows the Redis eviction page accessed on 2026-12-27. Later versions can differ.',
    components: [
      { name: 'maxmemory limit', responsibility: 'Trigger eviction when the cache exceeds the configured memory limit.' },
      { name: 'Sampled LRU', responsibility: 'Choose an eviction candidate from a sample of keys.' },
      { name: 'LFU counter', responsibility: 'Estimate access frequency with a compact counter and decay.' },
    ],
    followUp: 'ecs-dijkstra-negative-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-dijkstra-negative-hypothetical',
    title: 'Hypothetical router that runs Dijkstra on a negative edge',
    shortDescription: 'A teaching scenario where a shortest-path job accepts a negative weight and publishes a wrong settled distance.',
    difficulty: 'intermediate',
    architectureType: 'Shortest-path precondition',
    problem: 'A routing model includes a negative edge and still runs Dijkstra.',
    components: [
      { name: 'Graph input', responsibility: 'Carry nodes, edges, and weights.' },
      { name: 'Precondition check', responsibility: 'Refuse Dijkstra when any weight is negative.' },
      { name: 'Bellman-Ford path', responsibility: 'Compute distances when negative weights are allowed.' },
    ],
    decisionTitle: 'Refuse Dijkstra when a negative weight is present',
    followUp: 'ecs-avl-imbalance-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-avl-imbalance-hypothetical',
    title: 'Hypothetical dictionary that inserts sorted keys into a plain BST',
    shortDescription: 'A teaching scenario where sorted inserts turn a search tree into a chain and lookups degrade.',
    difficulty: 'beginner',
    architectureType: 'Balanced versus unbalanced search tree',
    problem: 'A dictionary receives sorted keys and never rebalances.',
    components: [
      { name: 'Plain BST', responsibility: 'Keep order without a height invariant.' },
      { name: 'AVL rotations', responsibility: 'Restore balance after an insert.' },
      { name: 'Lookup path', responsibility: 'Walk from the root to the requested key.' },
    ],
    decisionTitle: 'Rebalance when sorted inserts are possible',
    followUp: 'ecs-hash-flood-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-hash-flood-hypothetical',
    title: 'Hypothetical hash table that collapses under colliding keys',
    shortDescription: 'A teaching scenario where many keys land in one bucket and lookup becomes a linear scan.',
    difficulty: 'advanced',
    architectureType: 'Hash collision failure',
    problem: 'A weak hash maps attacker-chosen keys into one bucket.',
    components: [
      { name: 'Hash function', responsibility: 'Map keys to buckets.' },
      { name: 'Bucket chain', responsibility: 'Store colliding entries.' },
      { name: 'Resize or rehash rule', responsibility: 'Limit chain growth when the load factor rises.' },
    ],
    decisionTitle: 'Treat collision resistance as part of the hash-table design',
    followUp: 'ecs-greedy-coin-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-greedy-coin-hypothetical',
    title: 'Hypothetical cashier that always takes the largest coin',
    shortDescription: 'A teaching scenario where largest-first coin choice uses more coins than the optimal combination.',
    difficulty: 'beginner',
    architectureType: 'Greedy counterexample',
    problem: 'A change maker uses denominations 1, 3, and 4 and always picks the largest coin that fits.',
    components: [
      { name: 'Greedy rule', responsibility: 'Pick the largest coin that does not exceed the remainder.' },
      { name: 'Counterexample amount', responsibility: 'Show that 6 is made with three coins instead of two.' },
      { name: 'Dynamic program', responsibility: 'Compute a minimum-coin combination when greedy choice is invalid.' },
    ],
    decisionTitle: 'Reject a greedy coin rule after a counterexample',
    followUp: 'ecs-postgres-btree-indexes',
  }),
];
