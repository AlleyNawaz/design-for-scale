import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NotificationService } from './notifications.mjs';

test('NotificationService retries transient channel failures and notifies observers', () => {
  const svc = new NotificationService();
  let calls = 0;
  svc.registerChannel('email', {
    deliver: () => (++calls === 1 ? { ok: false, error: 'timeout' } : { ok: true }),
  });

  const events = [];
  const unsub = svc.subscribe((e) => events.push(e));
  const res = svc.send({ channel: 'email', to: 'a@example.com', body: 'Hello', maxAttempts: 2 });
  unsub();

  assert.deepEqual(res, { ok: true, attempt: 2 });
  assert.equal(events.length, 1);
  assert.equal(events[0].status, 'DELIVERED');
});
