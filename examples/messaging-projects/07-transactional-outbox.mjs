// Project 07: Transactional Outbox Pattern + Idempotent Consumer
export class OutboxSystem {
  constructor() {
    this.orders = new Map();
    this.outbox = [];
    this.processedEvents = new Set();
    this.downstreamOrders = [];
  }

  createOrderTx(orderId, eventId) {
    // Simulated atomic local commit
    this.orders.set(orderId, { orderId });
    this.outbox.push({ eventId, orderId, published: false });
  }

  relay({ crashBeforeMark = false } = {}) {
    let sent = 0;
    for (const row of this.outbox) {
      if (row.published) continue;
      // Consumer handles duplicate cleanly
      if (!this.processedEvents.has(row.eventId)) {
        this.processedEvents.add(row.eventId);
        this.downstreamOrders.push(row.orderId);
      }
      sent += 1;
      if (!crashBeforeMark) row.published = true;
    }
    return sent;
  }
}
