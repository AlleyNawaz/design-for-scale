export function rankTechDebt(items) {
  return [...items]
    .map((item) => {
      const monthlySavings = item.incidentCostPerMonth + item.devFrictionHoursPerMonth * item.hourlyRate;
      const paybackMonths = monthlySavings > 0 ? item.effortCost / monthlySavings : Infinity;
      return { id: item.id, monthlySavings: Number(monthlySavings.toFixed(2)), paybackMonths: Number(paybackMonths.toFixed(2)) };
    })
    .sort((a, b) => a.paybackMonths - b.paybackMonths);
}
