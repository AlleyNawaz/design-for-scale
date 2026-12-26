export function handleOrderRoute(authRole, tenantMatch) { if (!authRole) return 401; if (!tenantMatch) return 403; return 200; }
