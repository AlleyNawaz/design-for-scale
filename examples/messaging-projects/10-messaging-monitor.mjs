// Project 10: Real-Metrics Messaging Monitor (zero fake hardcoded numbers)
export class MessagingMonitor {
  constructor() {
    this.produced = 0;
    this.succeeded = 0;
    this.failed = 0;
    this.retries = 0;
    this.latenciesMs = [];
  }

  recordProduced(count = 1) {
    this.produced += count;
  }

  recordResult({ ok, latencyMs, retried = false }) {
    if (retried) this.retries += 1;
    if (ok) this.succeeded += 1;
    else this.failed += 1;
    this.latenciesMs.push(latencyMs);
  }

  snapshot() {
    const totalDone = this.succeeded + this.failed;
    const avgLatencyMs = this.latenciesMs.length
      ? Number((this.latenciesMs.reduce((a, b) => a + b, 0) / this.latenciesMs.length).toFixed(2))
      : 0;
    const successRatePct = totalDone ? Number(((this.succeeded / totalDone) * 100).toFixed(1)) : 100;
    return {
      produced: this.produced,
      succeeded: this.succeeded,
      failed: this.failed,
      retries: this.retries,
      queueDepth: Math.max(0, this.produced - totalDone),
      avgLatencyMs,
      successRatePct,
    };
  }
}
