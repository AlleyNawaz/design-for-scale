import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface DeStudioSpec {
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

function buildProject(spec: DeStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: 'Database engineering',
    projectType: 'pipeline',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into measurable requirements.`,
      'Keep raw landed records so a failed transform can be replayed.',
      'Make retries idempotent so duplicate input does not change the published result.',
      'State that the starter is a local educational model, not a live data platform.',
    ],
    prerequisites: ['LES-122', 'LES-123'],
    requiredSkills: [spec.skill, 'Idempotent writes', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A pipeline that cannot replay, deduplicate, or explain failure will publish wrong analytical results even when the process exits successfully.',
    educationalShortcuts: [
      'The starter keeps records in process memory. It does not run Kafka, Spark, Flink, or a cloud warehouse.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic input records.',
        'Reject or quarantine invalid records without dropping them silently.',
        'Publish a deterministic result for the same input.',
        'Ignore a duplicate event id on retry.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no network access.',
        'Failure output names the rejected record or stage.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs a production data platform.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid records publish a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid records.' },
        { id: 'acc-duplicate', statement: 'A duplicate event id does not change the published result.', howToVerify: 'Run the acceptance test named duplicate retry.' },
        { id: 'acc-invalid', statement: 'An invalid record is quarantined and is not published.', howToVerify: 'Run the acceptance test named invalid record.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic records, validates them, applies idempotent writes, and publishes a small result.`,
      whyThisShape: 'An in-memory pipeline is enough to teach landing, validation, idempotency, and replay without pretending a cluster is running.',
      alternatives: [
        { name: 'Write straight to the published table', limitation: 'A logic bug cannot be replayed from raw history.' },
        { name: 'Append every retry', limitation: 'At-least-once delivery duplicates the published result.' },
      ],
      dataFlow: ['Land the raw record.', 'Validate required fields.', 'Apply the record once by event id.', 'Publish the curated result.'],
      apiDesign: [`${spec.exportName}() returns land, publish, and inspect helpers.`],
      dataDesign: ['Raw records keep the original payload.', 'Published rows are keyed so retries replace rather than append.'],
      failureBoundaries: ['Invalid records go to quarantine.', 'A failed publish leaves the previous published result unchanged.'],
      security: ['Use synthetic identifiers only.', 'Do not log secrets or real personal data.'],
      scaling: ['This model is single-process.', 'A real platform adds partitions, checkpoints, and storage.'],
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
          `Record one failure case that ${focus.toLowerCase()} must handle.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping replay or idempotency in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement landing, validation, and idempotent publish. This does not run a live data platform.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, duplicate, and invalid-record cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid records stay out of the published result.' },
    ],
    qualityChecklist: [
      'Raw records are kept for replay.',
      'Duplicate event ids do not change the published result.',
      'Invalid records are quarantined.',
      'The README says the model is not a live cluster.',
      'Tests use synthetic identifiers only.',
    ],
    extensions: [
      { id: 'ext-replay', title: 'Replay from raw records', whenUseful: 'A transform bug is found after publication.', operationalCost: 'Replay needs a stable raw history and an idempotent sink.', instructions: 'Rebuild the published result from raw records and prove the second run matches the first.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What is the published grain?', 'How does a retry stay idempotent?', 'What does this starter not run?', 'Which quality check blocks publication?'],
    relatedLessonIds: ['LES-122', 'LES-123'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: DeStudioSpec[] = [
  { id: 'stu-batch-etl', title: 'Build a batch ETL pipeline', shortDescription: 'Build a local batch ETL pipeline that lands orders, quarantines invalid rows, and publishes a deterministic daily total.', difficulty: 'Beginner', hours: 16, folder: 'batch-etl', exportName: 'createBatchEtl', problem: 'A daily sales total is rebuilt from order files. Retries and bad rows currently change the published number.', caseId: 'ecs-ecommerce-warehouse', skill: 'Batch ETL', phaseFocus: ['Requirements', 'Raw landing', 'Validation', 'Core implementation', 'Idempotent publish', 'Review and report'] },
  { id: 'stu-event-ingestion', title: 'Design an event ingestion system', shortDescription: 'Build a local event ingestion buffer that accepts synthetic events, applies backpressure, and records rejected payloads.', difficulty: 'Intermediate', hours: 18, folder: 'event-ingestion', exportName: 'createEventIngestion', problem: 'Click events arrive faster than the sink can write. Unbounded memory and silent drops hide the overload.', caseId: 'ecs-clickstream-analytics', skill: 'Event ingestion', phaseFocus: ['Ingest contract', 'Backpressure', 'Dead letter path', 'Core implementation', 'Lag accounting', 'Review and report'] },
  { id: 'stu-stream-pipeline', title: 'Build a Kafka-style streaming pipeline simulation', shortDescription: 'Build a local partitioned log simulation with offsets, consumer lag, and replay. This is not a Kafka cluster.', difficulty: 'Intermediate', hours: 20, folder: 'stream-pipeline', exportName: 'createStreamPipeline', problem: 'Consumers need ordered partition reads, durable offsets, and replay without claiming a real broker is running.', caseId: 'ecs-clickstream-analytics', skill: 'Stream offsets', phaseFocus: ['Partition plan', 'Offset commits', 'Consumer groups', 'Core implementation', 'Replay', 'Review and report'] },
  { id: 'stu-analytics-warehouse', title: 'Build an analytical data warehouse', shortDescription: 'Build a local star-schema loader that declares fact grain and publishes monthly revenue without double counting.', difficulty: 'Intermediate', hours: 18, folder: 'analytics-warehouse', exportName: 'createWarehouse', problem: 'Analysts join order lines to payments and the revenue total doubles.', caseId: 'ecs-ecommerce-warehouse', skill: 'Dimensional modeling', phaseFocus: ['Fact grain', 'Dimensions', 'Load rules', 'Core implementation', 'Revenue query', 'Review and report'] },
  { id: 'stu-cdc-sync', title: 'Design a CDC synchronization architecture', shortDescription: 'Build a local CDC apply loop that snapshots rows, applies ordered changes, and removes deleted keys.', difficulty: 'Advanced', hours: 22, folder: 'cdc-sync', exportName: 'createCdcSync', problem: 'The warehouse copy misses deletes and applies an older update after a newer one.', caseId: 'ecs-cdc-reconciliation', skill: 'CDC apply', phaseFocus: ['Snapshot position', 'Change order', 'Deletes', 'Core implementation', 'Reconciliation', 'Review and report'] },
  { id: 'stu-data-quality', title: 'Build a data quality validation system', shortDescription: 'Build a local quality gate that checks completeness, uniqueness, validity, and referential integrity before publication.', difficulty: 'Intermediate', hours: 16, folder: 'data-quality', exportName: 'createQualityGate', problem: 'A dashboard publishes even when emails are missing, ids repeat, and customer keys are unknown.', caseId: 'ecs-ecommerce-warehouse', skill: 'Data quality', phaseFocus: ['Quality dimensions', 'Rule set', 'Quarantine', 'Core implementation', 'Publish gate', 'Review and report'] },
  { id: 'stu-lineage-explorer', title: 'Build a data lineage explorer', shortDescription: 'Build a local lineage explorer that walks sources, transforms, and consumers for a selected dataset.', difficulty: 'Intermediate', hours: 16, folder: 'lineage-explorer', exportName: 'createLineageExplorer', problem: 'A column rename breaks a dashboard because nobody can see the downstream consumers.', caseId: 'ecs-ecommerce-warehouse', skill: 'Lineage', phaseFocus: ['Graph model', 'Upstream walk', 'Downstream walk', 'Core implementation', 'Impact report', 'Review and report'] },
  { id: 'stu-lakehouse-platform', title: 'Design a lakehouse platform', shortDescription: 'Build a local lakehouse table model with raw, cleaned, and analytical layers plus snapshot versions.', difficulty: 'Advanced', hours: 22, folder: 'lakehouse-platform', exportName: 'createLakehouse', problem: 'Frequent small writes leave the analytical table slow, and readers can see a half-published file set.', caseId: 'ecs-clickstream-analytics', skill: 'Lakehouse snapshots', phaseFocus: ['Zone contracts', 'Snapshot commit', 'Compaction', 'Core implementation', 'Time travel', 'Review and report'] },
  { id: 'stu-realtime-analytics', title: 'Build a real-time analytics architecture', shortDescription: 'Build a local real-time analytics model that sessionizes events and keeps a separate trusted daily total.', difficulty: 'Advanced', hours: 22, folder: 'realtime-analytics', exportName: 'createRealtimeAnalytics', problem: 'The live session chart is being used as the finance source of truth and late events change yesterday.', caseId: 'ecs-clickstream-analytics', skill: 'Event time', phaseFocus: ['Event time', 'Windows', 'Late events', 'Core implementation', 'Trusted daily path', 'Review and report'] },
  { id: 'stu-ecommerce-data-platform', title: 'Design a data platform for an e-commerce application', shortDescription: 'Build a local e-commerce data platform slice that connects ingestion, quality, warehouse publish, and a revenue read model.', difficulty: 'Expert', hours: 30, folder: 'ecommerce-data-platform', exportName: 'createEcommercePlatform', problem: 'Checkout, fraud, and finance all read orders, but they need different freshness and the published revenue still drifts after retries.', caseId: 'ecs-ecommerce-warehouse', skill: 'Platform design', phaseFocus: ['Platform requirements', 'Ingestion path', 'Quality and CDC', 'Core implementation', 'Serving paths', 'Review and report'] },
];

export const STUDIO_DATA_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
