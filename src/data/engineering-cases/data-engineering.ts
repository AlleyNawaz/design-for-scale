import type { EngineeringCaseStudy } from '@/domain/engineering-case';

function hypotheticalCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  domain: EngineeringCaseStudy['domain'];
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
    domain: input.domain,
    difficulty: input.difficulty,
    learningObjectives: [
      'Separate documented product behavior from this hypothetical design.',
      'Choose an ingestion and storage path with an explicit freshness trade-off.',
      'Name the quality, replay, and failure checks before a metric is published.',
    ],
    prerequisites: ['LES-122', 'LES-123'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['CDC', 'Partitioning', 'Idempotency', 'Data quality'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: ['LES-119', 'LES-122', 'LES-123'],
    relatedPathIds: ['path-data-engineering', 'path-distributed'],
    glossaryTerms: ['Latency', 'Throughput', 'Idempotency', 'Partitioning', 'Observability'],
    practiceLabIds: ['sd-news-feed'],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'hypothetical_scenario',
    architectureType: input.architectureType,
    studySequence: [
      'Read LES-122 and LES-123.',
      'Study this hypothetical design.',
      'Complete the architecture challenge.',
      'Open the data platform labs and replay the related failure.',
    ],
    problemBackground: {
      system: 'A hypothetical teaching system, not a named company architecture.',
      purpose: input.problem,
      users: 'Analysts, operators, and application teams.',
      problem: input.problem,
      whyInteresting: 'The live path and the trusted analytical path want different freshness and correctness guarantees.',
    },
    requirements: {
      functional: ['Land source changes.', 'Publish a trusted analytical table.', 'Support replay after a logic bug.'],
      nonFunctional: ['Duplicates must not change published totals.', 'Raw history remains available for replay.'],
      performance: ['Educational target: freshness within the stated contract, not a measured production SLA.'],
      availability: ['A consumer restart should resume from a durable position.'],
      security: ['Least privilege on raw personal fields.', 'No real personal data in the teaching dataset.'],
      data: ['Event ids or source keys are required for idempotent apply.'],
      operational: ['Lag, freshness, and quality scores are monitored separately from job exit status.'],
    },
    claims: [
      { statement: 'This case is a hypothetical engineering scenario created for teaching.', kind: 'hypothetical_example', sourceIds: [] },
      { statement: 'A durable landed copy makes replay possible after a transformation bug.', kind: 'engineering_interpretation', sourceIds: [] },
      { statement: 'The volumes and delays in this case are educational assumptions, not measurements from a live platform.', kind: 'educational_assumption', sourceIds: [] },
    ],
    architecture: {
      components: input.components,
      dataFlow: ['Source change is captured.', 'Raw events land durably.', 'A transform publishes the analytical table.', 'A quality gate decides whether consumers may read it.'],
      communication: ['Asynchronous change events.', 'Batch or merge loads into analytical tables.'],
      storage: ['Raw object or log storage.', 'Curated analytical tables.'],
      externalDependencies: ['The operational source system.'],
      failureBoundaries: ['A dashboard outage must not block raw landing.', 'A failed quality gate must not publish the table.'],
    },
    diagrams: [
      {
        id: `${input.id}-flow`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Hypothetical data flow for teaching.',
        explanation: 'Source changes land in a durable raw zone before curated tables and dashboards. Quality checks sit before publication.',
        items: input.components.map((item) => ({ label: item.name, detail: item.responsibility, tone: 'default' as const })),
      },
    ],
    decisions: [
      {
        id: `${input.id}:publish-gate`,
        title: input.decisionTitle,
        context: 'Consumers want fresh data and also need trusted totals.',
        problem: 'Publishing immediately reduces delay and can expose duplicates or broken schema.',
        constraints: ['Raw landing should continue during a quality failure.', 'Replay must be idempotent.'],
        alternatives: [
          { name: 'Publish as soon as the job exits', summary: 'Lower delay and weaker correctness.' },
          { name: 'Publish only after quality and reconciliation checks', summary: 'Higher delay and safer metrics.' },
        ],
        chosenApproach: 'Keep raw landing continuous and publish curated tables only after the quality gate passes.',
        reasoning: 'A green job status does not prove the rows are complete or unique.',
        tradeoffs: ['Waiting for checks delays dashboards.', 'Publishing early can spread bad totals.'],
        risks: ['A stuck quality job can make freshness miss its contract.'],
        consequences: ['Operators alert on freshness and quality, not only on process uptime.'],
        reconsiderWhen: ['The consumer can tolerate unreconciled exploratory data.'],
      },
    ],
    scalingChallenges: ['Hot keys can skew partitions.', 'Small files raise scan cost.', 'Backfills can starve live loads.'],
    failureScenarios: [
      { title: 'Duplicate retry', whatHappens: 'A consumer writes twice after a crash.', architectureResponse: 'Merge on event id or source key.', remainingVulnerability: 'A sink without a uniqueness rule can still double count.' },
      { title: 'Schema change', whatHappens: 'A new required field arrives.', architectureResponse: 'Quarantine incompatible events and alert.', remainingVulnerability: 'Readers of the old schema still need a migration window.' },
    ],
    lessons: {
      important: ['Land raw data before curated publication.', 'Measure lag and quality separately from job success.'],
      misconceptions: ['A running consumer does not prove the dashboard is correct.'],
      tradeoffs: ['Streaming lowers freshness delay and adds state and operations.'],
      recommendations: ['Make applies idempotent.', 'Reconcile before finance publication.'],
      relatedConcepts: ['CDC', 'Consumer lag', 'Fact grain'],
      furtherQuestions: ['What happens if retention expires before the consumer recovers?', 'Which fields need masking before analyst access?'],
    },
    challenges: [
      {
        id: `${input.id}:publish-choice`,
        title: input.decisionTitle,
        kind: 'architecture_decision',
        prompt: 'Choose when curated tables become visible to dashboards.',
        requirements: ['Keep raw landing available.', 'Prevent duplicate totals.', 'State the freshness trade-off.'],
        alternatives: ['Publish on job success.', 'Publish after quality and reconciliation.'],
        evaluationCriteria: ['The answer names a quality gate.', 'The answer keeps a replay path.'],
        referenceDiscussion: 'Publish curated tables only after uniqueness, freshness, and reconciliation checks. Raw landing can continue so a failed gate does not lose source history. This is a hypothetical teaching design.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'What should a job success status prove?', options: ['The published metric is correct', 'Only that the process finished'], correctIndex: 1, explanation: 'A process can finish after writing duplicate or incomplete rows.' },
      { id: `${input.id}:q2`, question: 'Why keep a raw landed copy?', options: ['To skip quality checks', 'To replay transforms without re-extracting the source'], correctIndex: 1, explanation: 'Raw history lets engineers fix logic and rerun.' },
    ],
    sources: [],
  };
}

export const DATA_ENGINEERING_CASES: EngineeringCaseStudy[] = [
  hypotheticalCase({
    id: 'ecs-clickstream-analytics',
    title: 'Hypothetical clickstream analytics platform',
    shortDescription: 'An educational clickstream design with a live session path and a trusted daily funnel. This is not a documented company architecture.',
    domain: 'Data engineering',
    difficulty: 'advanced',
    architectureType: 'Streaming plus batch analytics',
    problem: 'Product teams want live session counts and a trusted daily funnel from the same click events.',
    components: [
      { name: 'Event collector', responsibility: 'Accept click events with event ids and event time.' },
      { name: 'Partitioned log', responsibility: 'Store events durably for independent consumers.' },
      { name: 'Session stream', responsibility: 'Compute near-real-time sessions with watermarks.' },
      { name: 'Daily funnel job', responsibility: 'Publish reconciled funnel tables after quality checks.' },
    ],
    decisionTitle: 'Choose the trusted funnel publication gate',
    followUp: 'ecs-kafka-partition-log',
  }),
  hypotheticalCase({
    id: 'ecs-ecommerce-warehouse',
    title: 'Hypothetical e-commerce analytics warehouse',
    shortDescription: 'An educational warehouse design for orders, payments, and revenue. This is not a documented company architecture.',
    domain: 'Data engineering',
    difficulty: 'intermediate',
    architectureType: 'Dimensional warehouse',
    problem: 'Finance needs monthly revenue that does not double count order lines and payments.',
    components: [
      { name: 'Orders CDC', responsibility: 'Capture order and payment changes.' },
      { name: 'Raw landing', responsibility: 'Keep replayable source history.' },
      { name: 'Star schema', responsibility: 'Store fact order lines and dimensions.' },
      { name: 'Revenue mart', responsibility: 'Publish reconciled monthly revenue.' },
    ],
    decisionTitle: 'Choose the fact grain for revenue',
    followUp: 'ecs-postgres-standby',
  }),
  hypotheticalCase({
    id: 'ecs-cdc-reconciliation',
    title: 'Hypothetical CDC reconciliation pipeline',
    shortDescription: 'An educational CDC design that snapshots, tails a change log, and reconciles deletes. This is not a documented company architecture.',
    domain: 'Data engineering',
    difficulty: 'advanced',
    architectureType: 'CDC synchronization',
    problem: 'The warehouse must follow inserts, updates, and deletes from the operational orders database.',
    components: [
      { name: 'Snapshot', responsibility: 'Copy current rows at a recorded log position.' },
      { name: 'Log tail', responsibility: 'Apply later changes in commit order.' },
      { name: 'Merge sink', responsibility: 'Apply idempotent warehouse updates and deletes.' },
      { name: 'Reconciliation', responsibility: 'Compare source and warehouse counts before publish.' },
    ],
    decisionTitle: 'Choose snapshot plus log tail versus table polling',
    followUp: 'ecs-stripe-idempotency',
  }),
];
