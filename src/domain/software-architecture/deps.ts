import { hasCycle } from './model';

export interface ModuleNode {
  id: string;
  name: string;
}

export interface ModuleEdge {
  from: string;
  to: string;
}

export interface DependencyGraph {
  modules: ModuleNode[];
  edges: ModuleEdge[];
}

export const SAMPLE_MODULES: DependencyGraph = {
  modules: [
    { id: 'api', name: 'API' },
    { id: 'orders', name: 'Orders' },
    { id: 'billing', name: 'Billing' },
    { id: 'shared', name: 'Shared kernel' },
  ],
  edges: [
    { from: 'api', to: 'orders' },
    { from: 'orders', to: 'billing' },
    { from: 'orders', to: 'shared' },
    { from: 'billing', to: 'shared' },
  ],
};

export function addDependency(graph: DependencyGraph, from: string, to: string): DependencyGraph {
  if (from === to) return graph;
  if (!graph.modules.some((item) => item.id === from) || !graph.modules.some((item) => item.id === to)) return graph;
  if (graph.edges.some((edge) => edge.from === from && edge.to === to)) return graph;
  return { modules: graph.modules, edges: [...graph.edges, { from, to }] };
}

export function removeDependency(graph: DependencyGraph, from: string, to: string): DependencyGraph {
  return { modules: graph.modules, edges: graph.edges.filter((edge) => !(edge.from === from && edge.to === to)) };
}

export function analyzeDependencies(graph: DependencyGraph): {
  cycle: string[] | null;
  fanOut: Record<string, number>;
  coupling: 'low' | 'medium' | 'high';
} {
  const fanOut: Record<string, number> = {};
  for (const module of graph.modules) fanOut[module.id] = 0;
  for (const edge of graph.edges) fanOut[edge.from] = (fanOut[edge.from] ?? 0) + 1;
  const cycle = hasCycle(graph.modules.map((item) => item.id), graph.edges);
  const maxFan = Math.max(0, ...Object.values(fanOut));
  const coupling = cycle ? 'high' : maxFan >= 3 ? 'high' : maxFan >= 2 ? 'medium' : 'low';
  return { cycle, fanOut, coupling };
}

export function dependencyDirection(graph: DependencyGraph): string[] {
  return graph.edges.map((edge) => `${edge.from} -> ${edge.to}`);
}
