import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import {
  createBillingModule,
  createEventBus,
  createInventoryModule,
  createOrdersModule,
} from './monolith.mjs';

test('Modular Monolith modules communicate via facades and domain events', () => {
  const bus = createEventBus();
  const inventory = createInventoryModule({ KEYBOARD: 2 });
  const billing = createBillingModule(bus);
  const orders = createOrdersModule({ inventory, bus });

  assert.equal(orders.placeOrder({ orderId: 'O1', sku: 'KEYBOARD', qty: 1, unitCents: 8000 }).ok, true);
  assert.deepEqual(orders.placeOrder({ orderId: 'O2', sku: 'KEYBOARD', qty: 5, unitCents: 8000 }), {
    ok: false,
    error: 'insufficient_stock',
  });
  assert.equal(inventory.stockOf('KEYBOARD'), 1);
  assert.equal(billing.invoices().length, 1);

  // Boundary rule check: module file never reaches into external DB/HTTP drivers
  const src = fs.readFileSync(new URL('./monolith.mjs', import.meta.url), 'utf8');
  assert.equal(/from ['"]node:http/.test(src), false);
});
