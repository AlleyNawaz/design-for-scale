export function planTenantTier({ complianceStrict, monthlyTrafficM, budgetUsd }) {
  if (complianceStrict || monthlyTrafficM >= 50) {
    return { model: 'silo', estimatedMonthlyUsd: 4200, fitsBudget: budgetUsd >= 4200 };
  }
  if (monthlyTrafficM >= 10) {
    return { model: 'bridge', estimatedMonthlyUsd: 1100, fitsBudget: budgetUsd >= 1100 };
  }
  return { model: 'pool', estimatedMonthlyUsd: 180, fitsBudget: budgetUsd >= 180 };
}
