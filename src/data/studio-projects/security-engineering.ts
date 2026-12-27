import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface SecurityStudioSpec {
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

function buildProject(spec: SecurityStudioSpec): StudioProject {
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
      `Turn the ${spec.title.toLowerCase()} brief into measurable security requirements.`,
      'Keep scans, clusters, and identity providers labeled as local educational models.',
      'Fail closed when authentication, authorization, or validation does not pass.',
      'State that the starter does not attack hosts, scan the internet, or run a live SOC.',
    ],
    prerequisites: ['LES-114', 'LES-116'],
    requiredSkills: [spec.skill, 'Fail-closed validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A security control that cannot reject an unauthorized or malformed request will look successful while data is already exposed.',
    educationalShortcuts: [
      'The starter keeps records in process memory. It does not scan hosts, exploit systems, or run a live identity provider.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic inputs.',
        'Reject invalid or unauthorized requests without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep an authorization or decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no network access.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs production security tooling.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid authorized input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid or unauthorized input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates identity and policy, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach fail-closed checks without pretending a scanner or identity provider is running.',
      alternatives: [
        { name: 'Trust every request', limitation: 'An unauthorized caller can read or change another object.' },
        { name: 'Run live attacks from the starter', limitation: 'The course would become an offensive tool and depend on unreproducible hosts.' },
      ],
      dataFlow: ['Validate the request.', 'Check identity and authorization.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic user, tenant, or resource ids.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic identifiers only.', 'Do not log secrets or real credentials.', 'Do not execute host attack commands.'],
      scaling: ['This model is single-process.', 'A real system adds identity providers, stores, and audit pipelines.'],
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
          `Record one unauthorized or invalid case that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping authorization or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not scan hosts or run a live security tool.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'security', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Unauthorized input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Unauthorized input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a live scanner or SOC.',
      'Tests use synthetic identifiers only.',
    ],
    extensions: [
      { id: 'ext-negative', title: 'Add a second-tenant case', whenUseful: 'Isolation needs a negative test.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one unauthorized example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does an unauthorized request fail closed?', 'What does this starter not run?', 'Which check blocks a cross-tenant read?'],
    relatedLessonIds: ['LES-114', 'LES-116', 'LES-118'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: SecurityStudioSpec[] = [
  { id: 'stu-secure-rest-api', title: 'Secure REST API', shortDescription: 'Build a local REST model that authenticates callers, authorizes objects, and filters responses.', difficulty: 'Beginner', hours: 16, folder: 'secure-rest-api', exportName: 'createSecureRestApi', problem: 'A public API returns extra fields and trusts object ids from the caller.', caseId: 'ecs-secure-api-hypothetical', skill: 'API authorization', category: 'Backend engineering', phaseFocus: ['Request contract', 'Auth check', 'Object check', 'Core implementation', 'Response filter', 'Review and report'] },
  { id: 'stu-authz-boundary', title: 'Authentication and authorization service', shortDescription: 'Build a local identity model that issues a session, verifies it, and denies frontend-only authorization.', difficulty: 'Intermediate', hours: 18, folder: 'authz-boundary', exportName: 'createAuthzBoundary', problem: 'Admin routes and object reads share one loosely checked token.', caseId: 'ecs-authz-boundary-hypothetical', skill: 'Server authorization', category: 'Backend engineering', phaseFocus: ['Identity contract', 'Token check', 'Policy decision', 'Core implementation', 'Revocation', 'Review and report'] },
  { id: 'stu-multitenant-saas-sec', title: 'Secure multi-tenant SaaS architecture', shortDescription: 'Build a local tenant model that denies cross-tenant reads and keeps cache keys tenant-scoped.', difficulty: 'Advanced', hours: 20, folder: 'multitenant-saas-sec', exportName: 'createMultitenantSaasSec', problem: 'A shared schema returns another tenant row when a filter is omitted.', caseId: 'ecs-multi-tenant-saas', skill: 'Tenant isolation', category: 'Backend engineering', phaseFocus: ['Tenant contract', 'Row filter', 'Cache key', 'Core implementation', 'Negative test', 'Review and report'] },
  { id: 'stu-ecommerce-threat-model', title: 'Threat modeling for an e-commerce platform', shortDescription: 'Build a local threat-model record for checkout, admin, and upload paths.', difficulty: 'Intermediate', hours: 16, folder: 'ecommerce-threat-model', exportName: 'createEcommerceThreatModel', problem: 'Checkout, admin, and file upload paths share one flat trust zone.', caseId: 'ecs-ecommerce-threat-hypothetical', skill: 'Threat modeling', category: 'System design implementation', phaseFocus: ['Asset list', 'Trust boundary', 'Threat list', 'Core implementation', 'Mitigation', 'Review and report'] },
  { id: 'stu-secure-upload', title: 'Secure file upload system', shortDescription: 'Build a local upload checker for type, size, generated names, and storage location.', difficulty: 'Beginner', hours: 14, folder: 'secure-upload', exportName: 'createSecureUpload', problem: 'Uploads keep the original name and trust the declared content type.', caseId: 'ecs-secure-api-hypothetical', skill: 'Upload validation', category: 'Backend engineering', phaseFocus: ['Type check', 'Size limit', 'Stored name', 'Core implementation', 'Reject path', 'Review and report'] },
  { id: 'stu-cloud-config-review', title: 'Cloud security configuration review', shortDescription: 'Build a local cloud checklist for public storage, wildcard identity, and open networks.', difficulty: 'Intermediate', hours: 16, folder: 'cloud-config-review', exportName: 'createCloudConfigReview', problem: 'A public bucket and wildcard role were created for a demo and never closed.', caseId: 'ecs-cloud-config-hypothetical', skill: 'Cloud review', category: 'Infrastructure engineering', phaseFocus: ['Storage check', 'Identity check', 'Network check', 'Core implementation', 'Finding report', 'Review and report'] },
  { id: 'stu-k8s-security', title: 'Kubernetes security architecture', shortDescription: 'Build a local Kubernetes security model for RBAC, pod settings, and network policy.', difficulty: 'Advanced', hours: 20, folder: 'k8s-security', exportName: 'createK8sSecurity', problem: 'A workload uses wildcard RBAC and a flat cluster network.', caseId: 'ecs-cloud-config-hypothetical', skill: 'Cluster boundaries', category: 'Infrastructure engineering', phaseFocus: ['RBAC check', 'Pod settings', 'Network policy', 'Core implementation', 'Finding report', 'Review and report'] },
  { id: 'stu-secure-cicd', title: 'Secure CI/CD pipeline', shortDescription: 'Build a local pipeline model that keeps secrets out of logs and blocks unsigned promotion.', difficulty: 'Advanced', hours: 18, folder: 'secure-cicd', exportName: 'createSecureCicd', problem: 'A pipeline prints credentials and promotes an unsigned artifact.', caseId: 'ecs-log4shell-2021', skill: 'Pipeline integrity', category: 'Infrastructure engineering', phaseFocus: ['Secret check', 'Build isolation', 'Artifact check', 'Core implementation', 'Promotion gate', 'Review and report'] },
  { id: 'stu-supply-chain-review', title: 'Software supply chain security review', shortDescription: 'Build a local dependency review for lockfiles, inventory, and reachable findings.', difficulty: 'Intermediate', hours: 16, folder: 'supply-chain-review', exportName: 'createSupplyChainReview', problem: 'A nested logging library is unknown and a lockfile is missing.', caseId: 'ecs-log4shell-2021', skill: 'Dependency inventory', category: 'Infrastructure engineering', phaseFocus: ['Lockfile check', 'Inventory', 'Reachability', 'Core implementation', 'Triage note', 'Review and report'] },
  { id: 'stu-sec-monitoring', title: 'Security monitoring dashboard', shortDescription: 'Build a local dashboard model over synthetic security events and a simple detection rule.', difficulty: 'Intermediate', hours: 16, folder: 'sec-monitoring', exportName: 'createSecMonitoring', problem: 'Failed logins and exports are reviewed as isolated lines with no threshold.', caseId: 'ecs-ir-investigation-hypothetical', skill: 'Detection rules', category: 'Infrastructure engineering', phaseFocus: ['Event contract', 'Threshold rule', 'Priority', 'Core implementation', 'Coverage gap', 'Review and report'] },
  { id: 'stu-ir-investigation', title: 'Incident response investigation', shortDescription: 'Build a local investigation model that orders response phases and keeps a custody note.', difficulty: 'Advanced', hours: 18, folder: 'ir-investigation', exportName: 'createIrInvestigation', problem: 'Responders jump to recovery before containment and evidence notes exist.', caseId: 'ecs-ir-investigation-hypothetical', skill: 'Incident lifecycle', category: 'Infrastructure engineering', phaseFocus: ['Phase order', 'Containment', 'Evidence note', 'Core implementation', 'Summary', 'Review and report'] },
  { id: 'stu-secure-rag', title: 'Secure RAG application', shortDescription: 'Build a local retrieval model that filters tenant documents and allowlists tools.', difficulty: 'Advanced', hours: 20, folder: 'secure-rag', exportName: 'createSecureRag', problem: 'Retrieved documents and model output are treated as trusted instructions.', caseId: 'ecs-secure-rag-hypothetical', skill: 'AI application controls', category: 'Backend engineering', phaseFocus: ['Tenant filter', 'Tool allowlist', 'Output check', 'Core implementation', 'Budget cap', 'Review and report'] },
  { id: 'stu-api-security-assess', title: 'API security assessment', shortDescription: 'Build a local API assessment checklist for auth, object access, rate limits, and inventory.', difficulty: 'Intermediate', hours: 16, folder: 'api-security-assess', exportName: 'createApiSecurityAssess', problem: 'An assessment checks only the happy path and misses object-level authorization.', caseId: 'ecs-secure-api-hypothetical', skill: 'API assessment', category: 'Backend engineering', phaseFocus: ['Inventory', 'Auth check', 'Object check', 'Core implementation', 'Finding report', 'Review and report'] },
  { id: 'stu-distributed-sec-review', title: 'Security architecture review for a distributed system', shortDescription: 'Build a local review that lists assets, trust boundaries, missing controls, and remaining risk.', difficulty: 'Expert', hours: 28, folder: 'distributed-sec-review', exportName: 'createDistributedSecReview', problem: 'A service diagram has no identity boundary, encryption note, or audit trail.', caseId: 'ecs-authz-boundary-hypothetical', skill: 'Architecture review', category: 'System design implementation', phaseFocus: ['Asset list', 'Trust boundary', 'Missing control', 'Core implementation', 'Residual risk', 'Review and report'] },
  { id: 'stu-ssdlc-project', title: 'Secure software development lifecycle project', shortDescription: 'Build a local SSDLC record covering requirements, review, tests, and release gates.', difficulty: 'Beginner', hours: 18, folder: 'ssdlc-project', exportName: 'createSsdlcProject', problem: 'Security is checked only after a release, with no requirements or negative tests.', caseId: 'ecs-ecommerce-threat-hypothetical', skill: 'Secure lifecycle', category: 'System design implementation', phaseFocus: ['Security requirements', 'Design review', 'Negative tests', 'Core implementation', 'Release gate', 'Review and report'] },
];

export const STUDIO_SECURITY_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
