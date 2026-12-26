import assert from 'node:assert/strict';
import test from 'node:test';
import { createUrlShortener, encodeBase62 } from './01-url-shortener.mjs';
import { createTokenBucket } from './02-rate-limiter.mjs';
import { LruCache } from './03-lru-cache.mjs';
import { ParkingLot } from './04-parking-lot-lld.mjs';
import { createPaymentEngine } from './05-payment-state-machine.mjs';
import { routeNotification } from './06-notification-router.mjs';
import { ConsistentHashRing } from './07-consistent-hash-ring.mjs';
import { claimDueJobs } from './08-job-scheduler.mjs';

test('01 url shortener encodes base62 and blocks unsafe schemes', () => {
  assert.equal(encodeBase62(62), '10');
  const s = createUrlShortener();
  const code = s.shorten('https://example.com');
  assert.equal(s.resolve(code), 'https://example.com');
  assert.throws(() => s.shorten('javascript:alert(1)'));
});

test('02 token bucket allows burst and throttles excess deterministically', () => {
  let now = 0;
  const lim = createTokenBucket({ capacity: 2, refillPerSec: 1, nowFn: () => now });
  assert.equal(lim.allow('u1').allowed, true);
  assert.equal(lim.allow('u1').allowed, true);
  assert.equal(lim.allow('u1').allowed, false);
  now = 1000;
  assert.equal(lim.allow('u1').allowed, true);
});

test('03 lru cache evicts oldest untouched entry and tracks stats', () => {
  const c = new LruCache(2);
  c.put('a', 1);
  c.put('b', 2);
  assert.equal(c.get('a'), 1);
  c.put('c', 3);
  assert.equal(c.get('b'), undefined);
  assert.equal(c.evictions, 1);
  assert.equal(c.hits, 1);
  assert.equal(c.misses, 1);
});

test('04 parking lot prevents double occupancy and computes exit fee', () => {
  const lot = new ParkingLot(1);
  const t = lot.park('ABC-123', 0);
  assert.throws(() => lot.park('XYZ-999', 1000));
  const r = lot.exit(t, 7_200_000, 500);
  assert.equal(r.totalCents, 1000);
});

test('05 payment state machine enforces idempotency and valid transitions', () => {
  const p = createPaymentEngine();
  const a = p.create('k1', 'pay1', 5000);
  const b = p.create('k1', 'pay2', 9999);
  assert.equal(a.id, b.id);
  p.transition('pay1', 'AUTHORIZED');
  assert.throws(() => p.transition('pay1', 'REFUNDED'));
  p.transition('pay1', 'CAPTURED');
  p.transition('pay1', 'REFUNDED');
  assert.equal(a.status, 'REFUNDED');
});

test('06 notification router isolates OTP, deduplicates, and honors opt-out', () => {
  const opts = { seenIds: new Set(), optedOutPromo: new Set(['u2']) };
  assert.equal(routeNotification({ id: '1', userId: 'u1', category: 'otp' }, opts).queue, 'priority-high');
  assert.equal(routeNotification({ id: '1', userId: 'u1', category: 'otp' }, opts).status, 'deduped');
  assert.equal(routeNotification({ id: '2', userId: 'u2', category: 'promo' }, opts).status, 'suppressed');
});

test('07 consistent hash ring routes deterministically', () => {
  const ring = new ConsistentHashRing(['n1', 'n2', 'n3'], 80);
  assert.equal(ring.getNode('order:42'), ring.getNode('order:42'));
  assert.ok(['n1', 'n2', 'n3'].includes(ring.getNode('user:99')));
});

test('08 job scheduler claims due jobs and routes exhausted jobs to DLQ', () => {
  const jobs = [
    { id: 'j1', status: 'PENDING', runAt: 100, leaseUntil: null, leaseOwner: null, attempts: 0, maxAttempts: 2 },
    { id: 'j2', status: 'PENDING', runAt: 100, leaseUntil: null, leaseOwner: null, attempts: 2, maxAttempts: 2 },
    { id: 'j3', status: 'PENDING', runAt: 999, leaseUntil: null, leaseOwner: null, attempts: 0, maxAttempts: 2 },
  ];
  assert.deepEqual(claimDueJobs(jobs, 'w1', 200), ['j1']);
  assert.equal(jobs[1].status, 'DLQ');
  assert.equal(jobs[2].status, 'PENDING');
});
