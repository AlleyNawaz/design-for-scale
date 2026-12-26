import assert from 'node:assert/strict';
import test from 'node:test';
import { auditDependencies } from './starter.mjs';

test('auditDependencies is exported', () => {
  assert.equal(typeof auditDependencies, 'function');
});
