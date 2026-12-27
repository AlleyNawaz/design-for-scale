import { describe, expect, it } from 'vitest';
import {
  bindStorage,
  detectTerraformDrift,
  estimateFinOps,
  evaluateComposeStack,
  evaluateDisasterRecovery,
  inspectDockerRuntime,
  inspectPipeline,
  investigateScenario,
  loadCloudNativeProgress,
  masteryFromCloudNative,
  parseDockerfile,
  planTerraform,
  reconcileGitOps,
  renderHelmValues,
  reviewConfig,
  reviewImage,
  runConfigManagement,
  saveCloudNativeProgress,
  scaleHpa,
  scorePlatformDesign,
  simulateMesh,
  simulateScheduling,
  simulateWorkload,
  traceServiceTraffic,
} from '../cloud-native';

describe('Step 42 cloud-native engines', () => {
  it('parses Dockerfiles without executing Docker and flags unsafe images', () => {
    const parsed = parseDockerfile('FROM node:latest\nENV API_KEY=placeholder\nCMD ["node", "server.js"]');
    expect(parsed.instructions[0].instruction).toBe('FROM');
    expect(parsed.findings.some((item) => /latest/i.test(item))).toBe(true);
    expect(parsed.findings.some((item) => /secret/i.test(item))).toBe(true);
    const runtime = inspectDockerRuntime({ hostPort: 8080, containerPort: 3000, volume: 'data:/data', memoryMi: 256, network: 'bridge' });
    expect(runtime.executedOnHost).toBe(false);
    expect(runtime.portMapping).toBe('8080:3000');
    expect(reviewImage('FROM node:22').scannedByRealScanner).toBe(false);
  });

  it('validates Compose relationships without starting containers', () => {
    const stack = evaluateComposeStack(8080);
    expect(stack.started).toBe(false);
    expect(stack.internalDns).toEqual(['frontend', 'api', 'postgres', 'redis']);
    expect(stack.persistentVolume).toBe('pgdata');
  });

  it('simulates workloads, services, storage, and scheduling', () => {
    const deploy = simulateWorkload({ kind: 'Deployment', replicas: 3, failed: 1, readyProbe: true, liveProbe: true });
    expect(deploy.clusterRunning).toBe(false);
    expect(deploy.ready).toBe(2);
    const stateful = simulateWorkload({ kind: 'StatefulSet', replicas: 2, failed: 0, readyProbe: true, liveProbe: true });
    expect(stateful.pods[0].name).toBe('db-0');
    expect(traceServiceTraffic({ selector: 'web', podLabel: 'api', servicePort: 80, targetPort: 8080, policyAllows: true }).ok).toBe(false);
    expect(traceServiceTraffic({ selector: 'web', podLabel: 'web', servicePort: 80, targetPort: 8080, policyAllows: true }).ok).toBe(true);
    expect(bindStorage({ claim: 'data', volume: 'pv', capacityGi: 10, requestedGi: 20, accessMode: 'ReadWriteOnce' }).bound).toBe(false);
    expect(bindStorage({ claim: 'data', volume: 'pv', capacityGi: 20, requestedGi: 10, accessMode: 'ReadWriteOnce' }).bound).toBe(true);
    const pending = simulateScheduling([{ id: 'n1', freeCpuM: 100, freeMemMi: 128, taints: [] }], 500, 256, []);
    expect(pending.result.status).toBe('Pending');
    expect(scaleHpa(3, 80, 50, 2, 8).desired).toBe(5);
  });

  it('keeps troubleshooting answers hidden until evidence is close enough', () => {
    const hidden = investigateScenario('crashloop', 'restart the cluster');
    expect(hidden.revealed).toBe(false);
    const shown = investigateScenario('crashloop', 'check application logs and environment configuration');
    expect(shown.revealed).toBe(true);
  });

  it('plans Terraform, detects drift, and never applies', () => {
    const plan = planTerraform({ app: 'small' }, { app: 'small', old: 'keep' });
    expect(plan.applied).toBe(false);
    expect(plan.destructive).toBe(true);
    expect(detectTerraformDrift({ app: 'large' }, { app: 'small' }).drifted).toBe(true);
    const ansible = runConfigManagement({ nginx: 'absent' }, { nginx: 'present' });
    expect(ansible.idempotent).toBe(true);
    expect(reconcileGitOps({ git: 'a', cluster: 'b', syncFailed: false }).status).toBe('OutOfSync');
    expect(reconcileGitOps({ git: 'a', cluster: 'a', syncFailed: true }).liveController).toBe(false);
  });

  it('scores pipelines, platform design, mesh, security, cost, and recovery', () => {
    const pipeline = inspectPipeline('test');
    expect(pipeline.stages.find((item) => item.stage === 'lint')?.state).toBe('passed');
    expect(pipeline.stages.find((item) => item.stage === 'image-build')?.state).toBe('blocked');
    expect(scorePlatformDesign({ templates: true, selfService: true, health: true, docs: true, security: false }).score).toBe(4);
    expect(simulateMesh({ mtls: true, retries: 9, timeoutMs: 500, shiftPercent: 150 }).retries).toBe(5);
    expect(reviewConfig({ secretInImage: true, rbacWildcard: true, secretMountedAsEnv: true }).safe).toBe(false);
    const cost = estimateFinOps({ instances: 2, hourly: 0.05, storageGb: 10, storageRate: 0.02, egressGb: 5, egressRate: 0.1, users: 100 });
    expect(cost.totalUsd).toBeGreaterThan(0);
    expect(cost.label).toMatch(/not a vendor quote/i);
    const recovery = evaluateDisasterRecovery({ rpoMinutes: 5, rtoMinutes: 15, replicaLagMinutes: 8, failoverMinutes: 20, zones: 3 });
    expect(recovery.rpoMet).toBe(false);
    expect(recovery.rtoMet).toBe(false);
    expect(renderHelmValues('shop', 2, 'example.local/web:1').rendered).toMatch(/replicas: 2/);
  });

  it('persists local cloud-native progress', () => {
    localStorage.clear();
    saveCloudNativeProgress({
      completedLabIds: ['docker', 'compose', 'workloads', 'network'],
      dockerReviewed: true,
      clusterInvestigated: true,
      terraformPlanned: true,
      gitopsReconciled: true,
    });
    const loaded = loadCloudNativeProgress();
    expect(masteryFromCloudNative(loaded).score).toBe(4);
  });
});
