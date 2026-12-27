import { evaluateQuorum } from '../sd-sim-engines';

export type ConsistencyMode = 'strong' | 'eventual';

export interface DistributedSimInput {
  nodes: number;
  readQuorum: number;
  writeQuorum: number;
  partition: boolean;
  consistency: ConsistencyMode;
  clockSkewMs: number;
}

export interface DistributedSimResult {
  quorum: ReturnType<typeof evaluateQuorum>;
  writeAccepted: boolean;
  readSeesLatest: boolean;
  availableDuringPartition: boolean;
  election: string;
  notes: string[];
  omitted: string[];
}

export function simulateDistributed(input: DistributedSimInput): DistributedSimResult {
  const quorum = evaluateQuorum(input.nodes, input.readQuorum, input.writeQuorum);
  const majority = Math.floor(input.nodes / 2) + 1;
  const reachable = input.partition ? majority : input.nodes;
  const writeAccepted =
    input.consistency === 'strong'
      ? reachable >= input.writeQuorum
      : reachable >= 1;
  const readSeesLatest =
    input.consistency === 'strong'
      ? quorum.strongOverlap && reachable >= input.readQuorum
      : !input.partition || input.clockSkewMs < 100;
  const availableDuringPartition =
    input.consistency === 'eventual' ? input.partition : reachable >= majority;

  return {
    quorum,
    writeAccepted,
    readSeesLatest: input.consistency === 'eventual' && input.partition ? false : readSeesLatest,
    availableDuringPartition,
    election: input.partition
      ? `The side with at least ${majority} nodes can elect a leader. The minority side cannot.`
      : 'With no partition, a majority vote can elect one leader.',
    notes: [
      input.consistency === 'strong'
        ? 'Strong consistency in this lab requires overlapping read and write quorums and a reachable quorum.'
        : 'Eventual consistency stays available during a partition and can return stale or conflicting values.',
      `Clock skew of ${input.clockSkewMs} ms can reorder events if timestamps are trusted without a logical clock.`,
      'Duplicate messages are possible. Idempotent handlers are the safe response.',
    ],
    omitted: [
      'This is not a Raft implementation. Log replication, term persistence, and membership changes are omitted.',
      'Quorum math is the standard N/R/W overlap rule. It is not a full Dynamo or etcd replica.',
      'Failure detection is simplified to reachable versus unreachable. Phi accrual and gossip are omitted.',
    ],
  };
}
