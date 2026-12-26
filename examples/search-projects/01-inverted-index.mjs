export function buildInvertedIndex(docs) {
  const stop = new Set(['the', 'and', 'for', 'with']);
  const index = new Map();
  for (const doc of docs) {
    const terms = doc.text.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t && !stop.has(t));
    for (const term of new Set(terms)) {
      if (!index.has(term)) index.set(term, []);
      index.get(term).push(doc.id);
    }
  }
  for (const list of index.values()) list.sort((a, b) => a - b);
  return index;
}
