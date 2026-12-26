export function searchAfterPage(rows, cursor, size) {
  const sorted = [...rows].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  const filtered = cursor ? sorted.filter((r) => r.score < cursor.score || (r.score === cursor.score && r.id > cursor.id)) : sorted;
  const page = filtered.slice(0, size);
  const nextCursor = page.length ? { score: page.at(-1).score, id: page.at(-1).id } : null;
  return { page, nextCursor };
}
