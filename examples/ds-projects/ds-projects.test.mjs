import assert from 'node:assert/strict';
import test from 'node:test';
import { ReplicatedKVStore } from './01-replicated-kv-store.mjs';
import { MiniRaftCluster } from './02-simplified-raft-cluster.mjs';
import { DistributedJobQueue } from './03-distributed-job-queue.mjs';
import { IdempotentPaymentService } from './04-idempotent-payment-workflow.mjs';
import { FencedLockService } from './05-distributed-lock-service.mjs';
import { runFaultHarness } from './06-fault-injection-harness.mjs';
import { MultiRegionSimulator } from './07-multi-region-data-simulator.mjs';
import { NotificationPlatform } from './08-distributed-notification-platform.mjs';

test('DS 01 replicated KV store models async lag, flush, and sync quorum abort', () => {
  const store = new ReplicatedKVStore(['r1', 'r2'], 'async');
  store.write('k', 'v1');
  assert.equal(store.read('r1', 'k'), null);
  assert.equal(store.flush('r1'), 1);
  assert.equal(store.read('r1', 'k').value, 'v1');

  const syncStore = new ReplicatedKVStore(['r1', 'r2'], 'sync');
  syncStore.replicas[0].alive = false;
  syncStore.replicas[1].alive = false;
  assert.throws(() => syncStore.write('k', 'v2'), /sync quorum unavailable/);
});

test('DS 02 mini Raft preserves election safety across leader crash and recovery', () => {
  const c = new MiniRaftCluster(5);
  assert.equal(c.startElection('n1'), true);
  assert.equal(c.append('n1', 'x=1'), true);
  c.nodes[0].alive = false;
  assert.equal(c.startElection('n2'), true);
  assert.equal(c.append('n2', 'x=2'), true);
  c.recover('n1');
  assert.equal(c.nodes[0].log.length, 2);
  assert.equal(c.hasElectionSafety(), true);
});

test('DS 03 distributed job queue retries, deduplicates, and routes poison jobs to DLQ', () => {
  const q = new DistributedJobQueue(2);
  assert.equal(q.enqueue({ id: 'j1' }), true);
  assert.equal(q.enqueue({ id: 'j1' }), false);
  let calls = 0;
  assert.equal(q.processNext(() => { calls += 1; throw new Error('boom'); }).state, 'retrying');
  assert.equal(q.processNext(() => { calls += 1; throw new Error('boom'); }).state, 'dlq');
  assert.equal(calls, 2);
  assert.equal(q.dlq.length, 1);
});

test('DS 04 idempotent payment service replays exact match and rejects payload mismatch', () => {
  const svc = new IdempotentPaymentService();
  const first = svc.charge('key-1', 'ord-1', 2500);
  const replay = svc.charge('key-1', 'ord-1', 2500);
  const bad = svc.charge('key-1', 'ord-1', 9900);
  assert.equal(first.status, 201);
  assert.equal(replay.replayed, true);
  assert.equal(bad.status, 409);
  assert.equal(svc.reconcileTotalCents(), 2500);
});

test('DS 05 fenced lock service rejects stale expired holder write', () => {
  const lock = new FencedLockService();
  const t1 = lock.acquire('c1', 10);
  lock.now = 15;
  const t2 = lock.acquire('c2', 10);
  assert.equal(lock.writeStorage(t2, 'fresh').accepted, true);
  assert.equal(lock.writeStorage(t1, 'stale').accepted, false);
  assert.equal(lock.storageValue, 'fresh');
});

test('DS 06 fault injection harness produces deterministic replay with seed', () => {
  const msgs = [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }, { id: 'm4' }];
  const r1 = runFaultHarness({ messages: msgs, seed: 42 });
  const r2 = runFaultHarness({ messages: msgs, seed: 42 });
  assert.deepEqual(r1, r2);
});

test('DS 07 multi-region simulator computes RPO delta on failover', () => {
  const ap = new MultiRegionSimulator('active-passive', 10);
  ap.write('us-east');
  const f = ap.failover('us-east');
  assert.equal(f.promotedRegion, 'eu-west');
  assert.equal(f.dataLossVersions, 1);
  assert.equal(f.rpoSec, 10);

  const sync = new MultiRegionSimulator('sync-active', 10);
  sync.write('us-east');
  assert.equal(sync.failover('us-east').dataLossVersions, 0);
});

test('DS 08 notification platform deduplicates, retries transient failures, and uses DLQ', () => {
  const np = new NotificationPlatform(2);
  let tries = 0;
  const ok = np.send({ idempotencyKey: 'n1', recipient: 'a@b', channel: 'email' }, () => {
    tries += 1;
    if (tries === 1) throw new Error('temp 503');
  });
  assert.equal(ok.status, 'delivered');
  assert.equal(np.send({ idempotencyKey: 'n1', recipient: 'a@b', channel: 'email' }, () => {}).status, 'deduped');
  const dlq = np.send({ idempotencyKey: 'n2', recipient: 'x@y', channel: 'sms' }, () => {
    throw new Error('permanent');
  });
  assert.equal(dlq.status, 'dlq');
  assert.equal(np.dlq.length, 1);
});
