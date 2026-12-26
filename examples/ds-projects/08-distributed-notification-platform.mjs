// Project 08: Distributed Notification Platform with Idempotency, Retries & DLQ
export class NotificationPlatform {
  constructor(maxRetries = 2) {
    this.maxRetries = maxRetries;
    this.sentKeys = new Set();
    this.deliveries = [];
    this.dlq = [];
  }

  send({ idempotencyKey, recipient, channel }, transport) {
    if (this.sentKeys.has(idempotencyKey)) {
      return { status: 'deduped', attempts: 0 };
    }
    let attempts = 0;
    while (attempts <= this.maxRetries) {
      attempts += 1;
      try {
        transport({ idempotencyKey, recipient, channel });
        this.sentKeys.add(idempotencyKey);
        this.deliveries.push({ idempotencyKey, recipient, channel, attempts });
        return { status: 'delivered', attempts };
      } catch {
        // retry until budget exhausted
      }
    }
    this.dlq.push({ idempotencyKey, recipient, channel, attempts });
    return { status: 'dlq', attempts };
  }
}
