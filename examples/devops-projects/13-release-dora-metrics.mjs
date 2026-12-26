// Project 13: Deployment Release & DORA Metrics Tracker
export function computeReleaseStats(releases) {
  const total = releases.length;
  const failures = releases.filter((r) => !r.ok).length;
  const cfrPct = total ? Number(((failures / total) * 100).toFixed(1)) : 0;
  return { total, failures, cfrPct };
}
