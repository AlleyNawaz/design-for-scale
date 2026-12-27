import { PRESET_BLUEPRINTS } from '../presets';
import type { Blueprint } from '../schema';

export interface ReferenceArchitecture {
  id: string;
  title: string;
  source: 'studio' | 'case';
  presetId: string;
  verifiedFacts: string[];
  educationalAssumptions: string[];
  note: string;
}

export const STUDIO_REFERENCE_ARCHITECTURES: ReferenceArchitecture[] = [
  {
    id: 'stu-url-shortener',
    title: 'URL shortener starter architecture',
    source: 'studio',
    presetId: 'url-shortener',
    verifiedFacts: ['This is a Design for Scale studio project, not a company production system.'],
    educationalAssumptions: [
      'Read-heavy redirects can use a CDN and cache in front of a primary store.',
      'Click analytics can leave the redirect path through a queue.',
    ],
    note: 'Open this starter, change it, simulate it, and record the decisions in the project portfolio.',
  },
  {
    id: 'stu-api-gateway',
    title: 'API gateway starter architecture',
    source: 'studio',
    presetId: 'saas-api',
    verifiedFacts: ['The studio project asks for an authenticated API front door.'],
    educationalAssumptions: ['A gateway, service, cache, database, and replica are a teaching topology for that project.'],
    note: 'The canvas is a design aid. It does not run the studio starter code.',
  },
  {
    id: 'stu-job-processor',
    title: 'Job processor starter architecture',
    source: 'studio',
    presetId: 'video-pipeline',
    verifiedFacts: ['The studio project is a local job-processing exercise.'],
    educationalAssumptions: ['An API, object store, queue, and worker show the asynchronous handoff.'],
    note: 'Queue lag and consumer crash scenarios stay inside the simulator.',
  },
  {
    id: 'stu-replicated-kv',
    title: 'Replicated key-value starter architecture',
    source: 'studio',
    presetId: 'saas-api',
    verifiedFacts: ['The studio project explores replication and reads.'],
    educationalAssumptions: ['Primary plus replica is a simplified teaching stand-in for the project store.'],
    note: 'Do not treat the canvas as a running replicated database.',
  },
  {
    id: 'stu-payment-ledger',
    title: 'Payment ledger starter architecture',
    source: 'studio',
    presetId: 'ecommerce-checkout',
    verifiedFacts: ['The studio project requires idempotent ledger writes.'],
    educationalAssumptions: ['Checkout, database, and outbox queue illustrate the write path.'],
    note: 'Payment correctness still has to be implemented in the local starter, not inferred from the diagram.',
  },
];

export const CASE_REFERENCE_ARCHITECTURES: ReferenceArchitecture[] = [
  {
    id: 'ecs-dynamo-2007',
    title: 'Dynamo 2007 teaching topology',
    source: 'case',
    presetId: 'saas-api',
    verifiedFacts: [
      'The 2007 Dynamo paper describes a highly available key-value store used inside Amazon.',
      'The paper discusses consistent hashing, vector clocks, and sloppy quorum ideas.',
    ],
    educationalAssumptions: [
      'The Playground preset is a simplified modern web topology, not a reconstruction of Amazon production systems.',
      'Quorum controls in the distributed lab are teaching math, not a Dynamo replica.',
    ],
    note: 'Separate the published paper claims from this educational canvas.',
  },
  {
    id: 'ecs-kafka-partition-log',
    title: 'Partitioned log teaching topology',
    source: 'case',
    presetId: 'video-pipeline',
    verifiedFacts: [
      'Apache Kafka documentation describes a partitioned append-only log and consumer groups.',
    ],
    educationalAssumptions: [
      'The video-pipeline preset shows a queue and worker handoff. It is not a Kafka cluster diagram.',
    ],
    note: 'Use the queue lab to study partitions, lag, and consumer limits.',
  },
  {
    id: 'ecs-postgres-standby',
    title: 'Primary and standby teaching topology',
    source: 'case',
    presetId: 'saas-api',
    verifiedFacts: [
      'PostgreSQL documentation describes warm standby and streaming replication.',
    ],
    educationalAssumptions: [
      'The saas-api preset includes a primary and read replica for lag experiments.',
    ],
    note: 'Replica lag in the lab is an assumption, not a measurement of a live Postgres standby.',
  },
  {
    id: 'ecs-url-shortener',
    title: 'Hypothetical URL shortener',
    source: 'case',
    presetId: 'url-shortener',
    verifiedFacts: ['This case is labeled hypothetical in the case library.'],
    educationalAssumptions: ['The url-shortener preset is a teaching architecture for that hypothetical case.'],
    note: 'There is no confidential company architecture behind this design.',
  },
];

export function referenceFor(id: string): ReferenceArchitecture | undefined {
  return [...STUDIO_REFERENCE_ARCHITECTURES, ...CASE_REFERENCE_ARCHITECTURES].find((item) => item.id === id);
}

export function blueprintForReference(ref: ReferenceArchitecture): Blueprint | undefined {
  const preset = PRESET_BLUEPRINTS.find((item) => item.id === ref.presetId);
  if (!preset) return undefined;
  return {
    ...structuredClone(preset),
    id: `ref-${ref.id}`,
    name: ref.title,
    summary: ref.note,
    studioProjectId: ref.source === 'studio' ? ref.id : undefined,
    caseStudyId: ref.source === 'case' ? ref.id : undefined,
    draft: true,
    tags: [ref.source, 'reference'],
  };
}
