import assert from 'node:assert/strict';
import test from 'node:test';
import { createApiGateway, hashKey } from './starter.mjs';

test('issued keys are stored hashed and routes can be registered', () => {
  const gateway = createApiGateway();
  const raw = gateway.issueKey('local');
  assert.equal(gateway.keys.has(raw), false);
  assert.equal(gateway.keys.has(hashKey(raw)), true);
  gateway.addRoute('/health', () => ({ ok: true }));
  assert.equal(typeof gateway.routes.get('/health'), 'function');
});
