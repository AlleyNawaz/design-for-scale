import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface DbStudioSpec {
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

function buildProject(spec: DbStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: 'Database engineering',
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic database model.`,
      'Keep SQL, transaction, and routing results labeled as local educational models.',
      'Reject invalid schema, lock, or shard input without inventing a result.',
      'State that the starter does not connect a production database.',
    ],
    prerequisites: ['LES-055', 'LES-062'],
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A database model that accepts a broken key, a lost update, or a hot shard will look complete while the invariant is already wrong.',
    educationalShortcuts: [
      'The starter keeps records in process memory. It does not connect PostgreSQL, MySQL, or a production database.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic database inputs.',
        'Reject invalid schema, transaction, or shard input without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no production database.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs a real database server.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the database rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach schema, transactions, and routing without pretending a database server is running.',
      alternatives: [
        { name: 'Accept every write', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Connect a production database from the starter', limitation: 'The course would expose credentials and real data.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the schema, transaction, or routing rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic rows, transactions, or shard keys.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic identifiers only.', 'Do not store real credentials.', 'Do not concatenate untrusted SQL.'],
      scaling: ['This model is single-process.', 'A real system adds a database server, replicas, and backups.'],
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
          `Record one invalid key, transaction, or shard that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not connect a production database.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid schema, transaction, or shard input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a real database server.',
      'Tests use synthetic identifiers only.',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does invalid input fail closed?', 'What does this starter not run?', 'Which check blocks a bad write?'],
    relatedLessonIds: ['LES-055', 'LES-062', 'LES-063'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: DbStudioSpec[] = [
  { id: 'stu-ecommerce-database', title: 'Design a Production-Ready E-commerce Database', shortDescription: 'Build a local schema model for customers, orders, items, and payments with uniqueness checks.', difficulty: 'Beginner', hours: 14, folder: 'ecommerce-database', exportName: 'createEcommerceDatabase', problem: 'An order total is stored without keys, item rows, or a unique payment capture.', caseId: 'ecs-pool-exhaustion-hypothetical', skill: 'Relational schema design', phaseFocus: ['Entity contract', 'Key design', 'Payment uniqueness', 'Core implementation', 'Orphan reject', 'Review and report'] },
  { id: 'stu-banking-database', title: 'Build a Transaction-Safe Banking Database', shortDescription: 'Build a local transfer model that debits and credits in one boundary.', difficulty: 'Intermediate', hours: 16, folder: 'banking-database', exportName: 'createBankingDatabase', problem: 'A transfer can debit one account without crediting the other.', caseId: 'ecs-write-skew-hypothetical', skill: 'Transaction boundary', phaseFocus: ['Account contract', 'Debit rule', 'Credit rule', 'Core implementation', 'Partial transfer reject', 'Review and report'] },
  { id: 'stu-inventory-reservation', title: 'Design an Inventory Reservation System', shortDescription: 'Build a local reservation model that refuses to oversell the last unit.', difficulty: 'Intermediate', hours: 16, folder: 'inventory-reservation', exportName: 'createInventoryReservation', problem: 'Two checkouts can both observe the last unit and both reserve it.', caseId: 'ecs-write-skew-hypothetical', skill: 'Conditional reservation', phaseFocus: ['Stock contract', 'Reservation rule', 'Expiry rule', 'Core implementation', 'Oversell reject', 'Review and report'] },
  { id: 'stu-db-url-shortener', title: 'Build a Persistent Short-Code Lookup Store', shortDescription: 'Build a local short-code model with uniqueness and a lookup path.', difficulty: 'Beginner', hours: 14, folder: 'db-url-shortener', exportName: 'createDbUrlShortener', problem: 'Short codes collide and lookups scan an unordered list.', caseId: 'ecs-pool-exhaustion-hypothetical', skill: 'Unique code lookup', phaseFocus: ['Code contract', 'Uniqueness rule', 'Lookup path', 'Core implementation', 'Collision reject', 'Review and report'] },
  { id: 'stu-social-database', title: 'Design a High-Traffic Social Network Database', shortDescription: 'Build a local follow and post model and decide whether follower counts are stored.', difficulty: 'Advanced', hours: 18, folder: 'social-database', exportName: 'createSocialDatabase', problem: 'Follower counts drift from the follow table.', caseId: 'ecs-hot-shard-hypothetical', skill: 'Social data model', phaseFocus: ['Follow contract', 'Post model', 'Count strategy', 'Core implementation', 'Duplicate follow reject', 'Review and report'] },
  { id: 'stu-multitenant-saas-data', title: 'Build a Multi-Tenant SaaS Data Model', shortDescription: 'Build a local tenant model that rejects a row missing its tenant key.', difficulty: 'Advanced', hours: 18, folder: 'multitenant-saas-data', exportName: 'createMultitenantSaasData', problem: 'Queries can return another tenant row because the tenant key is optional.', caseId: 'ecs-hot-shard-hypothetical', skill: 'Tenant isolation', phaseFocus: ['Tenant contract', 'Row key', 'Query predicate', 'Core implementation', 'Cross-tenant reject', 'Review and report'] },
  { id: 'stu-read-replica-architecture', title: 'Design a Read-Replica Architecture', shortDescription: 'Build a local primary and replica model that labels stale reads and failover loss.', difficulty: 'Advanced', hours: 18, folder: 'read-replica-architecture', exportName: 'createReadReplicaArchitecture', problem: 'A replica read is treated as current even while the replica lags.', caseId: 'ecs-postgres-standby', skill: 'Replica lag model', phaseFocus: ['Primary log', 'Replica apply', 'Stale read', 'Core implementation', 'Failover loss', 'Review and report'] },
  { id: 'stu-sharded-database', title: 'Design a Sharded Database', shortDescription: 'Build a local shard router that reports distribution and hot keys.', difficulty: 'Advanced', hours: 18, folder: 'sharded-database', exportName: 'createShardedDatabase', problem: 'Rows are placed without a shard key or a skew check.', caseId: 'ecs-hot-shard-hypothetical', skill: 'Shard routing', phaseFocus: ['Shard key', 'Hash route', 'Distribution', 'Core implementation', 'Hot key report', 'Review and report'] },
  { id: 'stu-analytics-workload', title: 'Optimize a Slow Analytics Workload', shortDescription: 'Build a local model that separates an OLTP lookup from a wide analytical scan.', difficulty: 'Intermediate', hours: 16, folder: 'analytics-workload', exportName: 'createAnalyticsWorkload', problem: 'A monthly report scans the checkout table on the same path as a point lookup.', caseId: 'ecs-pool-exhaustion-hypothetical', skill: 'Workload separation', phaseFocus: ['Workload class', 'Lookup path', 'Scan path', 'Core implementation', 'Mixed-load reject', 'Review and report'] },
  { id: 'stu-zero-downtime-migration', title: 'Plan a Zero-Downtime Schema Migration', shortDescription: 'Build a local expand-and-contract model for a compatible column change.', difficulty: 'Advanced', hours: 18, folder: 'zero-downtime-migration', exportName: 'createZeroDowntimeMigration', problem: 'A rename breaks the old application before the new column is backfilled.', caseId: 'ecs-migration-lock-hypothetical', skill: 'Compatible migration', phaseFocus: ['Expand step', 'Backfill step', 'Switch readers', 'Core implementation', 'Early contract reject', 'Review and report'] },
  { id: 'stu-event-storage', title: 'Design a Distributed Event Storage System', shortDescription: 'Build a local append-only event model with an idempotent event id.', difficulty: 'Advanced', hours: 18, folder: 'event-storage', exportName: 'createEventStorage', problem: 'Retried event writes append duplicates because the event id is ignored.', caseId: 'ecs-migration-lock-hypothetical', skill: 'Idempotent event append', phaseFocus: ['Event contract', 'Append rule', 'Idempotency key', 'Core implementation', 'Duplicate reject', 'Review and report'] },
  { id: 'stu-db-observability', title: 'Build a Database Observability and Performance Investigation', shortDescription: 'Build a local investigation model that separates pool wait, plan choice, and replica lag.', difficulty: 'Expert', hours: 30, folder: 'db-observability', exportName: 'createDbObservability', problem: 'A slow request is blamed on the database CPU without checking pool wait or replica lag.', caseId: 'ecs-pool-exhaustion-hypothetical', skill: 'Database diagnosis', phaseFocus: ['Symptom list', 'Pool evidence', 'Plan evidence', 'Core implementation', 'Lag evidence', 'Review and report'] },
];

export const STUDIO_DATABASE_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
