// Project 03: Container Deployment Manifest Security Auditor
export function auditContainerSpec(spec) {
  const errors = [];
  if (!spec.runAsNonRoot) errors.push('container must run as non-root');
  if (!spec.readOnlyRootFilesystem) errors.push('enable readOnlyRootFilesystem');
  if (spec.hardcodedEnvSecret) errors.push('remove hardcoded secret from image ENV');
  if (!spec.readinessProbe) errors.push('missing readinessProbe');
  return { ok: errors.length === 0, errors };
}
