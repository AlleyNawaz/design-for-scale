import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BoundedQueue,
  checkLedgerInvariant,
  cosineSimilarity,
  hasStrongQuorum,
} from './systems-core.mjs';

test('Step 25 systems lab verifies quorum math, backpressure queue, cosine similarity, and ledger invariant', () => {
  assert.equal(hasStrongQuorum(3, 2, 2), true);
  assert.equal(hasStrongQuorum(3, 1, 2), false);

  const q = new BoundedQueue(2);
  assert.equal(q.enqueue('a'), true);
  assert.equal(q.enqueue('b'), true);
  assert.equal(q.enqueue('c'), false);
  assert.equal(q.rejected, 1);
  assert.equal(q.dequeue(), 'a');

  assert.ok(Math.abs(cosineSimilarity([1, 0], [1, 0]) - 1) < 1e-9);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);

  assert.equal(checkLedgerInvariant([{ delta: -50 }, { delta: 50 }]), true);
  assert.equal(checkLedgerInvariant([{ delta: -50 }, { delta: 40 }]), false);
});
