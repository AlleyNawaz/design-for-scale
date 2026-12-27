import {
  flushReplicaLag,
  resolveConflict,
  writeReplicated,
  type ReplicaState,
} from '@/domain/ds-sim-engines';

export function createReplicaSet(ids = ['L', 'F1', 'F2']): ReplicaState[] {
  return ids.map((id) => ({ id, version: 0, value: '', connected: true, pendingOps: [], lastTimestamp: 0 }));
}

export function writeReplicaSet(replicas: ReplicaState[], value: string, mode: 'sync' | 'async', timestamp: number) {
  return writeReplicated(replicas, replicas[0].id, value, mode, timestamp);
}

export function readReplica(replicas: ReplicaState[], id: string): { value: string; version: number; stale: boolean } {
  const replica = replicas.find((item) => item.id === id) ?? replicas[0];
  const latest = Math.max(...replicas.map((item) => item.version));
  return { value: replica.value, version: replica.version, stale: replica.version < latest || replica.pendingOps.length > 0 };
}

export function catchUpReplica(replica: ReplicaState): number {
  return flushReplicaLag(replica);
}

export function convergeReplicas(replicas: ReplicaState[]): void {
  for (const replica of replicas) {
    replica.connected = true;
    flushReplicaLag(replica);
  }
}

export function resolveReplicaConflict(
  left: { value: string; timestamp: number; version: number },
  right: { value: string; timestamp: number; version: number },
  policy: 'lww' | 'merge-set' | 'highest-version',
): string {
  return resolveConflict(left, right, policy);
}

export function quorumRead(replicas: ReplicaState[], readQuorum: number): { value: string; version: number; contacted: number } {
  const ranked = [...replicas].sort((a, b) => b.version - a.version);
  const contacted = ranked.slice(0, Math.max(1, readQuorum));
  const newest = contacted[0];
  return { value: newest.value, version: newest.version, contacted: contacted.length };
}
