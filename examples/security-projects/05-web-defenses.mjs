import crypto from 'node:crypto';

export function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function verifyCsrfToken(expected, received) {
  const a = Buffer.from(String(expected));
  const b = Buffer.from(String(received));
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function buildParamQuery(email) {
  return { sql: 'SELECT id, email FROM users WHERE email = $1', params: [String(email)] };
}
