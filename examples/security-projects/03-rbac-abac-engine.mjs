export function authorize(ctx) {
  const rbacOk = (ctx.rolePerms[ctx.role] ?? []).includes(ctx.action);
  if (!rbacOk) return { allow: false, reason: 'rbac_deny' };
  if (ctx.tenantId !== ctx.resourceTenantId) return { allow: false, reason: 'tenant_mismatch' };
  if (ctx.sensitiveWrite && !ctx.mfaVerified) return { allow: false, reason: 'mfa_required' };
  return { allow: true, reason: 'ok' };
}
