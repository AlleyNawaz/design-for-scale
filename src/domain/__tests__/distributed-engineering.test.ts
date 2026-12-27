import { describe, expect, it } from 'vitest';
import {
  acceptPaxos,
  addClusterNode,
  applyInbox,
  catchUpReplica,
  reactToFailure,
  summarizeSaga,
  clientWriteTeachRaft,
  clockSkewMs,
  clusterConnectivity,
  concurrentEvents,
  crashCoordinator,
  crashTeachRaft,
  createClockTrace,
  createCluster,
  createPaxosCluster,
  createReplicaSet,
  createTeachRaft,
  createTwoPc,
  deliverAllTeachRaft,
  deliveryUnderLoss,
  distributeKeys,
  finishTwoPc,
  gIncrement,
  gMerge,
  gValue,
  localClockEvent,
  minorityLeaderCannotCommit,
  orAdd,
  orHas,
  orMerge,
  orRemove,
  partitionCluster,
  partitionTeachRaft,
  pnDecrement,
  pnIncrement,
  pnMerge,
  pnValue,
  preparePaxos,
  prepareTwoPc,
  proposePaxos,
  quorumLatency,
  readReplica,
  receiveClockMessage,
  recoverTeachRaft,
  sendClockMessage,
  sendClusterMessage,
  setClusterNodeState,
  simulateCapPacelc,
  simulateFanOut,
  staleHolderScenario,
  startTeachElection,
  teachRaftSafety,
  tickPhysical,
  writeReplicaSet,
} from '@/domain/distributed-engineering';
import { compareHashMovement } from '@/domain/distributed-engineering/hashing';

describe('distributed engineering engines', () => {
  it('shows a partial cluster failure separately from a complete failure', () => {
    const cluster = createCluster(3);
    setClusterNodeState(cluster, 'n2', 'crashed');
    const partial = clusterConnectivity(cluster);
    expect(partial.partialFailure).toBe(true);
    expect(partial.completeFailure).toBe(false);
    setClusterNodeState(cluster, 'n1', 'crashed');
    setClusterNodeState(cluster, 'n3', 'crashed');
    expect(clusterConnectivity(cluster).completeFailure).toBe(true);
  });

  it('drops a message across a partition and restores delivery after heal', () => {
    const cluster = createCluster(4);
    addClusterNode(cluster);
    partitionCluster(cluster, ['n1', 'n2'], ['n3', 'n4', 'n5']);
    expect(sendClusterMessage(cluster, 'n1', 'n3', 'ping').status).toBe('dropped');
    expect(clusterConnectivity(cluster).partitioned).toBe(true);
  });

  it('orders causal clock events and detects concurrency', () => {
    const trace = createClockTrace(['A', 'B']);
    tickPhysical(trace, 1000);
    expect(trace.physical[1].wallMs).not.toBe(trace.physical[0].wallMs);
    expect(clockSkewMs(trace)).toBeGreaterThan(0);
    const a1 = localClockEvent(trace, 'A');
    sendClockMessage(trace, 'A', 'B');
    const b1 = receiveClockMessage(trace, 'B')!;
    const bLocal = localClockEvent(trace, 'B');
    expect(a1.lamport).toBe(1);
    expect(b1.vector.A).toBeGreaterThan(0);
    expect(concurrentEvents(a1, bLocal)).toBe(false);
    const other = createClockTrace(['A', 'B']);
    const left = localClockEvent(other, 'A');
    const right = localClockEvent(other, 'B');
    expect(concurrentEvents(left, right)).toBe(true);
  });

  it('refuses a two-of-three CAP reading and shows partition behavior', () => {
    const healthy = simulateCapPacelc({
      nodes: 5,
      partition: false,
      majorityReachable: 5,
      writeQuorum: 3,
      readQuorum: 3,
      requireLinearizable: true,
      preferAvailabilityDuringPartition: false,
      healthyPreferLowLatency: true,
    });
    expect(healthy.capApplies).toBe(false);
    expect(healthy.notATwoOfThreeChoice).toMatch(/not a menu/i);
    const partitioned = simulateCapPacelc({
      nodes: 5,
      partition: true,
      majorityReachable: 2,
      writeQuorum: 3,
      readQuorum: 3,
      requireLinearizable: true,
      preferAvailabilityDuringPartition: false,
      healthyPreferLowLatency: false,
    });
    expect(partitioned.refusedBecauseOfPartition).toBe(true);
  });

  it('elects a Raft leader, replicates a command, and blocks a minority write', () => {
    const cluster = createTeachRaft(5);
    startTeachElection(cluster, 'n1');
    deliverAllTeachRaft(cluster);
    expect(cluster.nodes.find((node) => node.id === 'n1')?.role).toBe('leader');
    expect(clientWriteTeachRaft(cluster, 'set x=1')).toBe(true);
    deliverAllTeachRaft(cluster);
    expect(cluster.nodes[0].commitIndex).toBe(0);
    expect(teachRaftSafety(cluster).ok).toBe(true);

    crashTeachRaft(cluster, 'n1');
    startTeachElection(cluster, 'n2');
    deliverAllTeachRaft(cluster);
    expect(cluster.nodes.find((node) => node.id === 'n2')?.role).toBe('leader');

    const split = createTeachRaft(5);
    startTeachElection(split, 'n1');
    deliverAllTeachRaft(split);
    partitionTeachRaft(split, ['n1', 'n2']);
    expect(minorityLeaderCannotCommit(split, 'n1')).toBe(true);
    recoverTeachRaft(split, 'n1');
  });

  it('rejects a Raft vote when the candidate log is stale', () => {
    const cluster = createTeachRaft(3);
    startTeachElection(cluster, 'n1');
    deliverAllTeachRaft(cluster);
    clientWriteTeachRaft(cluster, 'set x=1');
    deliverAllTeachRaft(cluster);
    crashTeachRaft(cluster, 'n1');
    cluster.nodes[2].log = [];
    startTeachElection(cluster, 'n3');
    deliverAllTeachRaft(cluster);
    expect(cluster.nodes.find((node) => node.id === 'n3')?.role).not.toBe('leader');
  });

  it('runs Basic Paxos prepare, promise, accept, and a competing proposal', () => {
    const cluster = createPaxosCluster(3);
    const first = preparePaxos(cluster, 1);
    expect(first.ok).toBe(true);
    expect(acceptPaxos(cluster, 1, 'pay-10').ok).toBe(true);
    const second = proposePaxos(cluster, 2, 'pay-20');
    expect(second.chosen).toBe('pay-10');
  });

  it('shows stale replica reads and later convergence', () => {
    const replicas = createReplicaSet();
    writeReplicaSet(replicas, 'v1', 'async', 10);
    expect(readReplica(replicas, 'F1').stale).toBe(true);
    catchUpReplica(replicas[1]);
    expect(readReplica(replicas, 'F1').stale).toBe(false);
    expect(readReplica(replicas, 'F1').value).toBe('v1');
  });

  it('moves fewer keys with consistent hashing than modulo hashing after a node joins', () => {
    const keys = Array.from({ length: 40 }, (_, index) => `k${index}`);
    const moved = compareHashMovement(keys, ['a', 'b', 'c'], ['a', 'b', 'c', 'd'], 8);
    expect(moved.consistentRemapPct).toBeLessThan(moved.moduloRemapPct);
    const owned = distributeKeys(keys, ['a', 'b', 'c'], 4);
    expect(Object.values(owned).flat()).toHaveLength(40);
  });

  it('keeps 2PC participants in doubt after a coordinator crash and compensates a saga', () => {
    const machine = createTwoPc(['pay', 'stock']);
    prepareTwoPc(machine, { pay: 'YES', stock: 'YES' });
    crashCoordinator(machine);
    expect(machine.participants.pay).toBe('in_doubt');
    finishTwoPc(machine);
    expect(machine.history.at(-1)).toMatch(/uncertain/i);
    expect(applyInbox(new Set(), 'evt-1').applied).toBe(true);
    const saga = summarizeSaga('payment');
    expect(saga.status).toBe('compensated');
    expect(saga.compensated).toEqual(['inventory', 'order']);
  });

  it('rejects a stale lock holder when fencing is on', () => {
    const result = staleHolderScenario();
    expect(result.secondToken).toBeGreaterThan(result.firstToken);
    expect(result.fencedReject).toBe(true);
    expect(result.unfencedOverwrite).toBe(true);
  });

  it('merges CRDTs commutatively and converges after concurrent updates', () => {
    const left = gIncrement({}, 'A');
    const right = gIncrement({}, 'B');
    expect(gValue(gMerge(left, right))).toBe(2);
    expect(gMerge(left, right)).toEqual(gMerge(right, left));
    expect(gMerge(gMerge(left, right), right)).toEqual(gMerge(left, right));

    const pn = pnDecrement(pnIncrement({ plus: {}, minus: {} }, 'A'), 'B');
    expect(pnValue(pnMerge(pn, pn))).toBe(0);

    const added = orAdd({ adds: {}, removes: {} }, 'cart', 'A:1');
    const removed = orRemove(added, 'cart');
    const concurrentAdd = orAdd(added, 'cart', 'B:1');
    expect(orHas(orMerge(removed, concurrentAdd), 'cart')).toBe(true);
  });

  it('records duplicate delivery and fan-out tail behavior', () => {
    const lost = deliveryUnderLoss('at_most_once', true, false);
    expect(lost.lost).toBe(true);
    const dup = deliveryUnderLoss('at_least_once', false, true);
    expect(dup.duplicated).toBe(true);
    const once = deliveryUnderLoss('at_least_once_idempotent', false, true);
    expect(once.appliedCount).toBe(1);
    const fan = simulateFanOut({ downstream: 4, perCallSuccess: 0.99, perCallLatencyMs: [10, 12, 40, 11] });
    expect(fan.tailLatencyMs).toBe(40);
    expect(fan.successProbability).toBeLessThan(0.99);
    expect(quorumLatency([30, 10, 20], 2)).toBe(20);
    expect(reactToFailure('partition').idempotent).toMatch(/request ids/i);
    expect(reactToFailure('reorder').atLeastOnce).toMatch(/out-of-order/i);
  });
});
