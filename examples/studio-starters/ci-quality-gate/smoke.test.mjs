import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_GATES, createQualityGate } from './starter.mjs';

test('default gates stay in fail-fast order', () => {
  assert.deepEqual(DEFAULT_GATES, ['install', 'lint', 'typecheck', 'test', 'build']);
});

test('starter factory returns run', () => {
  const gate = createQualityGate();
  assert.equal(typeof gate.run, 'function');
});
