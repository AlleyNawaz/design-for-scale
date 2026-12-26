// Project 01: Background Job Processing System
export class BackgroundJobSystem {
  constructor(maxRetries = 2) {
    this.maxRetries = maxRetries;
    this.queue = [];
    this.done = new Set();
    this.dlq = [];
  }

  submit(job) {
    if (this.done.has(job.id)) return false;
    this.queue.push({ ...job, attempts: 0 });
    return true;
  }

  runOne(workerFn) {
    const job = this.queue.shift();
    if (!job) return null;
    if (this.done.has(job.id)) return { id: job.id, state: 'deduped' };
    job.attempts += 1;
    try {
      workerFn(job);
      this.done.add(job.id);
      return { id: job.id, state: 'done', attempts: job.attempts };
    } catch {
      if (job.attempts > this.maxRetries) {
        this.dlq.push(job);
        return { id: job.id, state: 'dlq', attempts: job.attempts };
      }
      this.queue.push(job);
      return { id: job.id, state: 'retry', attempts: job.attempts };
    }
  }
}
