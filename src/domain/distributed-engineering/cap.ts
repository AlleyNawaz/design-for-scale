import { analyzeQuorum } from '@/domain/ds-sim-engines';
import { clampInt, majorityOf } from './model';

export interface CapPacelcInput {
  nodes: number;
  partition: boolean;
  majorityReachable: number;
  writeQuorum: number;
  readQuorum: number;
  requireLinearizable: boolean;
  preferAvailabilityDuringPartition: boolean;
  healthyPreferLowLatency: boolean;
}

export interface CapPacelcResult {
  capApplies: boolean;
  majority: number;
  canServeLinearizableWrite: boolean;
  canServeAvailableWrite: boolean;
  staleReadPossible: boolean;
  refusedBecauseOfPartition: boolean;
  healthyLatencyTradeoff: string;
  explanation: string;
  notATwoOfThreeChoice: string;
}

export function simulateCapPacelc(input: CapPacelcInput): CapPacelcResult {
  const nodes = clampInt(input.nodes, 1, 9);
  const majority = majorityOf(nodes);
  const reachable = input.partition ? clampInt(input.majorityReachable, 0, nodes) : nodes;
  const quorum = analyzeQuorum(nodes, input.writeQuorum, input.readQuorum, reachable);
  const canServeLinearizableWrite = reachable >= Math.max(input.writeQuorum, majority);
  const canServeAvailableWrite = reachable >= 1;
  const staleReadPossible = !quorum.strongIntersection || (input.partition && reachable < nodes);

  let explanation = '';
  if (!input.partition) {
    explanation = input.healthyPreferLowLatency
      ? 'No partition is present. CAP does not force a choice. The healthy system still trades latency against consistency: a local read is faster and may be stale, while a quorum or leader read waits.'
      : 'No partition is present. CAP does not force a choice. The system can wait for a quorum or leader and still serve every client, at higher latency.';
  } else if (input.requireLinearizable && !input.preferAvailabilityDuringPartition) {
    explanation = canServeLinearizableWrite
      ? 'A partition is present. The reachable majority can still commit a linearizable write. The minority must refuse or wait. Availability for every client is lost.'
      : 'A partition is present and the reachable side is below the write quorum. A linearizable system refuses the write rather than return a conflicting history.';
  } else if (input.preferAvailabilityDuringPartition) {
    explanation = canServeAvailableWrite
      ? 'A partition is present. An available design still answers on the reachable side. Clients can observe stale or conflicting values until the partition heals and replicas reconcile.'
      : 'A partition is present and no replica is reachable, so even an available design cannot answer.';
  } else {
    explanation = 'A partition is present. The design must state whether a request waits for consistency or returns from the reachable replicas.';
  }

  return {
    capApplies: input.partition,
    majority,
    canServeLinearizableWrite,
    canServeAvailableWrite,
    staleReadPossible,
    refusedBecauseOfPartition: input.partition && input.requireLinearizable && !canServeLinearizableWrite,
    healthyLatencyTradeoff: input.healthyPreferLowLatency ? 'EL or lower coordination wait' : 'EC or higher coordination wait',
    explanation,
    notATwoOfThreeChoice:
      'CAP is not a menu that picks any two letters in every state. Partition tolerance is required once the system runs on more than one machine. During a partition, linearizable consistency and full availability cannot both be kept. PACELC adds the healthy-state trade-off between latency and consistency.',
  };
}
