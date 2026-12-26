import assert from 'node:assert/strict';
import test from 'node:test';
import { routeHaRequest } from './01-ha-web-app.mjs';
import { validateVpcSubnets } from './02-secure-vpc-network.mjs';
import { auditContainerSpec } from './03-container-audit.mjs';
import { handleServerlessApi } from './04-serverless-api.mjs';
import { ObjectStoreSim } from './05-object-storage.mjs';
import { verifyDbDrReadiness } from './06-managed-db-dr.mjs';
import { processCloudEvent } from './07-cloud-event-worker.mjs';
import { checkIacPlan } from './08-terraform-plan-gate.mjs';
import { evaluateCanaryGate } from './09-cicd-canary-gate.mjs';
import { routeMultiRegion } from './10-multi-region-router.mjs';
import { analyzeSampleCosts } from './11-finops-cost-monitor.mjs';
import { auditLandingZone } from './12-landing-zone-audit.mjs';

test('Cloud 01 HA router serves healthy AZ and returns 503 when all fail', () => {
  assert.equal(routeHaRequest([{ id: 'i1', az: 'a', healthy: false }, { id: 'i2', az: 'b', healthy: true }]).instance, 'i2');
  assert.equal(routeHaRequest([{ id: 'i1', az: 'a', healthy: false }]).status, 503);
});

test('Cloud 02 VPC validator blocks public DB subnet routes and 0.0.0.0/0', () => {
  assert.equal(validateVpcSubnets([{ id: 's-db', tier: 'db', hasIgwRoute: true, openToWorld: false }]).ok, false);
  assert.equal(validateVpcSubnets([{ id: 's-db', tier: 'db', hasIgwRoute: false, openToWorld: false }]).ok, true);
});

test('Cloud 03 container auditor enforces non-root, readOnly rootfs, probes, no env secrets', () => {
  assert.equal(auditContainerSpec({ runAsNonRoot: false, readOnlyRootFilesystem: true, hardcodedEnvSecret: true, readinessProbe: false }).errors.length, 3);
  assert.equal(auditContainerSpec({ runAsNonRoot: true, readOnlyRootFilesystem: true, hardcodedEnvSecret: false, readinessProbe: true }).ok, true);
});

test('Cloud 04 serverless handler enforces auth and input check', () => {
  assert.equal(handleServerlessApi({ headers: {}, body: { item: 'x' } }, () => false).statusCode, 401);
  assert.equal(handleServerlessApi({ headers: { authorization: 'ok' }, body: { item: 'book' } }, () => true).statusCode, 201);
});

test('Cloud 05 object store versions objects and applies lifecycle classes', () => {
  const s = new ObjectStoreSim();
  assert.equal(s.putObject('log.gz', 'a', 10), 'v1');
  assert.equal(s.putObject('log.gz', 'b', 120), 'v2');
  assert.equal(s.getLatest('log.gz').storageClass, 'ARCHIVE');
});

test('Cloud 06 managed DB DR check catches missing backups and untested restores', () => {
  assert.equal(verifyDbDrReadiness({ multiAz: true, automatedBackups: true, restoreTested: false, publicAccess: false }).ready, false);
  assert.equal(verifyDbDrReadiness({ multiAz: true, automatedBackups: true, restoreTested: true, publicAccess: false }).ready, true);
});

test('Cloud 07 event worker routes exhausted retries to DLQ', () => {
  assert.equal(processCloudEvent({ id: 1 }, 3, () => { throw new Error('fail'); }).status, 'dlq');
});

test('Cloud 08 IaC plan gate requires approval for destructive replace/destroy', () => {
  const res = checkIacPlan([{ resource: 'aws_db_instance.main', op: 'replace' }, { resource: 'aws_s3_bucket.logs', op: 'add' }]);
  assert.equal(res.safeAutoApply, false);
  assert.deepEqual(res.requiresApproval, ['aws_db_instance.main']);
});

test('Cloud 09 canary gate rolls back on error or p99 breach', () => {
  assert.equal(evaluateCanaryGate({ errorRatePct: 2.0, p99Ms: 200 }).action, 'rollback');
  assert.equal(evaluateCanaryGate({ errorRatePct: 0.2, p99Ms: 250 }).action, 'promote');
});

test('Cloud 10 multi-region router fails over cleanly when primary is unhealthy', () => {
  const res = routeMultiRegion([{ name: 'us-east', healthy: false }, { name: 'eu-west', healthy: true }], 'us-east');
  assert.deepEqual(res, { region: 'eu-west', failover: true });
});

test('Cloud 11 FinOps monitor flags budget overage accurately from sample data', () => {
  const res = analyzeSampleCosts([{ team: 'api', monthlySampleUsd: 600 }, { team: 'ml', monthlySampleUsd: 500 }], 900);
  assert.equal(res.overBudget, true);
  assert.equal(res.overageUsd, 200);
});

test('Cloud 12 landing zone auditor catches missing logging, root MFA, or mixed envs', () => {
  assert.equal(auditLandingZone([{ id: 'prod', auditLogging: true, mfaRoot: false, isolatedEnv: true }]).compliant, false);
  assert.equal(auditLandingZone([{ id: 'prod', auditLogging: true, mfaRoot: true, isolatedEnv: true }]).compliant, true);
});
