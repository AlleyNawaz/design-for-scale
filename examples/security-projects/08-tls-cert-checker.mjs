export function validateCertMeta({ host, sanList, daysRemaining, trustedChain }) {
  const issues = [];
  const match = sanList.some((s) => s === host || (s.startsWith('*.') && host.endsWith(s.slice(1))));
  if (!match) issues.push('san_mismatch');
  if (daysRemaining <= 0) issues.push('expired');
  else if (daysRemaining < 14) issues.push('expiring_soon');
  if (!trustedChain) issues.push('untrusted_chain');
  return { ok: issues.length === 0, issues };
}
