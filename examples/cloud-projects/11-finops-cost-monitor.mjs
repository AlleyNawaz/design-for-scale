// Project 11: Sample-Data FinOps Cost & Budget Alert Monitor
export function analyzeSampleCosts(items, monthlyBudgetUsd) {
  const byTeam = {};
  let total = 0;
  for (const i of items) {
    byTeam[i.team] = (byTeam[i.team] ?? 0) + i.monthlySampleUsd;
    total += i.monthlySampleUsd;
  }
  return {
    totalUsd: total,
    byTeam,
    overBudget: total > monthlyBudgetUsd,
    overageUsd: Math.max(0, total - monthlyBudgetUsd),
  };
}
