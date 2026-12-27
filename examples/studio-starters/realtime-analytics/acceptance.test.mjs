import assert from 'node:assert/strict';
import test from 'node:test';
import { createRealtimeAnalytics } from './starter.mjs';

test('publishes valid records', () => {
  const pipeline = createRealtimeAnalytics();
  pipeline.land({ id: 'r1', amount: 16, valid: true });
  const published = pipeline.publish();
  assert.equal(published.rows.length, 1);
  assert.equal(published.total, 16);
});

test('duplicate retry', () => {
  const pipeline = createRealtimeAnalytics();
  pipeline.land({ id: 'r1', amount: 16, valid: true });
  pipeline.land({ id: 'r1', amount: 16, valid: true });
  const published = pipeline.publish();
  assert.equal(published.rows.length, 1);
  assert.equal(published.total, 16);
});

test('invalid record', () => {
  const pipeline = createRealtimeAnalytics();
  pipeline.land({ id: 'bad', amount: -1, valid: false });
  const published = pipeline.publish();
  assert.equal(published.rows.length, 0);
  assert.equal(published.quarantine.length, 1);
});
