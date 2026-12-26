// Project 09: Distributed Job Scheduler with Lease Claiming
export class DistributedScheduler {
  constructor() {
    this.jobs = [];
    this.now = 0;
  }

  schedule(id, runAtSec) {
    this.jobs.push({ id, runAtSec, leaseUntil: -1, owner: null, done: false });
  }

  claim(workerId, leaseSec = 10) {
    for (const j of this.jobs) {
      if (j.done || j.runAtSec > this.now) continue;
      if (j.leaseUntil <= this.now) {
        j.owner = workerId;
        j.leaseUntil = this.now + leaseSec;
        return j;
      }
    }
    return null;
  }

  complete(id, workerId) {
    const j = this.jobs.find((x) => x.id === id);
    if (!j || j.owner !== workerId) return false;
    j.done = true;
    return true;
  }
}
