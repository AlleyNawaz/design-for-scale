export const discountPolicies = {
  NONE: (sub) => 0,
  PERCENT_10: (sub) => Math.round(sub * 0.1),
  FLAT_500: (sub) => Math.min(sub, 500),
};

export function createInMemoryEcommerceRepos(initialStock = {}) {
  const stock = new Map(Object.entries(initialStock));
  const orders = new Map();
  return {
    inventory: {
      reserve(items) {
        for (const it of items) {
          if ((stock.get(it.sku) ?? 0) < it.qty) return { ok: false, error: `out_of_stock:${it.sku}` };
        }
        for (const it of items) stock.set(it.sku, stock.get(it.sku) - it.qty);
        return { ok: true };
      },
      release(items) {
        for (const it of items) stock.set(it.sku, (stock.get(it.sku) ?? 0) + it.qty);
      },
      available: (sku) => stock.get(sku) ?? 0,
    },
    orders: {
      save: (order) => { orders.set(order.id, order); return order; },
      findById: (id) => orders.get(id) ?? null,
    },
  };
}

export class CheckoutService {
  constructor({ inventory, orders, payment, policies = discountPolicies }) {
    this.inventory = inventory;
    this.orders = orders;
    this.payment = payment;
    this.policies = policies;
  }

  checkout({ id, items, discountCode = 'NONE' }) {
    if (!items.length) return { ok: false, error: 'empty_cart' };
    const subtotal = items.reduce((s, it) => s + it.qty * it.unitCents, 0);
    const discountFn = this.policies[discountCode] ?? this.policies.NONE;
    const totalCents = subtotal - discountFn(subtotal);

    const res = this.inventory.reserve(items);
    if (!res.ok) return res;

    const charge = this.payment.charge(id, totalCents);
    if (!charge.ok) {
      this.inventory.release(items);
      return { ok: false, error: 'payment_declined' };
    }

    const order = this.orders.save({ id, items, subtotal, totalCents, status: 'PAID', chargeId: charge.id });
    return { ok: true, order };
  }
}
