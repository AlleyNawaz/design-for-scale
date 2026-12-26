export function vectorMetrics(a, b) {
  let dot = 0; let na = 0; let nb = 0; let sq = 0; let abs = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2;
    sq += (a[i] - b[i]) ** 2; abs += Math.abs(a[i] - b[i]);
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return { dot, cosine: Number((denom ? dot / denom : 0).toFixed(4)), euclidean: Number(Math.sqrt(sq).toFixed(4)), manhattan: abs };
}
