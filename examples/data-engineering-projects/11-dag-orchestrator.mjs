export function planDag(nodes, edges) {
  const indeg = new Map(nodes.map((n) => [n, 0]));
  const adj = new Map(nodes.map((n) => [n, []]));
  for (const [u, v] of edges) { adj.get(u)?.push(v); indeg.set(v, (indeg.get(v) ?? 0) + 1); }
  const q = nodes.filter((n) => indeg.get(n) === 0);
  const order = [];
  while (q.length) {
    const u = q.shift();
    order.push(u);
    for (const v of adj.get(u)) { indeg.set(v, indeg.get(v) - 1); if (indeg.get(v) === 0) q.push(v); }
  }
  return order.length === nodes.length ? order : null;
}
