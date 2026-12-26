import assert from 'node:assert/strict';
import test from 'node:test';
import { createApiGateway } from './starter.mjs';

test('route', () => {
  const gateway = createApiGateway({ limit: 5 });
  const key = gateway.issueKey('local');
  let called = 0;
  gateway.addRoute('/hello', () => {
    called += 1;
    return { ok: true };
  });
  const result = gateway.handle({ path: '/hello', apiKey: key });
  assert.equal(result.status, 200);
  assert.equal(called, 1);
});

test('auth', () => {
  const gateway = createApiGateway({ limit: 5 });
  let called = 0;
  gateway.addRoute('/hello', () => {
    called += 1;
    return { ok: true };
  });
  assert.equal(gateway.handle({ path: '/hello', apiKey: 'nope' }).status, 401);
  assert.equal(called, 0);
});

test('rate limit', () => {
  const gateway = createApiGateway({ limit: 1 });
  const key = gateway.issueKey('local');
  gateway.addRoute('/hello', () => ({ ok: true }));
  assert.equal(gateway.handle({ path: '/hello', apiKey: key }).status, 200);
  assert.equal(gateway.handle({ path: '/hello', apiKey: key }).status, 429);
});

test('circuit', () => {
  const gateway = createApiGateway({ limit: 10 });
  const key = gateway.issueKey('local');
  gateway.addRoute('/hello', () => {
    throw new Error('upstream_down');
  });
  gateway.handle({ path: '/hello', apiKey: key });
  gateway.handle({ path: '/hello', apiKey: key });
  gateway.handle({ path: '/hello', apiKey: key });
  const blocked = gateway.handle({ path: '/hello', apiKey: key });
  assert.equal(blocked.status, 503);
  assert.equal(blocked.error, 'circuit_open');
});
