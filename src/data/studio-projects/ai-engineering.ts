import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface AiStudioSpec {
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

function buildProject(spec: AiStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: 'System design implementation',
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into measurable requirements.`,
      'Keep retrieval, tools, and generation labeled as local educational models.',
      'Fail closed when a schema, tenant, or citation check does not pass.',
      'State that the starter does not call a live model or vector database.',
    ],
    prerequisites: ['LES-129', 'LES-130'],
    requiredSkills: [spec.skill, 'Fail-closed validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'An AI feature that cannot show evidence, bound tools, or explain cost will look fluent while leaking data or inventing facts.',
    educationalShortcuts: [
      'The starter keeps records in process memory. It does not call a hosted model, embedding API, or GPU.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic inputs.',
        'Reject invalid or unauthorized requests without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep citations or decision traces for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no network access.',
        'Failure output names the rejected stage.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs a production AI platform.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid or unauthorized input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a citation or decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates it, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach validation, grounding, and fail-closed behavior without pretending a model host is running.',
      alternatives: [
        { name: 'Return the first fluent string', limitation: 'The result can omit evidence and hide a rejected request.' },
        { name: 'Call a hosted model from the starter', limitation: 'The course would depend on credentials and unreproducible outputs.' },
      ],
      dataFlow: ['Validate the request.', 'Read only authorized synthetic records.', 'Publish a deterministic result.', 'Attach a citation or decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry tenant or document ids.', 'Published rows keep the evidence used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic identifiers only.', 'Do not log secrets or real personal data.', 'Do not execute arbitrary user code.'],
      scaling: ['This model is single-process.', 'A real platform adds queues, indexes, and model workers.'],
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
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not call a live model.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a citation or decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a live AI platform.',
      'Tests use synthetic identifiers only.',
    ],
    extensions: [
      { id: 'ext-eval', title: 'Add a golden evaluation case', whenUseful: 'A prompt or retrieval change needs a regression check.', operationalCost: 'Golden cases must stay synthetic and versioned.', instructions: 'Add one failing example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does an invalid request fail closed?', 'What does this starter not run?', 'Which check blocks an unsupported claim?'],
    relatedLessonIds: ['LES-129', 'LES-130'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: AiStudioSpec[] = [
  { id: 'stu-doc-ingestion', title: 'Build a document ingestion pipeline', shortDescription: 'Build a local document ingestion pipeline that parses synthetic files, chunks text, and keeps source metadata.', difficulty: 'Beginner', hours: 16, folder: 'doc-ingestion', exportName: 'createDocIngestion', problem: 'Policy files arrive as mixed text. Missing metadata and silent parse failures currently drop documents from search.', caseId: 'ecs-enterprise-rag', skill: 'Document ingestion', phaseFocus: ['Ingest contract', 'Parsing', 'Chunk metadata', 'Core implementation', 'Quarantine', 'Review and report'] },
  { id: 'stu-rag-app', title: 'Build a RAG application', shortDescription: 'Build a local RAG slice that retrieves synthetic chunks, assembles context, and refuses when evidence is missing.', difficulty: 'Intermediate', hours: 20, folder: 'rag-app', exportName: 'createRagApp', problem: 'A help assistant answers from memory when retrieval returns nothing, and the user cannot see a citation.', caseId: 'ecs-enterprise-rag', skill: 'RAG assembly', phaseFocus: ['Retrieval contract', 'Context assembly', 'Citation gate', 'Core implementation', 'Refusal path', 'Review and report'] },
  { id: 'stu-semantic-search', title: 'Build a semantic search system', shortDescription: 'Build a local semantic search model that ranks synthetic documents and applies a tenant filter before results.', difficulty: 'Intermediate', hours: 18, folder: 'semantic-search', exportName: 'createSemanticSearch', problem: 'Search returns a nearby document from another tenant because filtering happens after ranking.', caseId: 'ecs-enterprise-rag', skill: 'Semantic ranking', phaseFocus: ['Document vectors', 'Tenant filter', 'Threshold', 'Core implementation', 'Result trace', 'Review and report'] },
  { id: 'stu-vector-search-sim', title: 'Build a vector search simulator', shortDescription: 'Build a local exact versus approximate vector search simulator with recall and a deterministic dataset.', difficulty: 'Intermediate', hours: 18, folder: 'vector-search-sim', exportName: 'createVectorSearchSim', problem: 'Approximate search is treated as exact, so a missed neighbor is reported as a perfect hit.', caseId: 'ecs-enterprise-rag', skill: 'Approximate search', phaseFocus: ['Exact scan', 'Bucket probe', 'Recall report', 'Core implementation', 'Filter path', 'Review and report'] },
  { id: 'stu-safe-tool-agent', title: 'Build a safe tool-calling agent', shortDescription: 'Build a local tool-calling agent with allowlisted schemas, max steps, retries, and an approval gate.', difficulty: 'Advanced', hours: 22, folder: 'safe-tool-agent', exportName: 'createSafeToolAgent', problem: 'The agent retries forever and can call a blocked email tool after a retrieved page asks for it.', caseId: 'ecs-support-assistant', skill: 'Tool allowlists', phaseFocus: ['Tool schemas', 'Allowlist', 'Stop conditions', 'Core implementation', 'Approval gate', 'Review and report'] },
  { id: 'stu-model-routing', title: 'Build an AI model routing service', shortDescription: 'Build a local model router that classifies synthetic tasks, applies a fallback, and records the chosen route.', difficulty: 'Intermediate', hours: 18, folder: 'model-routing', exportName: 'createModelRouting', problem: 'Every request uses the largest model, and a worker failure has no fallback path.', caseId: 'ecs-multitenant-inference', skill: 'Model routing', phaseFocus: ['Task classes', 'Route table', 'Fallback', 'Core implementation', 'Decision trace', 'Review and report'] },
  { id: 'stu-inference-cost', title: 'Build an inference cost estimator', shortDescription: 'Build a local cost estimator that uses learner-supplied token prices, cache hits, and retries.', difficulty: 'Beginner', hours: 14, folder: 'inference-cost', exportName: 'createInferenceCost', problem: 'Finance cannot explain monthly spend because cache hits and retries are ignored and prices are hardcoded.', caseId: 'ecs-multitenant-inference', skill: 'Cost accounting', phaseFocus: ['Price inputs', 'Billable requests', 'Cache and retries', 'Core implementation', 'Monthly rollup', 'Review and report'] },
  { id: 'stu-llm-eval', title: 'Build an LLM evaluation framework', shortDescription: 'Build a local evaluation framework that scores synthetic outputs against a golden dataset and lists failures.', difficulty: 'Intermediate', hours: 18, folder: 'llm-eval', exportName: 'createLlmEval', problem: 'A prompt change ships because nobody compared the new outputs with the previous golden cases.', caseId: 'ecs-enterprise-rag', skill: 'Golden evaluation', phaseFocus: ['Golden cases', 'Scoring rule', 'Failure list', 'Core implementation', 'Regression note', 'Review and report'] },
  { id: 'stu-ai-observability', title: 'Build an AI observability dashboard', shortDescription: 'Build a local AI telemetry rollup for requests, tokens, retrieval success, tool failures, and estimated cost.', difficulty: 'Advanced', hours: 22, folder: 'ai-observability', exportName: 'createAiObservability', problem: 'Operators see HTTP uptime and miss a retrieval drop after a prompt change.', caseId: 'ecs-multitenant-inference', skill: 'AI telemetry', phaseFocus: ['Event schema', 'Redaction', 'Rollup metrics', 'Core implementation', 'Incident signals', 'Review and report'] },
  { id: 'stu-multitenant-inference', title: 'Design a multi-tenant inference platform', shortDescription: 'Build a local multi-tenant inference slice with per-tenant queues, cache keys, and a spend cap.', difficulty: 'Expert', hours: 30, folder: 'multitenant-inference', exportName: 'createMultitenantInference', problem: 'One tenant fills the shared queue and another tenant reads a cached answer keyed only by prompt text.', caseId: 'ecs-multitenant-inference', skill: 'Tenant isolation', phaseFocus: ['Tenant contract', 'Queue limits', 'Cache keys', 'Core implementation', 'Budget cap', 'Review and report'] },
];

export const STUDIO_AI_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
