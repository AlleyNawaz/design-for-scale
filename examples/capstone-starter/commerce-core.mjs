import crypto from 'node:crypto';

const LEGAL_ORDER = {
  PENDING: ['PAID', 'CANCELLED'],
  PAID: ['PACKED', 'REFUNDED'],
  PACKED: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
  REFUNDED: [],
};

export function createCommerceCore() {
  const catalog = new Map();
  const inventory = new Map();
  const orders = new Map();
  const idem = new Map();
  const outbox = [];
  const auditLogs = [];

  function logAudit(actorId, tenantId, action, targetId) {
    const prevHash = auditLogs.length > 0 ? auditLogs[auditLogs.length - 1].hash : 'genesis';
    const payload = `${prevHash}|${tenantId}|${actorId}|${action}|${targetId}`;
    const hash = crypto.createHash('sha256').update(payload).digest('hex').slice(0, 16);
    auditLogs.push({ tenantId, actorId, action, targetId, hash });
  }

  function addProduct({ tenantId, sku, title, priceCents, stock, actorRole }) {
    if (actorRole !== 'admin') throw new Error('FORBIDDEN');
    if (!Number.isInteger(priceCents) || priceCents < 0) throw new Error('INVALID_PRICE');
    if (!Number.isInteger(stock) || stock < 0) throw new Error('INVALID_STOCK');
    const key = `${tenantId}:${sku}`;
    catalog.set(key, { tenantId, sku, title, priceCents });
    inventory.set(key, stock);
    logAudit(actorRole, tenantId, 'PRODUCT_CREATED', sku);
    return catalog.get(key);
  }

  function checkout({ tenantId, userId, sku, qty, idempotencyKey }) {
    if (!idempotencyKey) throw new Error('IDEMPOTENCY_KEY_REQUIRED');
    const idemScope = `${tenantId}:${idempotencyKey}`;
    if (idem.has(idemScope)) return { replayed: true, order: idem.get(idemScope) };
    if (!Number.isInteger(qty) || qty <= 0) throw new Error('INVALID_QTY');

    const key = `${tenantId}:${sku}`;
    const product = catalog.get(key);
    if (!product) throw new Error('PRODUCT_NOT_FOUND');

    const available = inventory.get(key) ?? 0;
    if (available < qty) throw new Error('OUT_OF_STOCK');

    // Atomic local reservation + order commit + outbox insert (simulated single process)
    inventory.set(key, available - qty);
    const orderId = `ord-${orders.size + 1}`;
    const order = {
      id: orderId,
      tenantId,
      userId,
      sku,
      qty,
      totalCents: product.priceCents * qty,
      status: 'PAID',
      paymentMode: 'SIMULATED_MOCK_PSP',
    };
    orders.set(orderId, order);
    idem.set(idemScope, order);
    outbox.push({ id: `evt-${outbox.length + 1}`, type: 'OrderPaid', orderId, tenantId });
    logAudit(userId, tenantId, 'ORDER_PAID', orderId);
    return { replayed: false, order };
  }

  function getOrder(tenantId, orderId) {
    const o = orders.get(orderId);
    if (!o || o.tenantId !== tenantId) throw new Error('NOT_FOUND_OR_FORBIDDEN');
    return o;
  }

  function transitionOrder(tenantId, orderId, nextStatus, actorId) {
    const o = getOrder(tenantId, orderId);
    if (!LEGAL_ORDER[o.status].includes(nextStatus)) {
      throw new Error(`ILLEGAL_TRANSITION_${o.status}_${nextStatus}`);
    }
    o.status = nextStatus;
    if (nextStatus === 'REFUNDED' || nextStatus === 'CANCELLED') {
      const key = `${tenantId}:${o.sku}`;
      inventory.set(key, (inventory.get(key) ?? 0) + o.qty);
    }
    logAudit(actorId, tenantId, `ORDER_${nextStatus}`, orderId);
    return o;
  }

  function getStock(tenantId, sku) {
    return inventory.get(`${tenantId}:${sku}`) ?? 0;
  }

  return { addProduct, checkout, getOrder, transitionOrder, getStock, outbox, auditLogs };
}
