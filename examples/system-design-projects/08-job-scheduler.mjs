export function claimDueJobs(jobs, workerId, nowMs, leaseMs = 30_000) {
  const claimed = [];
  for (const job of jobs) {
    const expired = job.leaseUntil === null || job.leaseUntil < nowMs;
    if (job.status === 'PENDING' && job.runAt <= nowMs && expired) {
      job.leaseOwner = workerId;
      job.leaseUntil = nowMs + leaseMs;
      job.attempts += 1;
      if (job.attempts > job.maxAttempts) {
        job.status = 'DLQ';
      } else {
        job.status = 'LEASED';
        claimed.push(job.id);
      }
    }
  }
  return claimed;
}
