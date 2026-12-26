import assert from 'node:assert/strict';
import test from 'node:test';
import { createReplicaSet } from './starter.mjs';

test('replica set factory exposes write, read, and replicate', () => {
  const cluster = createReplicaSet();
  assert.equal(typeof cluster.write, 'function');
  assert.equal(typeof cluster.read, 'function');
  assert.equal(typeof cluster.replicate, 'function');
});
