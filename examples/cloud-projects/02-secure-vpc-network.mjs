// Project 02: Secure VPC Network Validator
export function validateVpcSubnets(subnets) {
  const issues = [];
  for (const s of subnets) {
    if (s.tier === 'db' && s.hasIgwRoute) issues.push(`${s.id}: db subnet must not route to IGW`);
    if (s.tier === 'db' && s.openToWorld) issues.push(`${s.id}: db port must not allow 0.0.0.0/0`);
  }
  return { ok: issues.length === 0, issues };
}
