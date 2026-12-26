import assert from 'node:assert/strict';
import test from 'node:test';
import { createJobProcessor } from './starter.mjs';

test('claim and complete', () => {
  const jobs = createJobProcessor(() => 0);
  const queued = jobs.enqueue({ type: 'email' }, 3);
  const claimed = jobs.claim('w1', 100);
  assert.equal(claimed.id, queued.id);
  assert.equal(jobs.complete(claimed.id, 'w1').ok, true);
});

test('exclusive lease', () => {
  const jobs = createJobProcessor(() => 0);
  jobs.enqueue({ type: 'email' }, 3);
  assert.ok(jobs.claim('w1', 100));
  assert.equal(jobs.claim('w2', 100), null);
});

test('lease expiry', () => {
  let now = 0;
  const jobs = createJobProcessor(() => now);
  jobs.enqueue({ type: 'email' }, 3);
  jobs.claim('w1', 50);
  now = 51;
  const again = jobs.claim('w2', 50);
  assert.equal(again.leaseOwner, 'w2');
});

test('dead letter', () => {
  const jobs = createJobProcessor(() => 0);
  const queued = jobs.enqueue({ type: 'poison' }, 1);
  const claimed = jobs.claim('w1', 100);
  jobs.fail(claimed.id, 'w1');
  assert.equal(jobs.deadLetters().some((job) => job.id === queued.id), true);
  assert.equal(jobs.claim('w2', 100), null);
});
