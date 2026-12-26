export function detectAuthBurst(events, threshold = 5) {
  const counts = new Map();
  for (const ev of events) {
    if (ev.status !== 'fail') continue;
    counts.set(ev.account, (counts.get(ev.account) ?? 0) + 1);
  }
  return [...counts.entries()].filter(([, n]) => n >= threshold).map(([account, failures]) => ({ account, failures, action: 'rate_limit_and_alert' }));
}
