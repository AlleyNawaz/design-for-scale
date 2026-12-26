// Project 06: Production Kubernetes Deployment Manifest Auditor
export function auditK8sDeployment(dep) {
  const issues = [];
  if (!dep.readinessProbe) issues.push('missing readinessProbe');
  if (!dep.livenessLocalOnly) issues.push('livenessProbe must not check external DB');
  if (!dep.requestsSet) issues.push('missing CPU/memory requests');
  if (!dep.pdbConfigured && dep.replicas > 1) issues.push('add PodDisruptionBudget');
  return { ok: issues.length === 0, issues };
}
