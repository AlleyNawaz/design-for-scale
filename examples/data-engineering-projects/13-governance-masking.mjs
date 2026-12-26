export function projectForRole(row, role) {
  if (role === 'privacy_admin') return row;
  return { ...row, email: '***@redacted' };
}
