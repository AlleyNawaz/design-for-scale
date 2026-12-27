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
    domain: 'Database engineering',
    difficulty: input.difficulty,
    learningObjectives: [
      'Separate this hypothetical design from any named company architecture.',
      'Trace the storage, transaction, or routing decision that the design must get right.',
      'Name remaining failure modes after the chosen control is applied.',
    ],
    prerequisites: ['LES-059', 'LES-062'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Transactions', 'Indexes', 'Replication', 'Sharding'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: ['LES-060', 'LES-062', 'LES-063'],
    relatedPathIds: ['path-database', 'path-db-internals'],
    glossaryTerms: ['Latency', 'Availability', 'Consistency', 'Fault tolerance'],
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'hypothetical_scenario',
    architectureType: input.architectureType,
    studySequence: [
      'Read LES-062 and LES-063.',
      'Study this hypothetical design.',
      'Complete the database challenge.',
      'Open the database engineering labs and trace the related model.',
    ],
    problemBackground: {
      system: 'A hypothetical teaching system, not a named company architecture.',
      purpose: input.problem,
      users: 'Backend engineers, database engineers, and on-call operators.',
      problem: input.problem,
      whyInteresting: 'Database failures look like application bugs until the plan, lock, replica, or shard evidence is read.',
    },
    requirements: {
      functional: ['Keep the declared invariant.', 'Reject or isolate a conflicting write.', 'Record enough evidence to debug a failure.'],
      nonFunctional: ['Keep failure domains explicit.', 'Label educational assumptions separately from measurements.'],
      performance: ['Educational target: name the delay sources. Do not treat this case as a measured SLA.'],
      availability: ['A lock wait, pool timeout, or replica lag should fail visibly.'],
      security: ['Do not weaken constraints or privileges just to make a demo succeed.'],
      data: ['Committed rows stay consistent with the documented transaction boundary.'],
      operational: ['Troubleshooting uses labeled simulations. This case does not connect a production database.'],
    },
    claims: [
      { statement: 'This case is a hypothetical engineering scenario created for teaching.', kind: 'hypothetical_example', sourceIds: [] },
      { statement: 'A working happy path does not prove that isolation, pooling, or failover will survive the failure case.', kind: 'engineering_interpretation', sourceIds: [] },
      { statement: 'The identifiers and timings in this case are educational assumptions, not measurements from a live system.', kind: 'educational_assumption', sourceIds: [] },
    ],
    architecture: {
      components: input.components,
      dataFlow: ['A client sends a statement.', 'The database plans, locks or versions rows, and commits or aborts.', 'A replica or shard may observe the result later.', 'The operator records the evidence.'],
      communication: ['Application connections and replica log shipping in the teaching design.'],
      storage: ['Tables, indexes, logs, and replica copies for the teaching design.'],
      externalDependencies: ['A real system would use a database server. This case does not connect one.'],
      failureBoundaries: ['A deadlock or serialization abort stops one transaction.', 'A lagging replica can return a stale read.'],
    },
    diagrams: [
      {
        id: `${input.id}-flow`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Hypothetical database flow for teaching.',
        explanation: 'The client request reaches storage, concurrency control, and any replica or shard. Each step is an explicit database decision.',
        items: input.components.map((item) => ({ label: item.name, detail: item.responsibility, tone: 'default' as const })),
      },
    ],
    decisions: [
      {
        id: `${input.id}:db-choice`,
        title: input.decisionTitle,
        context: 'Teams want a simple schema and also need correctness under concurrency and failure.',
        problem: 'An undocumented database design is easy to start and hard to debug when a lock, replica, or shard fails.',
        constraints: ['Keep the invariant.', 'Record the plan, lock, or replica evidence.'],
        alternatives: [
          { name: 'Retry without reading evidence', summary: 'Fast and loses the state needed to explain the failure.' },
          { name: 'Record plan, lock, or replica evidence first', summary: 'More work and a failure that can be tested.' },
        ],
        chosenApproach: 'Document the database decision and test the failure path.',
        reasoning: 'Operators cannot repair a transaction or replica state they cannot name.',
        tradeoffs: ['More records to maintain.', 'Faster diagnosis when a database control fails.'],
        risks: ['A secondary limit such as pool size or shard skew can still be forgotten.'],
        consequences: ['Reviewers test the failure path, not only the happy path.'],
        reconsiderWhen: ['The system is a single local script with no shared data.'],
      },
    ],
    scalingChallenges: ['More writers increase lock and version pressure.', 'Replicas hide primary load until lag grows.', 'A poor shard key concentrates writes.'],
    failureScenarios: [
      { title: 'Concurrency conflict', whatHappens: 'Two transactions touch the same invariant.', architectureResponse: 'The engine locks, versions, or aborts according to the documented model.', remainingVulnerability: 'A retry without an idempotency key can apply the write twice.' },
      { title: 'Stale or lost replica state', whatHappens: 'A replica lags or a failover promotes an incomplete copy.', architectureResponse: 'The operator measures lag and fences the old primary.', remainingVulnerability: 'A mistaken delete still replicates.' },
    ],
    lessons: {
      important: ['Read evidence before changing isolation or hardware.', 'Separate a replica from a backup.', 'Keep this case hypothetical.'],
      misconceptions: ['An index always beats a scan.', 'Repeatable read means the same thing in every engine.'],
      tradeoffs: ['Stronger isolation and synchronous replication reduce some anomalies and add waits or aborts.'],
      recommendations: ['Use the database engineering labs.', 'Label simulations.', 'Keep unpublished architecture out of the case.'],
      relatedConcepts: ['MVCC', 'Replication', 'Sharding'],
      furtherQuestions: ['Which evidence would change first?', 'What happens when the primary fails?'],
    },
    challenges: [
      {
        id: `${input.id}:db-review`,
        title: input.decisionTitle,
        kind: 'architecture_decision',
        prompt: 'Choose how this hypothetical system should expose and recover its database failure.',
        requirements: ['Name the evidence to collect.', 'Name a failure test.', 'State remaining risk.'],
        alternatives: ['Retry immediately.', 'Collect plan, lock, or replica evidence and then repair.'],
        evaluationCriteria: ['The answer names a testable failure.', 'The answer stays hypothetical.'],
        referenceDiscussion: 'Collect the evidence, test the failure, and keep the scenario hypothetical.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'What should an operator inspect first when a write is slow and the cause is unclear?', options: ['Only the CSS bundle', 'Plan, locks, pool wait, and replica lag'], correctIndex: 1, explanation: 'Database symptoms need storage and concurrency evidence, not page styling.' },
      { id: `${input.id}:q2`, question: 'Why is this case labeled hypothetical?', options: ['It copies a confidential database design', 'It is a teaching scenario and not a documented company architecture'], correctIndex: 1, explanation: 'The case must stay separate from named company infrastructure.' },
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
    domain: 'Database engineering',
    difficulty: 'intermediate',
    learningObjectives: [
      'Separate the published documentation facts from later engineering interpretation.',
      'Explain the documented storage or durability behavior without inventing internals.',
      'Name one operational limit that the documentation itself describes.',
    ],
    prerequisites: ['LES-061', 'LES-062'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['MVCC', 'Durability', 'Storage engine', 'Recovery'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: ['LES-061', 'LES-062', 'LES-065'],
    relatedPathIds: ['path-database', 'path-db-internals'],
    glossaryTerms: ['Durability', 'Consistency', 'Availability'],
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
      availability: ['Documented durability limits remain in force.'],
      security: ['Do not include credentials or private data.'],
      data: ['Version or persistence behavior follows the cited documentation.'],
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
      dataFlow: ['A client changes data.', 'The engine records the documented durability or version state.', 'A later reader or restart observes that documented behavior.'],
      communication: ['Client connections to the documented product.'],
      storage: input.components.map((item) => item.name),
      externalDependencies: ['The installed product version and its configuration.'],
      failureBoundaries: ['A crash or long reader can expose the documented recovery or cleanup limit.'],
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
        context: 'Teams often generalize one database engine to every other engine.',
        problem: 'A design copied from another product can violate the documented durability or version rules.',
        constraints: ['Stay inside the cited documentation.', 'Do not invent private metrics.'],
        alternatives: [
          { name: 'Assume every engine works the same way', summary: 'Simple and often wrong.' },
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
    scalingChallenges: ['Long transactions can delay documented cleanup.', 'Persistence settings change the loss window.'],
    failureScenarios: [
      { title: 'Documented durability or cleanup limit', whatHappens: 'A crash, restart, or long reader meets the documented limit.', architectureResponse: 'The operator follows the cited persistence or version rule.', remainingVulnerability: 'A later product version may change the default.' },
    ],
    lessons: {
      important: ['Cite the documentation.', 'Separate interpretation.', 'Do not invent internals.'],
      misconceptions: ['Every database uses the same MVCC or persistence design.'],
      tradeoffs: ['Stronger durability settings can cost latency or restart time.'],
      recommendations: ['Read the cited page.', 'Check the installed version.'],
      relatedConcepts: ['MVCC', 'WAL', 'Persistence'],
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

export const DATABASE_ENGINEERING_CASES: EngineeringCaseStudy[] = [
  documentedDocsCase({
    id: 'ecs-postgres-mvcc-docs',
    title: 'PostgreSQL MVCC snapshot visibility',
    shortDescription: 'A documentation study of PostgreSQL multiversion concurrency control and the claim that reads do not block writes.',
    organization: 'PostgreSQL',
    architectureType: 'Multiversion concurrency control',
    system: 'PostgreSQL concurrency control, as described in current PostgreSQL documentation.',
    purpose: 'Teach snapshot visibility from the product documentation.',
    problem: 'Readers and writers share rows. The documentation describes MVCC rather than a purely lock-based model.',
    fact: 'PostgreSQL documentation says each SQL statement sees a snapshot of data as it was some time ago, regardless of the current state of the underlying data.',
    secondFact: 'PostgreSQL documentation says that in MVCC, locks acquired for querying do not conflict with locks acquired for writing, so reading never blocks writing and writing never blocks reading.',
    interpretation: 'Applications still need to choose isolation and handle serialization failures. The documentation claim is about PostgreSQL MVCC, not every database.',
    sourceId: 'pg-mvcc-intro',
    sourceTitle: 'PostgreSQL Documentation: 13.1 Introduction',
    publisher: 'PostgreSQL Global Development Group',
    url: 'https://www.postgresql.org/docs/current/mvcc-intro.html',
    sourceClaims: [
      'PostgreSQL documentation says it maintains data consistency with multiversion concurrency control.',
      'PostgreSQL documentation says each SQL statement sees a snapshot of data as it was some time ago.',
      'PostgreSQL documentation says reading never blocks writing and writing never blocks reading under its MVCC model.',
    ],
    limitation: 'The fetched page identified itself as current PostgreSQL documentation chapter 13.1. Later versions can change wording. This case adds no unpublished internals.',
    components: [
      { name: 'SQL statement', responsibility: 'Read a snapshot rather than every later committed change.' },
      { name: 'MVCC versions', responsibility: 'Keep enough row history for the snapshot.' },
      { name: 'Transaction isolation', responsibility: 'Apply the documented isolation rules to concurrent sessions.' },
    ],
    followUp: 'ecs-postgres-standby',
  }),
  documentedDocsCase({
    id: 'ecs-innodb-mvcc-docs',
    title: 'InnoDB multi-versioning and undo logs',
    shortDescription: 'A documentation study of InnoDB row versions, undo logs, purge, and secondary-index version checks.',
    organization: 'MySQL',
    architectureType: 'InnoDB multi-version storage',
    system: 'MySQL InnoDB multi-versioning, as described in the MySQL 8.4 reference manual.',
    purpose: 'Teach InnoDB version reconstruction from the product documentation.',
    problem: 'Concurrent readers need older row versions while writers update clustered rows.',
    fact: 'MySQL 8.4 documentation says InnoDB keeps information about old versions of changed rows in undo tablespaces in a rollback segment.',
    secondFact: 'MySQL 8.4 documentation says clustered index records are updated in place, while secondary index records are not updated in place and are delete-marked when an indexed column changes.',
    interpretation: 'InnoDB MVCC is not the same physical design as a PostgreSQL heap of row versions. A lesson that treats them as identical is wrong.',
    sourceId: 'innodb-multiversion',
    sourceTitle: 'MySQL 8.4 Reference Manual: InnoDB Multi-Versioning',
    publisher: 'Oracle',
    url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-multi-versioning.html',
    sourceClaims: [
      'InnoDB keeps old versions of changed rows to support concurrency and rollback.',
      'Undo information is stored in undo tablespaces in a rollback segment.',
      'Clustered index records are updated in place, and secondary index records are delete-marked rather than updated in place.',
    ],
    limitation: 'The case follows the MySQL 8.4 manual page accessed on 2026-12-27. Other MySQL versions can differ.',
    components: [
      { name: 'Clustered index row', responsibility: 'Store the current row and hidden transaction fields.' },
      { name: 'Undo log', responsibility: 'Rebuild an earlier row version for a consistent read.' },
      { name: 'Purge', responsibility: 'Remove delete-marked records after no snapshot still needs them.' },
    ],
    followUp: 'ecs-postgres-mvcc-docs',
  }),
  documentedDocsCase({
    id: 'ecs-redis-persistence-docs',
    title: 'Redis RDB and AOF persistence trade-offs',
    shortDescription: 'A documentation study of Redis snapshot and append-only persistence, including the documented loss windows.',
    organization: 'Redis',
    architectureType: 'In-memory store with optional persistence',
    system: 'Redis persistence, as described in current Redis documentation.',
    purpose: 'Teach the documented durability choices for Redis.',
    problem: 'An in-memory store can lose recent writes unless persistence is configured and understood.',
    fact: 'Redis documentation says RDB persistence performs point-in-time snapshots at specified intervals, and AOF persistence logs every write operation received by the server.',
    secondFact: 'Redis documentation says the default AOF policy of fsync every second can lose one second of writes, and that RDB is not good if the goal is to minimize data loss after a crash.',
    interpretation: 'A Redis cache and a Redis durable store are different configurations. Persistence choice is a durability decision, not an automatic property of using Redis.',
    sourceId: 'redis-persistence',
    sourceTitle: 'Redis persistence',
    publisher: 'Redis',
    url: 'https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/',
    sourceClaims: [
      'RDB persistence performs point-in-time snapshots of the dataset at specified intervals.',
      'AOF persistence logs every write operation received by the server.',
      'With the default AOF fsync every second policy, Redis can lose one second of writes.',
    ],
    limitation: 'The case follows the Redis persistence page accessed on 2026-12-27. Redis Software options mentioned on that page are out of scope.',
    components: [
      { name: 'In-memory dataset', responsibility: 'Serve reads and writes from memory.' },
      { name: 'RDB snapshot', responsibility: 'Write a compact point-in-time file.' },
      { name: 'AOF log', responsibility: 'Append write commands for replay.' },
    ],
    followUp: 'ecs-innodb-mvcc-docs',
  }),
  hypotheticalCase({
    id: 'ecs-pool-exhaustion-hypothetical',
    title: 'Hypothetical checkout pool exhaustion',
    shortDescription: 'A teaching scenario where checkout requests time out waiting for pooled connections while the database still has spare CPU.',
    difficulty: 'intermediate',
    architectureType: 'Application connection pool',
    problem: 'Checkout latency rises because requests wait for a free database connection.',
    components: [
      { name: 'Checkout requests', responsibility: 'Borrow a connection and run a short transaction.' },
      { name: 'Connection pool', responsibility: 'Limit concurrent database sessions and time out waiters.' },
      { name: 'Database', responsibility: 'Execute the statements that hold each connection.' },
    ],
    decisionTitle: 'Find long connection holders before raising the pool',
    followUp: 'ecs-postgres-standby',
  }),
  hypotheticalCase({
    id: 'ecs-write-skew-hypothetical',
    title: 'Hypothetical on-call write skew',
    shortDescription: 'A teaching scenario where two doctors both go off call after each sees the other still on call.',
    difficulty: 'advanced',
    architectureType: 'Snapshot isolation invariant',
    problem: 'Two concurrent transactions each update a different row and break a shared invariant.',
    components: [
      { name: 'Doctor A transaction', responsibility: 'Read the on-call set and try to leave.' },
      { name: 'Doctor B transaction', responsibility: 'Read the same on-call set and try to leave.' },
      { name: 'Invariant check', responsibility: 'Keep at least one doctor on call.' },
    ],
    decisionTitle: 'Protect the shared invariant with a serializable check or a lock',
    followUp: 'ecs-postgres-mvcc-docs',
  }),
  hypotheticalCase({
    id: 'ecs-migration-lock-hypothetical',
    title: 'Hypothetical blocking schema migration',
    shortDescription: 'A teaching scenario where a schema rewrite that finished quickly on a laptop locks a large production table.',
    difficulty: 'advanced',
    architectureType: 'Online schema change',
    problem: 'A column change must stay compatible with running application versions.',
    components: [
      { name: 'Old application', responsibility: 'Read and write the old column.' },
      { name: 'Migration job', responsibility: 'Expand, backfill, and later contract the schema.' },
      { name: 'New application', responsibility: 'Read the new column after the backfill.' },
    ],
    decisionTitle: 'Use expand and contract instead of a blocking rewrite',
    followUp: 'ecs-gitlab-2017-database',
  }),
  hypotheticalCase({
    id: 'ecs-hot-shard-hypothetical',
    title: 'Hypothetical hot shard from a monotonic key',
    shortDescription: 'A teaching scenario where sharding by creation time sends every new write to one shard.',
    difficulty: 'advanced',
    architectureType: 'Range-sharded write path',
    problem: 'New rows concentrate on the newest range while older shards stay quiet.',
    components: [
      { name: 'Router', responsibility: 'Send each row to a shard from the shard key.' },
      { name: 'Newest shard', responsibility: 'Accept the current time range.' },
      { name: 'Older shards', responsibility: 'Hold historical ranges with little new write traffic.' },
    ],
    decisionTitle: 'Choose a shard key that spreads writes and keeps the main query local',
    followUp: 'ecs-postgres-standby',
  }),
];
