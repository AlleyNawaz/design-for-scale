import assert from 'node:assert/strict';
import test from 'node:test';
import { createLruCache } from './starter.mjs';

test('hit', () => {
  const cache = createLruCache({ capacity: 2 });
  cache.set('a', 1);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.stats().hits, 1);
});

test('eviction', () => {
  const cache = createLruCache({ capacity: 2 });
  cache.set('a', 1);
  cache.set('b', 2);
  cache.get('a');
  cache.set('c', 3);
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('a'), 1);
});

test('ttl', () => {
  let now = 0;
  const cache = createLruCache({ capacity: 2, nowFn: () => now });
  cache.set('a', 1, 10);
  now = 11;
  assert.equal(cache.get('a'), undefined);
  assert.equal(cache.stats().misses >= 1, true);
});

test('capacity', () => {
  const cache = createLruCache({ capacity: 2 });
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  assert.equal(cache.size(), 2);
});
