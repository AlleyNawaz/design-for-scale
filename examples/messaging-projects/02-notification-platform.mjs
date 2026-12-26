// Project 02: Simulated Multi-Channel Notification Platform
export class NotificationBroker {
  constructor(maxRetries = 2) {
    this.maxRetries = maxRetries;
    this.sent = new Set();
    this.dlq = [];
  }

  dispatch(evt, sendFn) {
    if (this.sent.has(evt.id)) return { status: 'deduped' };
    for (let attempt = 1; attempt <= this.maxRetries + 1; attempt++) {
      try {
        sendFn(evt);
        this.sent.add(evt.id);
        return { status: 'sent', attempts: attempt };
      } catch {
        // retry loop
      }
    }
    this.dlq.push(evt);
    return { status: 'dlq' };
  }
}
