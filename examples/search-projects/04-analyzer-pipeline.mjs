export function analyzeText(text) {
  const stop = new Set(['the', 'and', 'to', 'of', 'in']);
  return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/)
    .filter((t) => t && !stop.has(t))
    .map((t) => (t.length > 5 && t.endsWith('ing') ? t.slice(0, -3) : t));
}
