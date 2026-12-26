export function securityCheck(headers, crossTenantStatus) { return crossTenantStatus === 403 && Boolean(headers["content-security-policy"]); }
