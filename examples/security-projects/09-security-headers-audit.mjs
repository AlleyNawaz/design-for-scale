export function auditHeaders(headers) {
  const lower = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v)]));
  const missing = [];
  if (!lower['strict-transport-security']) missing.push('HSTS');
  if (!lower['content-security-policy']) missing.push('CSP');
  if (lower['x-content-type-options'] !== 'nosniff') missing.push('X-Content-Type-Options: nosniff');
  if (lower['access-control-allow-origin'] === '*' && lower['access-control-allow-credentials'] === 'true') {
    missing.push('unsafe_cors_credentials');
  }
  return { ok: missing.length === 0, missing };
}
