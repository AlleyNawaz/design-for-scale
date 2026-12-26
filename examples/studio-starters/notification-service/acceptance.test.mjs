import assert from 'node:assert/strict';
import test from 'node:test';
import { createMockAdapter, createNotificationService } from './starter.mjs';

test('send', () => {
  const adapter = createMockAdapter();
  const service = createNotificationService(adapter);
  const result = service.notify({ userId: 'u1', channel: 'email', body: 'hi', idempotencyKey: 'k1' });
  assert.equal(result.status, 'delivered');
  assert.equal(adapter.calls.length, 1);
});

test('opt-out', () => {
  const adapter = createMockAdapter();
  const service = createNotificationService(adapter);
  service.setPref('u1', 'email', false);
  const result = service.notify({ userId: 'u1', channel: 'email', body: 'hi', idempotencyKey: 'k2' });
  assert.equal(result.status, 'skipped');
  assert.equal(adapter.calls.length, 0);
});

test('idempotency', () => {
  const service = createNotificationService();
  const first = service.notify({ userId: 'u1', channel: 'email', body: 'hi', idempotencyKey: 'k3' });
  const second = service.notify({ userId: 'u1', channel: 'email', body: 'hi', idempotencyKey: 'k3' });
  assert.equal(second.id, first.id);
});

test('retry', () => {
  const adapter = createMockAdapter();
  adapter.failNext = true;
  const service = createNotificationService(adapter);
  const first = service.notify({ userId: 'u1', channel: 'email', body: 'hi', idempotencyKey: 'k4' });
  assert.equal(first.status, 'failed');
  const retried = service.retry(first.id);
  assert.equal(retried.id, first.id);
  assert.equal(retried.status, 'delivered');
});
