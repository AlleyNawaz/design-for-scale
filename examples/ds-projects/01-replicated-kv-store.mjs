// Project 01: Simplified Replicated Key-Value Store (leader + replicas, lag, recovery)
export class ReplicatedKVStore {
  constructor(replicaIds = ['r1', 'r2'], mode = 'async') {
    this.mode = mode;
    this.leader = { id: 'leader', version: 0, data: new Map(), alive: true };
    this.replicas = replicaIds.map((id) => ({
      id,
      version: 0,
      data: new Map(),
      alive: true,
      queue: [],
    }));
  }

  write(key, value) {
    if (!this.leader.alive) throw new Error('leader unavailable');
    const version = this.leader.version + 1;
    const aliveReplicas = this.replicas.filter((r) => r.alive);
    const needed = Math.floor((this.replicas.length + 1) / 2); // majority including leader
    if (this.mode === 'sync' && aliveReplicas.length < needed) {
      throw new Error('sync quorum unavailable');
    }
    this.leader.version = version;
    this.leader.data.set(key, { value, version });
    for (const r of this.replicas) {
      const entry = { key, value, version };
      if (this.mode === 'sync' && r.alive) {
        r.data.set(key, { value, version });
        r.version = version;
      } else {
        r.queue.push(entry);
      }
    }
    return version;
  }

  flush(replicaId) {
    const r = this.replicas.find((x) => x.id === replicaId);
    if (!r || !r.alive) return 0;
    const count = r.queue.length;
    for (const e of r.queue) {
      const cur = r.data.get(e.key);
      if (!cur || e.version >= cur.version) r.data.set(e.key, { value: e.value, version: e.version });
      if (e.version > r.version) r.version = e.version;
    }
    r.queue = [];
    return count;
  }

  read(nodeId, key) {
    const node = nodeId === 'leader' ? this.leader : this.replicas.find((x) => x.id === nodeId);
    if (!node || !node.alive) throw new Error('node unavailable');
    return node.data.get(key) ?? null;
  }
}
