export function budgetPolicy(sloPct, total, bad) {
  const allowed = total * ((100 - sloPct) / 100);
  const remainingPct = allowed > 0 ? Number((((allowed - bad) / allowed) * 100).toFixed(2)) : 0;
  return { allowed, remainingPct, action: remainingPct <= 0 ? 'freeze_risky_releases' : 'ship_normally' };
}
