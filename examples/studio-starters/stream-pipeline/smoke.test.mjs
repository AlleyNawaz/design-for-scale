import assert from 'node:assert/strict';
import test from 'node:test';
import { createStreamPipeline } from './starter.mjs';

test('starter factory returns land, publish, and inspect', () => {
  const pipeline = createStreamPipeline();
  assert.equal(typeof pipeline.land, 'function');
  assert.equal(typeof pipeline.publish, 'function');
  assert.equal(typeof pipeline.inspect, 'function');
});
