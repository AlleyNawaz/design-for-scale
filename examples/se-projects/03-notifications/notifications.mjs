export class NotificationService {
  #channels = new Map();
  #observers = new Set();

  registerChannel(name, sender) {
    this.#channels.set(name, sender);
  }

  subscribe(fn) {
    this.#observers.add(fn);
    return () => this.#observers.delete(fn);
  }

  send({ channel, to, body, maxAttempts = 2 }) {
    const sender = this.#channels.get(channel);
    if (!sender) return { ok: false, error: `unknown_channel:${channel}` };

    let lastError = 'unknown';
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const res = sender.deliver({ to, body });
      if (res.ok) {
        const event = { channel, to, attempt, status: 'DELIVERED' };
        for (const obs of this.#observers) obs(event);
        return { ok: true, attempt };
      }
      lastError = res.error ?? 'delivery_failed';
    }
    const failEvent = { channel, to, attempts: maxAttempts, status: 'FAILED', error: lastError };
    for (const obs of this.#observers) obs(failEvent);
    return { ok: false, error: lastError, attempts: maxAttempts };
  }
}
