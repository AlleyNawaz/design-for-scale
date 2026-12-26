export function routeToCentroids(query, centroids, nProbe) {
  const dist2 = (x, y) => x.reduce((s, v, i) => s + (v - y[i]) ** 2, 0);
  return centroids
    .map((c, idx) => ({ idx, d: dist2(query, c) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, nProbe)
    .map((x) => x.idx);
}
