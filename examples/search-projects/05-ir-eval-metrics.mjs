export function computeIrMetrics(relevances) {
  const first = relevances.findIndex((r) => r > 0);
  const mrr = first >= 0 ? 1 / (first + 1) : 0;
  const dcg = (arr) => arr.reduce((s, r, i) => s + (2 ** r - 1) / Math.log2(i + 2), 0);
  const ideal = [...relevances].sort((a, b) => b - a);
  const idcg = dcg(ideal);
  return { mrr: Number(mrr.toFixed(4)), ndcg: Number((idcg ? dcg(relevances) / idcg : 0).toFixed(4)) };
}
