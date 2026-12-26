export function buildRevenueMart(lines) {
  const m = new Map();
  for (const l of lines) m.set(l.region, (m.get(l.region) ?? 0) + l.netCents);
  return Object.fromEntries(m);
}
