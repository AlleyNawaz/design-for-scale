export function verifyDr({ backupMin, rpoMin, restoreMin, rtoMin, tested }) {
  return Boolean(tested && backupMin <= rpoMin && restoreMin <= rtoMin);
}
