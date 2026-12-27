import { fnv1aHash, simulateConsistentHashRemap } from '@/domain/lab-engines';

export interface HashRingEntry {
  angle: number;
  node: string;
  vnode: number;
}

export function buildHashRing(nodes: string[], virtualNodes: number): HashRingEntry[] {
  const ring: HashRingEntry[] = [];
  const vnodes = Math.max(1, Math.floor(virtualNodes));
  for (const node of nodes) {
    for (let vnode = 0; vnode < vnodes; vnode += 1) {
      ring.push({ angle: fnv1aHash(`${node}#${vnode}`), node, vnode });
    }
  }
  return ring.sort((a, b) => a.angle - b.angle || a.node.localeCompare(b.node));
}

export function ownerOnRing(ring: HashRingEntry[], key: string): string {
  if (ring.length === 0) return 'none';
  const angle = fnv1aHash(key);
  const hit = ring.find((entry) => entry.angle >= angle);
  return (hit ?? ring[0]).node;
}

export function distributeKeys(keys: string[], nodes: string[], virtualNodes: number): Record<string, string[]> {
  const ring = buildHashRing(nodes, virtualNodes);
  const owned: Record<string, string[]> = Object.fromEntries(nodes.map((node) => [node, []]));
  for (const key of keys) {
    const owner = ownerOnRing(ring, key);
    if (owned[owner]) owned[owner].push(key);
  }
  return owned;
}

export function compareHashMovement(keys: string[], before: string[], after: string[], virtualNodes: number) {
  return simulateConsistentHashRemap(keys, before, after, virtualNodes);
}

export function moduloOwner(key: string, nodes: string[]): string {
  if (nodes.length === 0) return 'none';
  return nodes[fnv1aHash(key) % nodes.length];
}
