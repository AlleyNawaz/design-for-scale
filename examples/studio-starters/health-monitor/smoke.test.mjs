import assert from 'node:assert/strict';
import test from 'node:test';
import { createHealthMonitor } from './starter.mjs';

test('factory stores the failure threshold', () => {
  const monitor = createHealthMonitor({ failureThreshold: 2 });
  assert.equal(monitor.failureThreshold, 2);
  assert.equal(typeof monitor.check, 'function');
});
