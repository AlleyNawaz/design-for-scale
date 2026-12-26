import assert from 'node:assert/strict';
import test from 'node:test';
import { createCommerceCore } from './commerce-core.mjs';

test('capstone enforces RBAC, atomic inventory, idempotent checkout, and tenant isolation', () => {
  const core = createCommerceCore();
  assert.throws(() => core.addProduct({ tenantId: 't1', sku: 'SKU-1', title: 'Book', priceCents: 2000, stock: 2, actorRole: 'buyer' }), /FORBIDDEN/);

  core.addProduct({ tenantId: 't1', sku: 'SKU-1', title: 'Book', priceCents: 2000, stock: 2, actorRole: 'admin' });

  const first = core.checkout({ tenantId: 't1', userId: 'u1', sku: 'SKU-1', qty: 2, idempotencyKey: 'k-1' });
  const replay = core.checkout({ tenantId: 't1', userId: 'u1', sku: 'SKU-1', qty: 2, idempotencyKey: 'k-1' });
  assert.equal(first.replayed, false);
  assert.equal(replay.replayed, true);
  assert.equal(first.order.id, replay.order.id);
  assert.equal(core.getStock('t1', 'SKU-1'), 0);

  // Oversell blocked
  assert.throws(() => core.checkout({ tenantId: 't1', userId: 'u2', sku: 'SKU-1', qty: 1, idempotencyKey: 'k-2' }), /OUT_OF_STOCK/);

  // Cross-tenant isolation (BOLA protection)
  assert.throws(() => core.getOrder('t2', first.order.id), /NOT_FOUND_OR_FORBIDDEN/);

  // Illegal state transition blocked; refund restores stock
  assert.throws(() => core.transitionOrder('t1', first.order.id, 'DELIVERED', 'ops'), /ILLEGAL_TRANSITION/);
  core.transitionOrder('t1', first.order.id, 'REFUNDED', 'admin');
  assert.equal(core.getStock('t1', 'SKU-1'), 2);
  assert.equal(core.outbox.length, 1);
  assert.ok(core.auditLogs.length >= 3);
});
