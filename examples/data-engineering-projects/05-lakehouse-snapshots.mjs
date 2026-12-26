export function readSnapshot(snaps, version) {
  return snaps.find((s) => s.version === version) ?? null;
}
