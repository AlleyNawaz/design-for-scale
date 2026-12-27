import assert from 'node:assert/strict';
import test from 'node:test';
import { createEventIngestion } from './starter.mjs';

test('starter factory returns land, publish, and inspect', () => {
  const pipeline = createEventIngestion();
  assert.equal(typeof pipeline.land, 'function');
  assert.equal(typeof pipeline.publish, 'function');
  assert.equal(typeof pipeline.inspect, 'function');
});
