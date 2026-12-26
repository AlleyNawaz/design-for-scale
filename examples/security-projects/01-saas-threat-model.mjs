export function checkSaasFlow(f) {
  const gaps = [];
  if (!f.tenantScoped) gaps.push('missing_tenant_scope');
  if (!f.hasAuth) gaps.push('missing_auth');
  if (!f.hasTls) gaps.push('missing_tls');
  if (!f.hasAudit) gaps.push('missing_audit');
  return { ok: gaps.length === 0, gaps };
}
