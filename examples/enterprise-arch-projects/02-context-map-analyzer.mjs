export function analyzeContextMap(edges) {
  const adj = new Map();
  const unguarded = [];
  for (const e of edges) {
    const list = adj.get(e.from) ?? [];
    list.push(e.to);
    adj.set(e.from, list);
    if (e.legacyUpstream && e.pattern !== 'ACL') unguarded.push(`${e.from}->${e.to}`);
  }
  const state = new Map();
  let hasCycle = false;
  function dfs(node) {
    state.set(node, 1);
    for (const next of adj.get(node) ?? []) {
      const s = state.get(next) ?? 0;
      if (s === 1) hasCycle = true;
      else if (s === 0) dfs(next);
    }
    state.set(node, 2);
  }
  for (const node of adj.keys()) {
    if ((state.get(node) ?? 0) === 0) dfs(node);
  }
  return { hasCycle, unguarded };
}
