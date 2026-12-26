export function bm25Score(tf, docLen, avgDocLen, n, df, k1 = 1.2, b = 0.75) {
  const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
  const denom = tf + k1 * (1 - b + b * (docLen / avgDocLen));
  return Number((idf * ((tf * (k1 + 1)) / denom)).toFixed(4));
}
