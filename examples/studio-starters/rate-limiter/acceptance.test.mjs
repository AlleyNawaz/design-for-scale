import assert from 'node:assert/strict';
import test from 'node:test';
import { createTokenBucket } from './starter.mjs';

test('allow', () => {
  const limiter = createTokenBucket({ capacity: 2, refillPerSec: 1, nowFn: () => 0 });
  assert.equal(limiter.allow('a').allowed, true);
  assert.equal(limiter.allow('a').allowed, true);
});

test('reject', () => {
  const limiter = createTokenBucket({ capacity: 1, refillPerSec: 1, nowFn: () => 0 });
  assert.equal(limiter.allow('a').allowed, true);
  const rejected = limiter.allow('a');
  assert.equal(rejected.allowed, false);
  assert.equal(rejected.remaining, 0);
});

test('refill', () => {
  let now = 0;
  const limiter = createTokenBucket({ capacity: 1, refillPerSec: 1, nowFn: () => now });
  assert.equal(limiter.allow('a').allowed, true);
  now = 1000;
  assert.equal(limiter.allow('a').allowed, true);
});

test('key isolation', () => {
  const limiter = createTokenBucket({ capacity: 1, refillPerSec: 1, nowFn: () => 0 });
  assert.equal(limiter.allow('a').allowed, true);
  assert.equal(limiter.allow('b').allowed, true);
});
