export function wapGate(rows, ageMin, slaMin) {
  const ids = rows.map((r) => r.id);
  const ok = ageMin <= slaMin && !ids.includes(null) && new Set(ids).size === ids.length && rows.every((r) => r.amount >= 0);
  return { publish: ok };
}
