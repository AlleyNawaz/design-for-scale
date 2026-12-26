// Project 08: IaC Plan & Destructive-Change Safety Gate
export function checkIacPlan(changes) {
  const dangerous = changes.filter((c) => c.op === 'replace' || c.op === 'destroy');
  return {
    safeAutoApply: dangerous.length === 0,
    requiresApproval: dangerous.map((d) => d.resource),
  };
}
