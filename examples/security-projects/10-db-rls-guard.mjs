export function runRlsQuery(role, tenantId, rows) {
  if (role.isSuperuser) return { ok: false, error: 'superuser_forbidden_for_app', rows: [] };
  return { ok: true, rows: rows.filter((r) => r.tenantId === tenantId) };
}
