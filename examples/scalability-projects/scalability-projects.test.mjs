import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCacheAside } from './01-redis-cache-aside.mjs';
import { createRoundRobin, pickLeastConnections, pickP2C } from './02-lb-algorithms.mjs';
import { buildCdnCacheKey, cacheHeaderFor } from './03-cdn-headers-cache-key.mjs';
import { createFixedWindow, createTokenBucket } from './04-distributed-rate-limit.mjs';
import { joinFast, joinSlow } from './05-optimize-slow-endpoint.mjs';
import { createCatalogReader } from './06-high-traffic-ecommerce.mjs';
import { createOriginShield } from './07-global-cdn-routing.mjs';
import { runSpikeSimulation } from './08-traffic-spike-sim.mjs';

test('01 cache-aside falls back gracefully when Redis throws', () => {
  const db = new Map([['k', 'val']]);
  const broken = { get: () => { throw new Error('down'); }, set: () => { throw new Error('down'); }, delete: () => {} };
  const c = createCacheAside({ cache: broken, db });
  assert.deepEqual(c.get('k'), { source: 'db', value: 'val' });
});

test('02 load balancing algorithms route accurately', () => {
  const rr = createRoundRobin();
  const nodes = [{ id: 'a', active: 20 }, { id: 'b', active: 1 }, { id: 'c', active: 5 }];
  assert.equal(rr(nodes).id, 'a');
  assert.equal(rr(nodes).id, 'b');
  assert.equal(pickLeastConnections(nodes).id, 'b');
  assert.equal(pickP2C(nodes, () => 0).id, 'b');
});

test('03 CDN cache key and headers protect private routes', () => {
  assert.equal(buildCdnCacheKey({ path: '/img', lang: 'ur' }), '/img|enc=br|lang=ur');
  assert.equal(cacheHeaderFor({ sensitive: true }), 'private, no-store');
  assert.match(cacheHeaderFor({ hashedStatic: true }), /immutable/);
});

test('04 fixed window vs token bucket enforce limits', () => {
  const fw = createFixedWindow(2, 1000);
  assert.equal(fw('u', 100), true);
  assert.equal(fw('u', 200), true);
  assert.equal(fw('u', 300), false);
  const tb = createTokenBucket(2, 1);
  assert.equal(tb('u', 0), true);
  assert.equal(tb('u', 0), true);
  assert.equal(tb('u', 0), false);
  assert.equal(tb('u', 1000), true);
});

test('05 optimized O(n) join matches slow O(n^2) output exactly', () => {
  const users = Array.from({ length: 200 }, (_, i) => ({ id: i, name: `U${i}` }));
  const orders = Array.from({ length: 400 }, (_, i) => ({ id: i, userId: i % 200 }));
  assert.deepEqual(joinFast(users, orders), joinSlow(users, orders));
});

test('06 catalog reader escalates DB -> REDIS -> L1 cleanly', () => {
  const r = createCatalogReader({ l1: new Map(), redis: new Map(), db: new Map([['sku1', 42]]) });
  assert.equal(r('sku1').tier, 'DB');
  assert.equal(r('sku1').tier, 'L1');
});

test('07 origin shield collapses simultaneous PoP misses to 1 origin call', async () => {
  let hits = 0;
  const fetch = createOriginShield(async () => { hits++; return 'asset'; });
  const res = await Promise.all([fetch('/a.js'), fetch('/a.js'), fetch('/a.js')]);
  assert.equal(hits, 1);
  assert.equal(res[0].data, 'asset');
});

test('08 spike simulator sheds excess load and recovers', () => {
  const out = runSpikeSimulation([100, 100, 10, 10, 10], 50, 40);
  assert.equal(out.shed, 60);
  assert.equal(out.finalQueue, 0);
});
