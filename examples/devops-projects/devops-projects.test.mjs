import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { auditLinuxHost } from './01-linux-hardening-audit.mjs';
import { runCiPipeline } from './03-ci-pipeline-runner.mjs';
import { validateCompose } from './04-docker-compose-validator.mjs';
import { canPushOrDeploy } from './05-secure-container-pipeline.mjs';
import { auditK8sDeployment } from './06-k8s-manifest-checker.mjs';
import { diagnosePodFailure } from './07-k8s-ops-runbook-eval.mjs';
import { checkTerraformIsolation } from './08-multi-env-terraform-check.mjs';
import { applyAnsibleTasks } from './09-ansible-idempotency-sim.mjs';
import { reconcileGitOps } from './10-gitops-reconciler.mjs';
import { scaffoldGoldenService } from './11-idp-golden-path.mjs';
import { checkSupplyChain } from './12-sbom-supply-chain-gate.mjs';
import { computeReleaseStats } from './13-release-dora-metrics.mjs';

test('DevOps 01 Linux hardening auditor catches root SSH and open firewall', () => {
  assert.equal(auditLinuxHost({ sshRootLogin: true, sshPasswordAuth: false, firewallEnabled: false, worldWritableConfig: false }).findings.length, 2);
});

test('DevOps 02 POSIX shell health check passes sh -n and executes cleanly', () => {
  execFileSync('sh', ['-n', 'examples/devops-projects/02-health-check.sh']);
  const out = execFileSync('sh', ['examples/devops-projects/02-health-check.sh', '/tmp'], { encoding: 'utf8' });
  assert.match(out, /ok: directory exists/);
});

test('DevOps 03 CI pipeline stops immediately at first failing gate', () => {
  const res = runCiPipeline([{ name: 'lint', ok: true }, { name: 'test', ok: false }, { name: 'deploy', ok: true }]);
  assert.equal(res.status, 'failed');
  assert.equal(res.executed.length, 2);
});

test('DevOps 04 Compose validator rejects privileged mode and inline secrets', () => {
  assert.equal(validateCompose([{ name: 'api', healthcheck: false, privileged: true, inlineSecret: true }]).errors.length, 3);
});

test('DevOps 05 secure container policy requires multi-stage, non-root, signed, SBOM', () => {
  assert.equal(canPushOrDeploy({ multiStage: true, user: 'root', signed: false, sbomAttached: true }).reasons.length, 2);
  assert.equal(canPushOrDeploy({ multiStage: true, user: 'node', signed: true, sbomAttached: true }).allowed, true);
});

test('DevOps 06 K8s auditor catches missing PDB and external liveness probe', () => {
  assert.equal(auditK8sDeployment({ readinessProbe: true, livenessLocalOnly: false, requestsSet: true, pdbConfigured: false, replicas: 3 }).issues.length, 2);
});

test('DevOps 07 runbook maps OOMKilled and Pending cleanly', () => {
  assert.match(diagnosePodFailure('OOMKilled'), /137/);
  assert.match(diagnosePodFailure('Pending'), /taints/);
});

test('DevOps 08 Terraform check blocks duplicate state keys and unlocked backends', () => {
  assert.equal(checkTerraformIsolation([
    { env: 'dev', remoteEncrypted: true, locking: true, stateKey: 'shared' },
    { env: 'prod', remoteEncrypted: false, locking: false, stateKey: 'shared' },
  ]).errors.length, 3);
});

test('DevOps 09 Ansible task runner is idempotent on repeat run', () => {
  const r1 = applyAnsibleTasks({}, { pkg: 'v1' });
  const r2 = applyAnsibleTasks(r1.state, { pkg: 'v1' });
  assert.equal(r1.changed, 1);
  assert.equal(r2.changed, 0);
});

test('DevOps 10 GitOps reconciler restores manual drift when autoSync enabled', () => {
  assert.equal(reconcileGitOps({ gitVersion: 'v2', clusterVersion: 'v1', autoSync: true }).clusterVersion, 'v2');
  assert.equal(reconcileGitOps({ gitVersion: 'v2', clusterVersion: 'v1', autoSync: false }).action, 'out_of_sync_alert');
});

test('DevOps 11 IDP scaffolder enables TLS, OTel, non-root, probes, and cost tags', () => {
  const svc = scaffoldGoldenService({ name: 'orders', team: 'commerce', tier: 't1' });
  assert.equal(svc.defaults.nonRootContainer, true);
  assert.equal(svc.defaults.costTags.team, 'commerce');
});

test('DevOps 12 SBOM gate blocks compromised package version', () => {
  const res = checkSupplyChain([{ name: 'badpkg', version: '1.2.3' }], ['badpkg@1.2.3']);
  assert.equal(res.pass, false);
});

test('DevOps 13 release stats compute exact CFR percentage', () => {
  assert.deepEqual(computeReleaseStats([{ ok: true }, { ok: false }, { ok: true }, { ok: true }]), { total: 4, failures: 1, cfrPct: 25 });
});
