import assert from 'node:assert/strict';
import test from 'node:test';
import { createReplicaSet } from './starter.mjs';

test('leader write', () => {
  const cluster = createReplicaSet();
  cluster.write('leader', 'course', 'dfs');
  assert.equal(cluster.read('leader', 'course'), 'dfs');
});

test('lag', () => {
  const cluster = createReplicaSet();
  cluster.write('leader', 'course', 'dfs');
  assert.equal(cluster.read('follower', 'course'), undefined);
});

test('apply', () => {
  const cluster = createReplicaSet();
  cluster.write('leader', 'course', 'dfs');
  cluster.replicate();
  assert.equal(cluster.read('follower', 'course'), 'dfs');
});

test('follower write', () => {
  const cluster = createReplicaSet();
  assert.throws(() => cluster.write('follower', 'course', 'nope'), /FOLLOWER_WRITE/);
});
