function fnv1a(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class ConsistentHashRing {
  constructor(nodes, vnodes = 60) {
    this.ring = [];
    for (const n of nodes) {
      for (let v = 0; v < vnodes; v += 1) {
        this.ring.push({ hash: fnv1a(`${n}#${v}`), node: n });
      }
    }
    this.ring.sort((a, b) => a.hash - b.hash);
  }
  getNode(key) {
    if (this.ring.length === 0) return null;
    const h = fnv1a(key);
    for (const slot of this.ring) {
      if (slot.hash >= h) return slot.node;
    }
    return this.ring[0].node;
  }
}
