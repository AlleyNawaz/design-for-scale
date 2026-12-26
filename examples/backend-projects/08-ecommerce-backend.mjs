export function createEcommerceBackend({ initialStock, paymentProvider }) {
  const stock = new Map(Object.entries(initialStock));
  const orders = new Map();
  return {
    placeOrder({ user, id, sku, qty, unitCents }) {
      if (!user) return { status: 401, body: { error: 'unauthorized' } };
      if ((stock.get(sku) ?? 0) < qty) return { status: 409, body: { error: 'out_of_stock' } };
      stock.set(sku, stock.get(sku) - qty);
      const totalCents = qty * unitCents;
      const charge = paymentProvider.charge(id, totalCents);
      if (!charge.ok) {
        stock.set(sku, stock.get(sku) + qty);
        return { status: 402, body: { error: 'payment_declined' } };
      }
      const order = { id, ownerId: user.id, sku, qty, totalCents, status: 'PAID' };
      orders.set(id, order);
      return { status: 201, body: order };
    },
    refund({ user, id }) {
      const order = orders.get(id);
      if (!order) return { status: 404 };
      if (order.ownerId !== user?.id && user?.role !== 'admin') return { status: 403 };
      if (order.status !== 'PAID') return { status: 409 };
      order.status = 'REFUNDED';
      stock.set(order.sku, (stock.get(order.sku) ?? 0) + order.qty);
      return { status: 200, body: order };
    },
    stockOf: (sku) => stock.get(sku) ?? 0,
  };
}
