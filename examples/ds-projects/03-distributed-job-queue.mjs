// Project 03: Distributed Job Queue with Retries, Dedupe and DLQ
export class DistributedJobQueue {
  constructor(maxAttempts = 3) {
    this.maxAttempts = maxAttempts;
    this.pending = [];
    this.dlq = [];
    this.processedIds = new Set();
    this.status = new Map();
  }

  enqueue(job) {
    if (this.processedIds.has(job.id) || this.status.has(job.id)) return false;
    this.pending.push({ ...job, attempts: 0 });
    this.status.set(job.id, 'pending');
    return true;
  }

  processNext(handler) {
    const job = this.pending.shift();
    if (!job) return null;
    if (this.processedIds.has(job.id)) {
      this.status.set(job.id, 'deduped');
      return { id: job.id, state: 'deduped' };
    }
    job.attempts += 1;
    try {
      handler(job);
      this.processedIds.add(job.id);
      this.status.set(job.id, 'completed');
      return { id: job.id, state: 'completed', attempts: job.attempts };
    } catch {
      if (job.attempts >= this.maxAttempts) {
        this.dlq.push(job);
        this.status.set(job.id, 'dlq');
        return { id: job.id, state: 'dlq', attempts: job.attempts };
      }
      this.pending.push(job);
      this.status.set(job.id, 'retrying');
      return { id: job.id, state: 'retrying', attempts: job.attempts };
    }
  }
}
