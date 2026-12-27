export const SOFTWARE_ARCHITECTURE_SIMULATION_LABEL =
  'Educational simulation. This laboratory does not execute learner code on the host, persist a production event store, or report measured architecture metrics.';

export function uniqueIds(values: string[]): boolean {
  return new Set(values).size === values.length;
}

export function hasCycle(nodes: string[], edges: Array<{ from: string; to: string }>): string[] | null {
  const graph = new Map<string, string[]>();
  for (const node of nodes) graph.set(node, []);
  for (const edge of edges) {
    if (!graph.has(edge.from) || !graph.has(edge.to)) continue;
    graph.get(edge.from)?.push(edge.to);
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const stack: string[] = [];

  const walk = (node: string): string[] | null => {
    if (visiting.has(node)) {
      const start = stack.indexOf(node);
      return [...stack.slice(start), node];
    }
    if (visited.has(node)) return null;
    visiting.add(node);
    stack.push(node);
    for (const next of graph.get(node) ?? []) {
      const cycle = walk(next);
      if (cycle) return cycle;
    }
    stack.pop();
    visiting.delete(node);
    visited.add(node);
    return null;
  };

  for (const node of nodes) {
    const cycle = walk(node);
    if (cycle) return cycle;
  }
  return null;
}
