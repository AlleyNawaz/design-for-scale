export function scd2Merge(rows, businessKey, city) {
  const idx = rows.findIndex((r) => r.businessKey === businessKey && r.active);
  if (idx === -1) return [...rows, { sk: rows.length + 1, businessKey, city, active: true }];
  if (rows[idx].city === city) return rows;
  return [...rows.map((r, i) => (i === idx ? { ...r, active: false } : r)), { sk: rows.length + 1, businessKey, city, active: true }];
}
