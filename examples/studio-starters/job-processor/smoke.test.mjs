import assert from 'node:assert/strict';
import test from 'node:test';
import { createJobProcessor } from './starter.mjs';

test('factory exposes queue operations and an injected clock', () => {
  const jobs = createJobProcessor(() => 42);
  assert.equal(jobs.nowFn(), 42);
  assert.equal(typeof jobs.enqueue, 'function');
  assert.equal(typeof jobs.claim, 'function');
});
