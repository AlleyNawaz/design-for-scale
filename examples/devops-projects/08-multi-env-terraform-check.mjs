// Project 08: Multi-Environment Terraform State Isolation Check
export function checkTerraformIsolation(states) {
  const seenKeys = new Set();
  const errors = [];
  for (const s of states) {
    if (!s.remoteEncrypted) errors.push(`${s.env}: enable remote state encryption`);
    if (!s.locking) errors.push(`${s.env}: enable state locking`);
    if (seenKeys.has(s.stateKey)) errors.push(`${s.env}: duplicate state key ${s.stateKey}`);
    seenKeys.add(s.stateKey);
  }
  return { ok: errors.length === 0, errors };
}
