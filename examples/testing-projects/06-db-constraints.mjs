export function validateRow(row, existingIds) { if (!row.id || !row.email) return "NOT_NULL"; if (existingIds.has(row.id)) return "UNIQUE"; return "OK"; }
