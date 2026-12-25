export class OutboxPipeline {
  domainState = new Map();
  outbox = [];
  processed = new Set();
  downstream = [];

  saveOrderWithEvent(orderId, amountCents, eventId) {
    this.domainState.set(orderId, { orderId, amountCents });
    this.outbox.push({ eventId, orderId, amountCents, sent: false });
  }
  relayOnce({ simulateCrashBeforeAck = false } = {}) {
    for (const row of this.outbox) {
      if (row.sent) continue;
      if (!this.processed.has(row.eventId)) {
        this.processed.add(row.eventId);
        this.downstream.push({ orderId: row.orderId, amountCents: row.amountCents });
      }
      if (!simulateCrashBeforeAck) row.sent = true;
    }
  }
}
