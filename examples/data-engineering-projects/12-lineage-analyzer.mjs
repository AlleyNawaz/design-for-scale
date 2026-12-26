export function findDownstream(edges, start) {
  const seen = new Set();
  const stack = [start];
  while (stack.length) {
    const cur = stack.pop();
    for (const [u, v] of edges) if (u === cur && !seen.has(v)) { seen.add(v); stack.push(v); }
  }
  return [...seen].sort();
}
