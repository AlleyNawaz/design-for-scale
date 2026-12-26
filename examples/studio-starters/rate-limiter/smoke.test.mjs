import assert from 'node:assert/strict';
import test from 'node:test';
import { createTokenBucket } from './starter.mjs';

test('factory stores capacity and an injected clock', () => {
  let now = 10;
  const limiter = createTokenBucket({ capacity: 2, refillPerSec: 1, nowFn: () => now });
  assert.equal(limiter.capacity, 2);
  assert.equal(limiter.nowFn(), 10);
  now = 20;
  assert.equal(limiter.nowFn(), 20);
});
