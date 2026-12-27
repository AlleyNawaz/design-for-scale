import assert from 'node:assert/strict';
import test from 'node:test';
import { createWarehouse } from './starter.mjs';

test('starter factory returns land, publish, and inspect', () => {
  const pipeline = createWarehouse();
  assert.equal(typeof pipeline.land, 'function');
  assert.equal(typeof pipeline.publish, 'function');
  assert.equal(typeof pipeline.inspect, 'function');
});
