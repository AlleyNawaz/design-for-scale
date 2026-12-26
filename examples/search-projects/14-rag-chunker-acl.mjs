export function chunkAndFilter(docs, tenantId, chunkWords = 5, overlap = 1) {
  const step = Math.max(1, chunkWords - overlap);
  const out = [];
  for (const doc of docs.filter((d) => d.tenantId === tenantId)) {
    const words = doc.text.trim().split(/\s+/);
    for (let i = 0; i < words.length; i += step) {
      out.push({ docId: doc.id, tenantId, text: words.slice(i, i + chunkWords).join(' ') });
      if (i + chunkWords >= words.length) break;
    }
  }
  return out;
}
