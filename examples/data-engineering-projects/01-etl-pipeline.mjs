export function runEtl(rows) {
  const clean = rows.filter((r) => r.amount >= 0 && r.id != null);
  return [...new Map(clean.map((r) => [r.id, r])).values()];
}
