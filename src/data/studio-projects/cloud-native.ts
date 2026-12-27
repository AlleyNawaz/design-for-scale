import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface CloudStudioSpec {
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

function buildProject(spec: CloudStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: 'Infrastructure engineering',
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into measurable requirements.`,
      'Keep Docker, cluster, and cloud behavior labeled as local educational models.',
      'Fail closed when a config, selector, or recovery check does not pass.',
      'State that the starter does not run Docker, Kubernetes, Terraform, or a cloud account.',
    ],
    prerequisites: ['LES-105', 'LES-106'],
    requiredSkills: [spec.skill, 'Fail-closed validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A deploy path that cannot show desired state, health, or rollback will look successful while traffic or data is already broken.',
    educationalShortcuts: [
      'The starter keeps records in process memory. It does not run Docker, a cluster, Terraform, or a cloud account.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic inputs.',
        'Reject invalid or unauthorized requests without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a configuration or decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no network access.',
        'Failure output names the rejected stage.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs production infrastructure.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid or unauthorized input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a configuration or decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates it, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach validation, desired state, and fail-closed behavior without pretending a cluster is running.',
      alternatives: [
        { name: 'Assume every config is valid', limitation: 'A bad selector or missing secret can look successful.' },
        { name: 'Run real infrastructure from the starter', limitation: 'The course would depend on credentials, billing, and unreproducible hosts.' },
      ],
      dataFlow: ['Validate the request.', 'Read only synthetic desired state.', 'Publish a deterministic result.', 'Attach a configuration or decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry service or resource ids.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic identifiers only.', 'Do not log secrets or real credentials.', 'Do not execute host infrastructure commands.'],
      scaling: ['This model is single-process.', 'A real platform adds schedulers, registries, and cloud APIs.'],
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
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not run Docker, Kubernetes, Terraform, or a cloud account.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a configuration or decision trace.',
      'The same input produces the same output.',
      'The README says the model is not live infrastructure.',
      'Tests use synthetic identifiers only.',
    ],
    extensions: [
      { id: 'ext-rollback', title: 'Add a rollback case', whenUseful: 'A failed check needs a previous good revision.', operationalCost: 'Rollback records must stay synthetic and versioned.', instructions: 'Add one failing example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does an invalid request fail closed?', 'What does this starter not run?', 'Which check blocks an unsafe release?'],
    relatedLessonIds: ['LES-105', 'LES-106', 'LES-108'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: CloudStudioSpec[] = [
  { id: 'stu-dockerize-web', title: 'Dockerize a web application', shortDescription: 'Build a local Dockerfile review model that checks layers, a non-root user, and missing secrets.', difficulty: 'Beginner', hours: 14, folder: 'dockerize-web', exportName: 'createDockerizeWeb', problem: 'A web app image runs as root, copies secrets, and rebuilds every layer after a one-line source change.', caseId: 'ecs-cloud-ecommerce', skill: 'Dockerfile review', phaseFocus: ['Image contract', 'Layer order', 'Runtime user', 'Core implementation', 'Secret check', 'Review and report'] },
  { id: 'stu-multi-container', title: 'Build a multi-container application', shortDescription: 'Build a local Compose relationship model for frontend, API, PostgreSQL, and Redis.', difficulty: 'Beginner', hours: 16, folder: 'multi-container', exportName: 'createMultiContainer', problem: 'Services cannot find each other because names, networks, and startup health are undocumented.', caseId: 'ecs-cloud-ecommerce', skill: 'Compose networking', phaseFocus: ['Service list', 'Network names', 'Volume plan', 'Core implementation', 'Health dependency', 'Review and report'] },
  { id: 'stu-k8s-deployment', title: 'Design a Kubernetes deployment', shortDescription: 'Build a local Deployment model with replicas, probes, requests, and a rollout trace.', difficulty: 'Intermediate', hours: 18, folder: 'k8s-deployment', exportName: 'createK8sDeployment', problem: 'A release sends traffic before readiness and leaves no previous revision to restore.', caseId: 'ecs-k8s-microservices', skill: 'Workload design', phaseFocus: ['Replica contract', 'Probe rules', 'Resource requests', 'Core implementation', 'Rollout trace', 'Review and report'] },
  { id: 'stu-k8s-networking', title: 'Configure service networking', shortDescription: 'Build a local Service model that matches selectors, ports, and a network policy.', difficulty: 'Intermediate', hours: 18, folder: 'k8s-networking', exportName: 'createK8sNetworking', problem: 'Clients time out because the Service selector does not match pod labels.', caseId: 'ecs-k8s-microservices', skill: 'Service discovery', phaseFocus: ['Selector contract', 'Port mapping', 'Policy check', 'Core implementation', 'Endpoint trace', 'Review and report'] },
  { id: 'stu-terraform-module', title: 'Create a Terraform infrastructure module', shortDescription: 'Build a local Terraform plan model that graphs resources and refuses apply.', difficulty: 'Intermediate', hours: 18, folder: 'terraform-module', exportName: 'createTerraformModule', problem: 'Infrastructure is changed by hand, so nobody can show a plan or detect drift.', caseId: 'ecs-gitops-delivery', skill: 'Plan and state', phaseFocus: ['Resource contract', 'Dependency graph', 'Plan diff', 'Core implementation', 'Drift check', 'Review and report'] },
  { id: 'stu-ansible-config', title: 'Build an Ansible configuration workflow', shortDescription: 'Build a local idempotent configuration model that reports changed tasks.', difficulty: 'Intermediate', hours: 16, folder: 'ansible-config', exportName: 'createAnsibleConfig', problem: 'A playbook is re-run and changes hosts even when they already match the desired files.', caseId: 'ecs-idp-platform', skill: 'Idempotent config', phaseFocus: ['Inventory contract', 'Desired files', 'Change report', 'Core implementation', 'Second run', 'Review and report'] },
  { id: 'stu-gitops-pipeline', title: 'Design a GitOps deployment pipeline', shortDescription: 'Build a local GitOps model that compares Git and cluster state and records sync failure.', difficulty: 'Advanced', hours: 20, folder: 'gitops-pipeline', exportName: 'createGitopsPipeline', problem: 'Operators edit the cluster by hand, so Git no longer describes production.', caseId: 'ecs-gitops-delivery', skill: 'Reconciliation', phaseFocus: ['Desired state', 'Drift detect', 'Sync result', 'Core implementation', 'Rollback revision', 'Review and report'] },
  { id: 'stu-k8s-troubleshoot', title: 'Build a Kubernetes troubleshooting guide', shortDescription: 'Build a local troubleshooting model that maps symptoms to evidence before a resolution.', difficulty: 'Advanced', hours: 20, folder: 'k8s-troubleshoot', exportName: 'createK8sTroubleshoot', problem: 'On-call notes jump to a fix before logs, events, and selectors are inspected.', caseId: 'ecs-k8s-microservices', skill: 'Evidence-first debug', phaseFocus: ['Symptom contract', 'Evidence list', 'Cause map', 'Core implementation', 'Verification', 'Review and report'] },
  { id: 'stu-idp-platform', title: 'Design an internal developer platform', shortDescription: 'Build a local platform checklist for templates, self-service, health, docs, and security defaults.', difficulty: 'Advanced', hours: 22, folder: 'idp-platform', exportName: 'createIdpPlatform', problem: 'Developers cannot create a standard service without a ticket, and health is invisible after deploy.', caseId: 'ecs-idp-platform', skill: 'Golden paths', phaseFocus: ['Service catalog', 'Template defaults', 'Self-service request', 'Core implementation', 'Health and docs', 'Review and report'] },
  { id: 'stu-multiregion-cloud', title: 'Create a multi-region cloud architecture', shortDescription: 'Build a local recovery model that checks RPO, RTO, replication lag, and failover time.', difficulty: 'Expert', hours: 30, folder: 'multiregion-cloud', exportName: 'createMultiregionCloud', problem: 'A regional outage plan has no measured replica lag and no failover drill.', caseId: 'ecs-multiregion-api', skill: 'Recovery objectives', phaseFocus: ['Region contract', 'Replication lag', 'Failover time', 'Core implementation', 'Drill report', 'Review and report'] },
];

export const STUDIO_CLOUD_NATIVE_PROJECTS: StudioProject[] = SPECS.map(buildProject);
