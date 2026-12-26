import assert from 'node:assert/strict';
import test from 'node:test';
import { createHealthMonitor } from './starter.mjs';

test('healthy', () => {
  const monitor = createHealthMonitor({ failureThreshold: 2 });
  monitor.register('api', { live: () => true, ready: () => true });
  monitor.check('api');
  assert.deepEqual(monitor.status('api'), { live: true, ready: true });
});

test('split health', () => {
  const monitor = createHealthMonitor({ failureThreshold: 2 });
  monitor.register('api', { live: () => true, ready: () => false });
  monitor.check('api');
  assert.deepEqual(monitor.status('api'), { live: true, ready: false });
});

test('threshold', () => {
  const monitor = createHealthMonitor({ failureThreshold: 2 });
  monitor.register('api', { live: () => true, ready: () => false });
  monitor.check('api');
  assert.equal(monitor.incidents().length, 0);
  monitor.check('api');
  assert.equal(monitor.incidents().length, 1);
});

test('resolve', () => {
  let ready = false;
  const monitor = createHealthMonitor({ failureThreshold: 1 });
  monitor.register('api', { live: () => true, ready: () => ready });
  monitor.check('api');
  ready = true;
  monitor.check('api');
  assert.equal(monitor.incidents()[0].resolved, true);
});
