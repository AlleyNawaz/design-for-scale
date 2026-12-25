export function createEventBus() {
  const subs = new Map();
  return {
    on(type, fn) {
      const list = subs.get(type) ?? [];
      list.push(fn);
      subs.set(type, list);
    },
    emit(type, payload) {
      for (const fn of subs.get(type) ?? []) fn(payload);
    },
  };
}

// Public facade for Inventory module
export function createInventoryModule(initial = {}) {
  const stock = new Map(Object.entries(initial));
  return {
    tryReserve(sku, qty) {
      if ((stock.get(sku) ?? 0) < qty) return false;
      stock.set(sku, stock.get(sku) - qty);
      return true;
    },
    stockOf: (sku) => stock.get(sku) ?? 0,
  };
}

// Public facade for Billing module (reacts to public OrderPlaced events only)
export function createBillingModule(bus) {
  const invoices = [];
  bus.on('OrderPlaced', ({ orderId, amountCents }) => {
    invoices.push({ orderId, amountCents, status: 'ISSUED' });
  });
  return { invoices: () => [...invoices] };
}

// Public facade for Orders module (depends only on Inventory facade + bus)
export function createOrdersModule({ inventory, bus }) {
  return {
    placeOrder({ orderId, sku, qty, unitCents }) {
      if (!inventory.tryReserve(sku, qty)) return { ok: false, error: 'insufficient_stock' };
      const amountCents = qty * unitCents;
      bus.emit('OrderPlaced', { orderId, sku, qty, amountCents });
      return { ok: true, orderId, amountCents };
    },
  };
}
