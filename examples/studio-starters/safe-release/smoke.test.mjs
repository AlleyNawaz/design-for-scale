import assert from 'node:assert/strict';
import test from 'node:test';
import { createReleaseTrain } from './starter.mjs';

test('starter factory exposes build, promote, rollback, and current', () => {
  const train = createReleaseTrain();
  assert.equal(typeof train.build, 'function');
  assert.equal(typeof train.promote, 'function');
  assert.equal(typeof train.rollback, 'function');
  assert.equal(typeof train.current, 'function');
});
