export type CleanLayer = 'domain' | 'application' | 'adapters' | 'infrastructure';

export const CLEAN_LAYERS: Array<{ id: CleanLayer; name: string; mayDependOn: CleanLayer[] }> = [
  { id: 'domain', name: 'Domain', mayDependOn: [] },
  { id: 'application', name: 'Application', mayDependOn: ['domain'] },
  { id: 'adapters', name: 'Interface adapters', mayDependOn: ['application', 'domain'] },
  { id: 'infrastructure', name: 'Infrastructure', mayDependOn: ['adapters', 'application', 'domain'] },
];

export interface LayerDependency {
  from: CleanLayer;
  to: CleanLayer;
}

export function inspectLayerDependency(edge: LayerDependency): { allowed: boolean; reason: string } {
  const source = CLEAN_LAYERS.find((item) => item.id === edge.from);
  if (!source) return { allowed: false, reason: 'Unknown source layer.' };
  if (edge.from === edge.to) return { allowed: true, reason: 'A layer may use its own types.' };
  if (source.mayDependOn.includes(edge.to)) {
    return { allowed: true, reason: `${source.name} may depend inward on ${edge.to}.` };
  }
  return { allowed: false, reason: `${source.name} must not depend outward on ${edge.to}.` };
}

export const SAMPLE_LAYER_EDGES: LayerDependency[] = [
  { from: 'adapters', to: 'application' },
  { from: 'infrastructure', to: 'domain' },
  { from: 'domain', to: 'infrastructure' },
  { from: 'application', to: 'adapters' },
  { from: 'application', to: 'domain' },
];
