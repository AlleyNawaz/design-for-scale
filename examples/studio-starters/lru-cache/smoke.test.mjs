import assert from 'node:assert/strict';
import test from 'node:test';
import { createLruCache } from './starter.mjs';

test('factory stores capacity and clock', () => {
  const cache = createLruCache({ capacity: 2, nowFn: () => 5 });
  assert.equal(cache.capacity, 2);
  assert.equal(cache.nowFn(), 5);
});
