export function runFitnessGates(manifest) {
  const failures = [];
  if (manifest.syncHopDepth > 3) failures.push('syncHopDepth exceeds 3');
  if (manifest.sharedDbTables > 0) failures.push('sharedDbTables must be 0');
  if (manifest.sloPct < 99.9) failures.push('sloPct below 99.9%');
  if (!manifest.hasThreatModel) failures.push('missing threat model');
  return { pass: failures.length === 0, failures };
}
