import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CheckoutService, createInMemoryEcommerceRepos } from './ecommerce.mjs';

test('CheckoutService applies strategy discount and releases stock on payment failure', () => {
  const repos = createInMemoryEcommerceRepos({ BOOK: 3 });
  const svc = new CheckoutService({
    ...repos,
    payment: { charge: (id, amt) => (amt > 5000 ? { ok: false } : { ok: true, id: `ch_${id}` }) },
  });

  const paid = svc.checkout({ id: 'O1', items: [{ sku: 'BOOK', qty: 2, unitCents: 2000 }], discountCode: 'PERCENT_10' });
  assert.equal(paid.ok, true);
  assert.equal(paid.order.totalCents, 3600);
  assert.equal(repos.inventory.available('BOOK'), 1);

  const declined = svc.checkout({ id: 'O2', items: [{ sku: 'BOOK', qty: 1, unitCents: 6000 }] });
  assert.deepEqual(declined, { ok: false, error: 'payment_declined' });
  assert.equal(repos.inventory.available('BOOK'), 1); // released cleanly!
});
