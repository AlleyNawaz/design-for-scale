export function chunkWithHeader(header, text, size, overlap) {
  const words = text.trim().split(/\s+/);
  const step = Math.max(1, size - overlap);
  const out = [];
  for (let i = 0; i < words.length; i += step) {
    out.push(`${header}: ${words.slice(i, i + size).join(' ')}`);
    if (i + size >= words.length) break;
  }
  return out;
}
