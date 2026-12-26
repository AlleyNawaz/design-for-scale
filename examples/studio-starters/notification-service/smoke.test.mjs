import assert from 'node:assert/strict';
import test from 'node:test';
import { createMockAdapter, createNotificationService } from './starter.mjs';

test('mock adapter records a simulated send', () => {
  const adapter = createMockAdapter();
  assert.equal(adapter.send({ userId: 'u1', body: 'hello' }).ok, true);
  assert.equal(adapter.calls.length, 1);
  const service = createNotificationService(adapter);
  assert.equal(typeof service.notify, 'function');
});
