import assert from 'node:assert/strict';
import test from 'node:test';
import { createEcommercePlatform } from './starter.mjs';

test('starter factory returns land, publish, and inspect', () => {
  const pipeline = createEcommercePlatform();
  assert.equal(typeof pipeline.land, 'function');
  assert.equal(typeof pipeline.publish, 'function');
  assert.equal(typeof pipeline.inspect, 'function');
});
