import { diffIacState, estimateSampleCloudCost, parallelAzAvailability } from '@/domain/cloud-sim-engines';
import { evaluateLayerCache, runAnsiblePlaybook, schedulePod, type DockerLayer, type K8sNodeCap } from '@/domain/devops-sim-engines';
import { COMPOSE_STACK, SIMULATION_LABEL, TROUBLESHOOT_SCENARIOS } from './learning';

const SECRET_PATTERN = /(api[_-]?key|password|secret|token)\s*[:=]\s*\S+/i;

export function compareIsolation() {
  return {
    label: SIMULATION_LABEL,
    vmKernel: 'guest',
    containerKernel: 'shared-host',
    containersAreNotVms: true,
  };
}

export function parseDockerfile(text: string) {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
  const instructions = lines.map((line) => {
    const [instruction, ...rest] = line.split(/\s+/);
    return { instruction: (instruction ?? '').toUpperCase(), args: rest.join(' ') };
  });
  const findings: string[] = [];
  if (!instructions.some((item) => item.instruction === 'FROM')) findings.push('A Dockerfile needs a FROM instruction.');
  if (instructions.some((item) => item.instruction === 'FROM' && /:latest$/i.test(item.args))) {
    findings.push('The latest tag can move. Pin a version or digest.');
  }
  if (!instructions.some((item) => item.instruction === 'USER')) findings.push('No USER instruction. The process may run as root.');
  if (SECRET_PATTERN.test(text)) findings.push('A secret-like assignment is present. Do not bake credentials into an image.');
  if (instructions.filter((item) => item.instruction === 'FROM').length < 2) {
    findings.push('A single stage keeps build tools in the runtime image unless they were never installed.');
  }
  return {
    label: SIMULATION_LABEL,
    instructions,
    findings,
    layerCount: instructions.filter((item) => ['FROM', 'RUN', 'COPY', 'ADD'].includes(item.instruction)).length,
  };
}

export function inspectDockerRuntime(input: {
  hostPort: number;
  containerPort: number;
  volume: string;
  memoryMi: number;
  network: string;
}) {
  return {
    label: SIMULATION_LABEL,
    portMapping: `${input.hostPort}:${input.containerPort}`,
    volumeMount: input.volume || 'none',
    network: input.network || 'bridge',
    memoryLimitMi: Math.max(0, input.memoryMi),
    lifecycle: ['created', 'running', 'paused', 'exited'],
    executedOnHost: false,
  };
}

export function evaluateComposeStack(publishedFrontendPort: number) {
  return {
    label: 'Configuration validation only. Containers are not started.',
    services: COMPOSE_STACK.services,
    publishedFrontendPort,
    internalDns: COMPOSE_STACK.services.map((service) => service.name),
    persistentVolume: 'pgdata',
    started: false,
  };
}

export function reviewImage(dockerfile: string) {
  const parsed = parseDockerfile(dockerfile);
  return {
    ...parsed,
    scannedByRealScanner: false,
    note: 'This review is a teaching checklist. No vulnerability scanner was executed.',
  };
}

export function layerCache(layers: DockerLayer[]) {
  return { label: SIMULATION_LABEL, layers: evaluateLayerCache(layers) };
}

export interface WorkloadPod {
  name: string;
  ready: boolean;
  node: string | null;
  restarts: number;
}

export function simulateWorkload(input: {
  kind: 'Deployment' | 'StatefulSet';
  replicas: number;
  failed: number;
  readyProbe: boolean;
  liveProbe: boolean;
}) {
  const replicas = Math.max(0, Math.min(8, Math.floor(input.replicas)));
  const failed = Math.max(0, Math.min(replicas, Math.floor(input.failed)));
  const pods: WorkloadPod[] = [];
  for (let i = 0; i < replicas; i += 1) {
    const crashed = i < failed;
    const ready = !crashed && input.readyProbe;
    pods.push({
      name: input.kind === 'StatefulSet' ? `db-${i}` : `web-${i + 1}`,
      ready,
      node: crashed ? null : `node-${(i % 3) + 1}`,
      restarts: crashed && !input.liveProbe ? 1 : crashed ? 3 : 0,
    });
  }
  return {
    label: SIMULATION_LABEL,
    clusterRunning: false,
    kind: input.kind,
    desired: replicas,
    ready: pods.filter((pod) => pod.ready).length,
    pods,
    history: input.kind === 'Deployment' ? ['rev-1', 'rev-2'] : ['ordinal-start'],
    note:
      input.kind === 'StatefulSet'
        ? 'StatefulSet pods keep stable names. A replacement uses the same ordinal.'
        : 'Deployment pods are interchangeable. A replacement gets a new name.',
  };
}

export function traceServiceTraffic(input: {
  selector: string;
  podLabel: string;
  servicePort: number;
  targetPort: number;
  policyAllows: boolean;
}) {
  const hops = ['External client', 'Load balancer', 'Ingress or Gateway', 'Service', 'Pod'];
  if (input.selector !== input.podLabel) {
    return { label: SIMULATION_LABEL, hops, reached: 'Service', ok: false, reason: 'Service selector does not match pod labels, so Endpoints stay empty.' };
  }
  if (input.servicePort <= 0 || input.targetPort <= 0) {
    return { label: SIMULATION_LABEL, hops, reached: 'Service', ok: false, reason: 'Service or target port is invalid.' };
  }
  if (!input.policyAllows) {
    return { label: SIMULATION_LABEL, hops, reached: 'Pod network', ok: false, reason: 'A NetworkPolicy denies the path to the pod.' };
  }
  return { label: SIMULATION_LABEL, hops, reached: 'Pod', ok: true, reason: 'Traffic can reach a ready pod through the Service.' };
}

export function bindStorage(input: { claim: string; volume: string; capacityGi: number; requestedGi: number; accessMode: string }) {
  const bound = input.capacityGi >= input.requestedGi && input.claim.length > 0 && input.volume.length > 0;
  return {
    label: SIMULATION_LABEL,
    bound,
    accessMode: input.accessMode,
    ephemeralLostOnReschedule: false,
    note: bound
      ? 'The claim is bound. Rescheduling the pod can remount this volume. Container filesystem writes outside the volume are still lost.'
      : 'The claim cannot bind. Check capacity, names, and the storage class.',
  };
}

export function reviewConfig(input: { secretInImage: boolean; rbacWildcard: boolean; secretMountedAsEnv: boolean }) {
  const findings: string[] = [];
  if (input.secretInImage) findings.push('A secret in an image or Git history is already leaked.');
  if (input.rbacWildcard) findings.push('Wildcard RBAC is broader than least privilege.');
  if (input.secretMountedAsEnv) findings.push('Environment secrets can leak through process listings and crash dumps. A mounted file plus rotation is often safer.');
  findings.push('A Kubernetes Secret is base64 by default, not automatically encrypted application data. Enable encryption at rest and tight RBAC.');
  return { label: SIMULATION_LABEL, findings, safe: findings.length === 1 };
}

export function renderHelmValues(release: string, replicas: number, image: string) {
  const safeRelease = release.replace(/[^a-z0-9-]/gi, '') || 'app';
  return {
    label: SIMULATION_LABEL,
    release: safeRelease,
    rendered: `kind: Deployment\nmetadata:\n  name: ${safeRelease}-web\nspec:\n  replicas: ${Math.max(1, replicas)}\n  template:\n    spec:\n      containers:\n        - name: web\n          image: ${image}`,
  };
}

export function simulateScheduling(nodes: K8sNodeCap[], reqCpuM: number, reqMemMi: number, tolerations: string[]) {
  return { label: SIMULATION_LABEL, result: schedulePod(nodes, reqCpuM, reqMemMi, tolerations), clusterRunning: false };
}

export function scaleHpa(current: number, cpuPct: number, targetCpuPct: number, min: number, max: number) {
  if (targetCpuPct <= 0) return { label: SIMULATION_LABEL, desired: current };
  const desired = Math.ceil(current * (cpuPct / targetCpuPct));
  return { label: SIMULATION_LABEL, desired: Math.max(min, Math.min(max, desired)) };
}

export function investigateScenario(id: string, answer: string) {
  const scenario = TROUBLESHOOT_SCENARIOS.find((item) => item.id === id);
  if (!scenario) return { ok: false, revealed: false, message: 'Unknown scenario.' };
  const normalized = answer.trim().toLowerCase();
  const ok = normalized.length > 0 && scenario.expected.split(' ').some((word) => word.length > 3 && normalized.includes(word));
  return {
    ok,
    revealed: ok,
    scenario,
    message: ok ? 'Evidence matches. Review the resolution and verification.' : 'Keep investigating. The resolution stays hidden until the evidence answer is close enough.',
  };
}

export function planTerraform(desired: Record<string, string>, actual: Record<string, string>) {
  const changes = diffIacState(desired, actual);
  return {
    label: 'Educational plan. terraform apply is not run.',
    applied: false,
    changes,
    destructive: changes.some((change) => change.op === 'destroy'),
    graph: Object.keys(desired).sort(),
  };
}

export function detectTerraformDrift(desired: Record<string, string>, actual: Record<string, string>) {
  const changes = diffIacState(desired, actual);
  return { drifted: changes.length > 0, changes, label: SIMULATION_LABEL };
}

export function runConfigManagement(actual: Record<string, string>, desired: Record<string, string>) {
  const first = runAnsiblePlaybook(actual, desired);
  const second = runAnsiblePlaybook(first.nextState, desired);
  return { label: SIMULATION_LABEL, firstChanged: first.changedCount, secondChanged: second.changedCount, idempotent: second.changedCount === 0 };
}

export function reconcileGitOps(input: { git: string; cluster: string; syncFailed: boolean }) {
  if (input.syncFailed) {
    return { label: SIMULATION_LABEL, status: 'SyncFailed', drifted: input.git !== input.cluster, liveController: false };
  }
  if (input.git === input.cluster) {
    return { label: SIMULATION_LABEL, status: 'Synced', drifted: false, liveController: false };
  }
  return { label: SIMULATION_LABEL, status: 'OutOfSync', drifted: true, nextCluster: input.git, liveController: false };
}

export function inspectPipeline(failedStage: string | null) {
  const stages = ['lint', 'test', 'image-build', 'scan-placeholder', 'deploy-staging', 'approve', 'deploy-prod'];
  const failedIndex = failedStage ? stages.indexOf(failedStage) : -1;
  return {
    label: 'Educational pipeline. No CI system or cluster deploy was executed.',
    stages: stages.map((stage, index) => ({
      stage,
      state: failedIndex === -1 ? 'passed' : index < failedIndex ? 'passed' : index === failedIndex ? 'failed' : 'blocked',
    })),
  };
}

export function scorePlatformDesign(input: { templates: boolean; selfService: boolean; health: boolean; docs: boolean; security: boolean }) {
  const checks = [input.templates, input.selfService, input.health, input.docs, input.security];
  return {
    label: SIMULATION_LABEL,
    score: checks.filter(Boolean).length,
    max: checks.length,
    note: 'This is a design checklist. It does not create a second developer portal.',
  };
}

export function simulateMesh(input: { mtls: boolean; retries: number; timeoutMs: number; shiftPercent: number }) {
  return {
    label: SIMULATION_LABEL,
    identity: input.mtls ? 'mTLS between workloads' : 'plaintext between workloads',
    retries: Math.max(0, Math.min(5, input.retries)),
    timeoutMs: Math.max(0, input.timeoutMs),
    shiftPercent: Math.max(0, Math.min(100, input.shiftPercent)),
    liveMesh: false,
  };
}

export function reviewCloudSecurity(input: { publicBucket: boolean; wildcardIam: boolean; noNetworkPolicy: boolean }) {
  const findings: string[] = [];
  if (input.publicBucket) findings.push('A public object store can expose data.');
  if (input.wildcardIam) findings.push('Wildcard IAM violates least privilege.');
  if (input.noNetworkPolicy) findings.push('A flat cluster network lets a compromised pod reach neighbors.');
  return { label: SIMULATION_LABEL, findings, certified: false };
}

export function estimateFinOps(input: {
  instances: number;
  hourly: number;
  storageGb: number;
  storageRate: number;
  egressGb: number;
  egressRate: number;
  users: number;
}) {
  const estimate = estimateSampleCloudCost({
    instances: input.instances,
    instanceHourlySampleUsd: input.hourly,
    storageGb: input.storageGb,
    storagePerGbSampleUsd: input.storageRate,
    egressGb: input.egressGb,
    egressPerGbSampleUsd: input.egressRate,
    lambdaMillions: 0,
    lambdaPerMillionSampleUsd: 0,
    monthlyUsers: input.users,
  });
  return { ...estimate, label: 'Hypothetical prices supplied by the learner. Not a vendor quote.' };
}

export function evaluateDisasterRecovery(input: { rpoMinutes: number; rtoMinutes: number; replicaLagMinutes: number; failoverMinutes: number; zones: number }) {
  return {
    label: SIMULATION_LABEL,
    rpoMet: input.replicaLagMinutes <= input.rpoMinutes,
    rtoMet: input.failoverMinutes <= input.rtoMinutes,
    multiAzAvailability: parallelAzAvailability(0.999, input.zones),
    note: 'RPO is acceptable data loss. RTO is acceptable downtime. Multi-AZ is not automatically multi-region recovery.',
  };
}
