export function filterByTenant(docs, tenantId) { return docs.filter((d) => d.tenantId === tenantId); }
