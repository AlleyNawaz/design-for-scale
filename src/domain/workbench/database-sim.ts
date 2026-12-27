export interface DatabaseSimInput {
  writes: number;
  reads: number;
  replicas: number;
  replicationLagMs: number;
  readFromReplica: boolean;
  indexed: boolean;
  connectionLimit: number;
  shards: number;
  isolation: 'read_committed' | 'repeatable_read' | 'serializable';
}

export interface DatabaseSimResult {
  writeCapacity: number;
  readCapacity: number;
  primaryReads: number;
  replicaReads: number;
  staleReads: number;
  rejectedForPool: number;
  queryLatencyMs: number;
  notes: string[];
  assumptions: string[];
}

export function simulateDatabase(input: DatabaseSimInput): DatabaseSimResult {
  const primaryWriteCapacity = 1000;
  const primaryReadCapacity = 1500;
  const replicaReadCapacity = Math.max(0, input.replicas) * 1200;
  const writeCapacity = primaryWriteCapacity * Math.max(1, input.shards);
  const readCapacity = primaryReadCapacity + (input.readFromReplica ? replicaReadCapacity : 0);
  const replicaReads = input.readFromReplica ? Math.min(input.reads, replicaReadCapacity) : 0;
  const primaryReads = input.reads - replicaReads;
  const staleReads = input.readFromReplica && input.replicationLagMs > 0 ? replicaReads : 0;
  const offered = input.reads + input.writes;
  const rejectedForPool = Math.max(0, offered - input.connectionLimit * 20);
  const queryLatencyMs = input.indexed ? 8 : 42;
  const isolationNote =
    input.isolation === 'serializable'
      ? 'Serializable isolation reduces anomalies and can increase aborts under contention.'
      : input.isolation === 'repeatable_read'
        ? 'Repeatable read keeps a stable snapshot for a transaction and can still allow some write skew depending on the engine.'
        : 'Read committed avoids dirty reads and can still see non-repeatable reads.';

  return {
    writeCapacity,
    readCapacity,
    primaryReads,
    replicaReads,
    staleReads,
    rejectedForPool,
    queryLatencyMs,
    notes: [
      'Read replicas increase read capacity. They do not increase write capacity.',
      input.replicationLagMs > 0
        ? `Replica reads can be stale for about ${input.replicationLagMs} ms after a write.`
        : 'Zero lag is an educational simplification. Real replicas usually lag.',
      isolationNote,
      input.shards > 1
        ? 'Sharding splits capacity by key. Cross-shard transactions become harder.'
        : 'A single primary keeps transactions simpler and concentrates write load.',
    ],
    assumptions: [
      'This is a teaching model. It does not run PostgreSQL or any real database.',
      'Capacities are fixed educational constants so learners can compare scenarios.',
    ],
  };
}
