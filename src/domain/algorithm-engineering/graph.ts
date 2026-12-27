import { ALGORITHM_LIMITS, ALGORITHM_SIMULATION_LABEL } from './model';

export interface GraphEdge {
  from: number;
  to: number;
  weight: number;
}

export interface TeachingGraph {
  nodeCount: number;
  directed: boolean;
  edges: GraphEdge[];
}

export interface GraphStep {
  note: string;
  visited: number[];
  distances: Array<number | null>;
  predecessors: Array<number | null>;
}

export interface GraphRun {
  label: string;
  ok: boolean;
  reason?: string;
  order: number[];
  distances: Array<number | null>;
  predecessors: Array<number | null>;
  steps: GraphStep[];
  result?: number | number[] | null;
}

function assertGraph(graph: TeachingGraph): void {
  if (graph.nodeCount < 1 || graph.nodeCount > ALGORITHM_LIMITS.maxGraphNodes) {
    throw new Error(`Graphs accept 1 to ${ALGORITHM_LIMITS.maxGraphNodes} nodes.`);
  }
  for (const edge of graph.edges) {
    if (edge.from < 0 || edge.to < 0 || edge.from >= graph.nodeCount || edge.to >= graph.nodeCount) {
      throw new Error('Edge endpoints must be valid node ids.');
    }
    if (!Number.isFinite(edge.weight)) throw new Error('Edge weights must be finite numbers.');
  }
}

export function parseGraphEdges(raw: string, nodeCount: number): GraphEdge[] {
  if (nodeCount < 1 || nodeCount > ALGORITHM_LIMITS.maxGraphNodes) {
    throw new Error(`Graphs accept 1 to ${ALGORITHM_LIMITS.maxGraphNodes} nodes.`);
  }
  const parts = raw.split(',').map((part) => part.trim()).filter(Boolean);
  if (parts.length > ALGORITHM_LIMITS.maxGraphNodes * 4) {
    throw new Error('Too many edges for the teaching graph.');
  }
  return parts.map((part) => {
    const match = part.match(/^(\d+)\s*-\s*(\d+)\s*:\s*(-?\d+(?:\.\d+)?)$/);
    if (!match) throw new Error('Enter edges as from-to:weight, separated by commas.');
    const from = Number(match[1]);
    const to = Number(match[2]);
    const weight = Number(match[3]);
    if (from >= nodeCount || to >= nodeCount) throw new Error('Edge endpoints must be valid node ids.');
    if (!Number.isFinite(weight)) throw new Error('Edge weights must be finite numbers.');
    return { from, to, weight };
  });
}

export function adjacency(graph: TeachingGraph): GraphEdge[][] {
  assertGraph(graph);
  const list = Array.from({ length: graph.nodeCount }, () => [] as GraphEdge[]);
  for (const edge of graph.edges) {
    list[edge.from].push(edge);
    if (!graph.directed) list[edge.to].push({ from: edge.to, to: edge.from, weight: edge.weight });
  }
  return list;
}

function emptyDistances(n: number): Array<number | null> {
  return Array.from({ length: n }, () => null);
}

function snapshot(note: string, visited: Set<number>, distances: Array<number | null>, predecessors: Array<number | null>): GraphStep {
  return {
    note,
    visited: [...visited],
    distances: [...distances],
    predecessors: [...predecessors],
  };
}

export function bfs(graph: TeachingGraph, start: number): GraphRun {
  const list = adjacency(graph);
  if (start < 0 || start >= graph.nodeCount) throw new Error('Start node is out of range.');
  const visited = new Set<number>([start]);
  const distances = emptyDistances(graph.nodeCount);
  const predecessors = emptyDistances(graph.nodeCount);
  distances[start] = 0;
  const queue = [start];
  const order: number[] = [];
  const steps: GraphStep[] = [snapshot(`Start BFS at ${start}.`, visited, distances, predecessors)];
  while (queue.length > 0) {
    const node = queue.shift() as number;
    order.push(node);
    for (const edge of list[node]) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        distances[edge.to] = (distances[node] ?? 0) + 1;
        predecessors[edge.to] = node;
        queue.push(edge.to);
        steps.push(snapshot(`Visit ${edge.to} from ${node}.`, visited, distances, predecessors));
      }
    }
  }
  return { label: ALGORITHM_SIMULATION_LABEL, ok: true, order, distances, predecessors, steps };
}

export function dfs(graph: TeachingGraph, start: number): GraphRun {
  const list = adjacency(graph);
  if (start < 0 || start >= graph.nodeCount) throw new Error('Start node is out of range.');
  const visited = new Set<number>();
  const distances = emptyDistances(graph.nodeCount);
  const predecessors = emptyDistances(graph.nodeCount);
  const order: number[] = [];
  const steps: GraphStep[] = [];
  const walk = (node: number, depth: number) => {
    visited.add(node);
    distances[node] = depth;
    order.push(node);
    steps.push(snapshot(`Enter ${node}.`, visited, distances, predecessors));
    for (const edge of list[node]) {
      if (!visited.has(edge.to)) {
        predecessors[edge.to] = node;
        walk(edge.to, depth + 1);
      }
    }
  };
  walk(start, 0);
  return { label: ALGORITHM_SIMULATION_LABEL, ok: true, order, distances, predecessors, steps };
}

export function hasDirectedCycle(graph: TeachingGraph): boolean {
  if (!graph.directed) throw new Error('Directed cycle detection requires a directed graph.');
  const list = adjacency(graph);
  const state = Array.from({ length: graph.nodeCount }, () => 0);
  const visit = (node: number): boolean => {
    state[node] = 1;
    for (const edge of list[node]) {
      if (state[edge.to] === 1) return true;
      if (state[edge.to] === 0 && visit(edge.to)) return true;
    }
    state[node] = 2;
    return false;
  };
  for (let i = 0; i < graph.nodeCount; i += 1) {
    if (state[i] === 0 && visit(i)) return true;
  }
  return false;
}

export function topologicalSort(graph: TeachingGraph): GraphRun {
  if (!graph.directed) {
    return {
      label: ALGORITHM_SIMULATION_LABEL,
      ok: false,
      reason: 'Topological order requires a directed acyclic graph.',
      order: [],
      distances: emptyDistances(graph.nodeCount),
      predecessors: emptyDistances(graph.nodeCount),
      steps: [],
    };
  }
  const list = adjacency(graph);
  const indegree = Array.from({ length: graph.nodeCount }, () => 0);
  for (const edge of graph.edges) indegree[edge.to] += 1;
  const queue = indegree.map((value, index) => (value === 0 ? index : -1)).filter((index) => index >= 0);
  const order: number[] = [];
  const steps: GraphStep[] = [];
  while (queue.length > 0) {
    const node = queue.shift() as number;
    order.push(node);
    steps.push(snapshot(`Take ${node}.`, new Set(order), emptyDistances(graph.nodeCount), emptyDistances(graph.nodeCount)));
    for (const edge of list[node]) {
      indegree[edge.to] -= 1;
      if (indegree[edge.to] === 0) queue.push(edge.to);
    }
  }
  if (order.length !== graph.nodeCount) {
    return {
      label: ALGORITHM_SIMULATION_LABEL,
      ok: false,
      reason: 'The graph has a directed cycle, so no topological order exists.',
      order,
      distances: emptyDistances(graph.nodeCount),
      predecessors: emptyDistances(graph.nodeCount),
      steps,
    };
  }
  return {
    label: ALGORITHM_SIMULATION_LABEL,
    ok: true,
    order,
    distances: emptyDistances(graph.nodeCount),
    predecessors: emptyDistances(graph.nodeCount),
    steps,
  };
}

export function dijkstra(graph: TeachingGraph, start: number): GraphRun {
  assertGraph(graph);
  if (graph.edges.some((edge) => edge.weight < 0)) {
    return {
      label: ALGORITHM_SIMULATION_LABEL,
      ok: false,
      reason: 'Dijkstra requires non-negative edge weights. Use Bellman-Ford when a negative weight is present.',
      order: [],
      distances: emptyDistances(graph.nodeCount),
      predecessors: emptyDistances(graph.nodeCount),
      steps: [],
    };
  }
  if (start < 0 || start >= graph.nodeCount) throw new Error('Start node is out of range.');
  const list = adjacency(graph);
  const distances = emptyDistances(graph.nodeCount);
  const predecessors = emptyDistances(graph.nodeCount);
  const visited = new Set<number>();
  distances[start] = 0;
  const steps: GraphStep[] = [snapshot(`Start Dijkstra at ${start}.`, visited, distances, predecessors)];
  const order: number[] = [];
  for (let iter = 0; iter < graph.nodeCount; iter += 1) {
    let best = -1;
    for (let node = 0; node < graph.nodeCount; node += 1) {
      if (visited.has(node) || distances[node] === null) continue;
      if (best === -1 || (distances[node] as number) < (distances[best] as number)) best = node;
    }
    if (best === -1) break;
    visited.add(best);
    order.push(best);
    for (const edge of list[best]) {
      const next = (distances[best] as number) + edge.weight;
      if (distances[edge.to] === null || next < (distances[edge.to] as number)) {
        distances[edge.to] = next;
        predecessors[edge.to] = best;
        steps.push(snapshot(`Relax ${best} -> ${edge.to} to ${next}.`, visited, distances, predecessors));
      }
    }
  }
  return { label: ALGORITHM_SIMULATION_LABEL, ok: true, order, distances, predecessors, steps };
}

export function bellmanFord(graph: TeachingGraph, start: number): GraphRun {
  assertGraph(graph);
  if (start < 0 || start >= graph.nodeCount) throw new Error('Start node is out of range.');
  const distances = emptyDistances(graph.nodeCount);
  const predecessors = emptyDistances(graph.nodeCount);
  distances[start] = 0;
  const steps: GraphStep[] = [snapshot(`Start Bellman-Ford at ${start}.`, new Set([start]), distances, predecessors)];
  const directedEdges = graph.directed
    ? graph.edges
    : graph.edges.flatMap((edge) => [edge, { from: edge.to, to: edge.from, weight: edge.weight }]);
  for (let i = 1; i < graph.nodeCount; i += 1) {
    let changed = false;
    for (const edge of directedEdges) {
      if (distances[edge.from] === null) continue;
      const next = (distances[edge.from] as number) + edge.weight;
      if (distances[edge.to] === null || next < (distances[edge.to] as number)) {
        distances[edge.to] = next;
        predecessors[edge.to] = edge.from;
        changed = true;
        steps.push(snapshot(`Relax ${edge.from} -> ${edge.to} to ${next}.`, new Set(), distances, predecessors));
      }
    }
    if (!changed) break;
  }
  for (const edge of directedEdges) {
    if (distances[edge.from] === null) continue;
    const next = (distances[edge.from] as number) + edge.weight;
    if (distances[edge.to] === null || next < (distances[edge.to] as number)) {
      return {
        label: ALGORITHM_SIMULATION_LABEL,
        ok: false,
        reason: 'A negative cycle is reachable from the start node.',
        order: [],
        distances,
        predecessors,
        steps,
      };
    }
  }
  return { label: ALGORITHM_SIMULATION_LABEL, ok: true, order: [], distances, predecessors, steps };
}

export function reconstructPath(predecessors: Array<number | null>, start: number, goal: number): number[] | null {
  if (goal === start) return [start];
  if (predecessors[goal] === null) return null;
  const path = [goal];
  let current = goal;
  const seen = new Set<number>([goal]);
  while (current !== start) {
    const prev = predecessors[current];
    if (prev === null || seen.has(prev)) return null;
    path.push(prev);
    seen.add(prev);
    current = prev;
  }
  return path.reverse();
}

export function kruskal(graph: TeachingGraph): GraphRun {
  if (graph.directed) {
    return {
      label: ALGORITHM_SIMULATION_LABEL,
      ok: false,
      reason: 'This Kruskal teaching model expects an undirected graph.',
      order: [],
      distances: emptyDistances(graph.nodeCount),
      predecessors: emptyDistances(graph.nodeCount),
      steps: [],
    };
  }
  assertGraph(graph);
  const parent = Array.from({ length: graph.nodeCount }, (_, i) => i);
  const rank = Array.from({ length: graph.nodeCount }, () => 0);
  const find = (x: number): number => {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  };
  const edges = [...graph.edges].sort((a, b) => a.weight - b.weight || a.from - b.from || a.to - b.to);
  const chosen: GraphEdge[] = [];
  const steps: GraphStep[] = [];
  let total = 0;
  for (const edge of edges) {
    const a = find(edge.from);
    const b = find(edge.to);
    if (a === b) {
      steps.push(snapshot(`Skip ${edge.from}-${edge.to}; it would form a cycle.`, new Set(), emptyDistances(graph.nodeCount), emptyDistances(graph.nodeCount)));
      continue;
    }
    if (rank[a] < rank[b]) parent[a] = b;
    else if (rank[a] > rank[b]) parent[b] = a;
    else {
      parent[b] = a;
      rank[a] += 1;
    }
    chosen.push(edge);
    total += edge.weight;
    steps.push(snapshot(`Take ${edge.from}-${edge.to} weight ${edge.weight}.`, new Set(), emptyDistances(graph.nodeCount), emptyDistances(graph.nodeCount)));
  }
  const roots = new Set(parent.map((_, index) => find(index)));
  if (roots.size !== 1) {
    return {
      label: ALGORITHM_SIMULATION_LABEL,
      ok: false,
      reason: 'The graph is disconnected, so it has a forest rather than one spanning tree.',
      order: chosen.map((edge) => edge.from),
      distances: emptyDistances(graph.nodeCount),
      predecessors: emptyDistances(graph.nodeCount),
      steps,
      result: total,
    };
  }
  return {
    label: ALGORITHM_SIMULATION_LABEL,
    ok: true,
    order: chosen.flatMap((edge) => [edge.from, edge.to]),
    distances: emptyDistances(graph.nodeCount),
    predecessors: emptyDistances(graph.nodeCount),
    steps,
    result: total,
  };
}

export function prim(graph: TeachingGraph, start = 0): GraphRun {
  if (graph.directed) {
    return {
      label: ALGORITHM_SIMULATION_LABEL,
      ok: false,
      reason: 'This Prim teaching model expects an undirected graph.',
      order: [],
      distances: emptyDistances(graph.nodeCount),
      predecessors: emptyDistances(graph.nodeCount),
      steps: [],
    };
  }
  const list = adjacency(graph);
  if (start < 0 || start >= graph.nodeCount) throw new Error('Start node is out of range.');
  const inTree = new Set<number>([start]);
  const steps: GraphStep[] = [snapshot(`Start Prim at ${start}.`, inTree, emptyDistances(graph.nodeCount), emptyDistances(graph.nodeCount))];
  let total = 0;
  while (inTree.size < graph.nodeCount) {
    let best: GraphEdge | null = null;
    for (const node of inTree) {
      for (const edge of list[node]) {
        if (inTree.has(edge.to)) continue;
        if (!best || edge.weight < best.weight || (edge.weight === best.weight && edge.to < best.to)) best = edge;
      }
    }
    if (!best) {
      return {
        label: ALGORITHM_SIMULATION_LABEL,
        ok: false,
        reason: 'The graph is disconnected, so Prim cannot grow one spanning tree.',
        order: [...inTree],
        distances: emptyDistances(graph.nodeCount),
        predecessors: emptyDistances(graph.nodeCount),
        steps,
        result: total,
      };
    }
    inTree.add(best.to);
    total += best.weight;
    steps.push(snapshot(`Add ${best.from}-${best.to} weight ${best.weight}.`, inTree, emptyDistances(graph.nodeCount), emptyDistances(graph.nodeCount)));
  }
  return {
    label: ALGORITHM_SIMULATION_LABEL,
    ok: true,
    order: [...inTree],
    distances: emptyDistances(graph.nodeCount),
    predecessors: emptyDistances(graph.nodeCount),
    steps,
    result: total,
  };
}
