import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRestApi } from './01-rest-api.mjs';
import { createAuthService } from './02-auth-service.mjs';
import { createChatHub } from './03-realtime-chat.mjs';
import { createFileService } from './04-file-upload.mjs';
import { createNotificationBackend } from './05-notifications.mjs';
import { createApiGateway } from './06-api-gateway.mjs';
import { createUrlShortener } from './07-url-shortener.mjs';
import { createEcommerceBackend } from './08-ecommerce-backend.mjs';

test('01 REST API cursor pagination handles ties cleanly', () => {
  const api = createRestApi();
  const p1 = api.listProducts({ limit: 2 }).body;
  const p2 = api.listProducts({ limit: 2, cursor: p1.nextCursor }).body;
  assert.deepEqual(p1.data.map((x) => x.id), ['p3', 'p2']);
  assert.deepEqual(p2.data.map((x) => x.id), ['p1']);
  assert.equal(api.getProduct('missing').status, 404);
});

test('02 Auth service hashes passwords and revokes family on refresh reuse', () => {
  const auth = createAuthService();
  auth.register('a@example.com', 'strong-pass');
  const login = auth.login('a@example.com', 'strong-pass');
  assert.equal(login.ok, true);
  assert.equal(auth.login('a@example.com', 'wrong').ok, false);
  const rotated = auth.rotateRefresh(login.refresh);
  assert.equal(rotated.ok, true);
  assert.equal(auth.rotateRefresh(login.refresh).error, 'reuse_detected_family_revoked');
  assert.equal(auth.rotateRefresh(rotated.refresh).ok, false);
});

test('03 Chat hub enforces presence, ordering, and reconnect replay', () => {
  const hub = createChatHub();
  assert.equal(hub.send('r1', 'u1', 'hi').ok, false);
  hub.connect('u1');
  hub.send('r1', 'u1', 'm1');
  hub.send('r1', 'u1', 'm2');
  assert.equal(hub.replaySince('r1', 1).length, 1);
});

test('04 File upload validates magic bytes and signed URL expiry', () => {
  const fsSvc = createFileService('dev-test-secret');
  assert.equal(fsSvc.validate('../x.png', Buffer.from([0x89, 0x50, 0x4e, 0x47])).ok, true);
  assert.equal(fsSvc.validate('evil.png', Buffer.from('<scr')).ok, false);
  const signed = fsSvc.signDownload('abc.png', 100);
  assert.equal(fsSvc.verifyDownload(signed, 90), true);
  assert.equal(fsSvc.verifyDownload(signed, 120), false);
});

test('05 Notification backend deduplicates by idempotency key and respects mute prefs', () => {
  let sent = 0;
  const n = createNotificationBackend(() => { sent++; return { ok: true }; });
  assert.equal(n.dispatch({ idempotencyKey: 'k1', channel: 'email', to: 'a', body: 'hi' }).status, 'SENT');
  n.dispatch({ idempotencyKey: 'k1', channel: 'email', to: 'a', body: 'hi' });
  assert.equal(sent, 1);
  assert.equal(n.dispatch({ idempotencyKey: 'k2', channel: 'sms', to: 'a', body: 'hi', mutedChannels: ['sms'] }).status, 'SKIPPED_MUTED');
});

test('06 API gateway enforces auth, readiness, and rate limit', () => {
  let up = true;
  const gw = createApiGateway({
    limitPerClient: 3,
    routes: { '/orders': { healthy: () => up, requireAuth: true, handle: () => ({ status: 200, body: { ok: true } }) } },
  });
  assert.equal(gw.handle({ clientId: 'c1', path: '/orders' }).status, 401);
  assert.equal(gw.handle({ clientId: 'c1', path: '/orders', headers: { authorization: 'Bearer x' } }).status, 200);
  up = false;
  assert.equal(gw.handle({ clientId: 'c1', path: '/readyz' }).status, 503);
  assert.equal(gw.handle({ clientId: 'c1', path: '/orders' }).status, 429);
});

test('07 URL shortener blocks unsafe schemes and expires links cleanly', () => {
  let t = 0;
  const s = createUrlShortener(() => t);
  assert.equal(s.shorten('javascript:alert(1)').ok, false);
  const ok = s.shorten('https://example.com', 50);
  assert.equal(s.resolve(ok.code).status, 302);
  t = 100;
  assert.equal(s.resolve(ok.code).status, 410);
});

test('08 E-commerce backend guards authorization and restores stock on refund', () => {
  const shop = createEcommerceBackend({ initialStock: { TV: 1 }, paymentProvider: { charge: () => ({ ok: true }) } });
  assert.equal(shop.placeOrder({ id: 'O1', sku: 'TV', qty: 1, unitCents: 100 }).status, 401);
  assert.equal(shop.placeOrder({ user: { id: 'u1' }, id: 'O1', sku: 'TV', qty: 1, unitCents: 100 }).status, 201);
  assert.equal(shop.refund({ user: { id: 'attacker' }, id: 'O1' }).status, 403);
  assert.equal(shop.refund({ user: { id: 'u1' }, id: 'O1' }).status, 200);
  assert.equal(shop.stockOf('TV'), 1);
});
