export function passesDq(rows) { const ids = new Set(rows.map((r) => r.id)); return ids.size === rows.length && rows.every((r) => r.amount >= 0); }
