import assert from 'node:assert/strict';
import test from 'node:test';
import { createTaskApi } from './starter.mjs';

test('starter factory exposes create, complete, and get', () => {
  const api = createTaskApi();
  assert.equal(typeof api.create, 'function');
  assert.equal(typeof api.complete, 'function');
  assert.equal(typeof api.get, 'function');
});
