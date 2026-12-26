import { describe, expect, it } from 'vitest';
import {
  acquireLease,
  analyzePartitions,
  analyzeQuorum,
  catchUpPartitionFollower,
  compareVectorClocks,
  createLockState,
  createPartitionedLog,
  createRaftCluster,
  flushReplicaLag,
  lamportReceive,
  lamportTick,
  produceToPartition,
  raftAppendCommand,
  raftCheckSafety,
  raftRecoverNode,
  raftStartElection,
  resolveConflict,
  runSaga,
  runTwoPc,
  simulateDelivery,
  simulateRetryStorm,
  vectorReceive,
  vectorTick,
  writeReplicated,
  writeWithFencing,
  type ReplicaState,
} from '../ds-sim-engines';

describe('Step 10 distributed systems simulation engines', () => {
  it('computes network partition components accurately', () => {
    const res = analyzePartitions(['n1', 'n2', 'n3', 'n4'], [
      ['n1', 'n3'], ['n1', 'n4'], ['n2', 'n3'], ['n2', 'n4'],
    ]);
    expect(res.components).toEqual([['n1', 'n2'], ['n3', 'n4']]);
    expect(res.reachablePairs).toBe(2);
    expect(res.totalPairs).toBe(6);
  });

  it('handles quorum intersection, zero available nodes, and split-brain risk', () => {
    const strict = analyzeQuorum(5, 3, 3, 4);
    expect(strict.strongIntersection).toBe(true);
    expect(strict.canWrite).toBe(true);
    expect(strict.splitBrainWriteRisk).toBe(false);

    const zero = analyzeQuorum(5, 3, 3, 0);
    expect(zero.canRead).toBe(false);
    expect(zero.canWrite).toBe(false);

    const split = analyzeQuorum(5, 2, 2, 5);
    expect(split.strongIntersection).toBe(false);
    expect(split.splitBrainWriteRisk).toBe(true);
  });

  it('models async lag, catch-up, and conflict resolution policies', () => {
    const replicas: ReplicaState[] = [
      { id: 'L', version: 0, value: '', connected: true, pendingOps: [], lastTimestamp: 0 },
      { id: 'F1', version: 0, value: '', connected: true, pendingOps: [], lastTimestamp: 0 },
    ];
    const w = writeReplicated(replicas, 'L', 'v1', 'async', 10);
    expect(w.committed).toBe(true);
    expect(w.staleReadRisk).toBe(true);
    expect(replicas[1].value).toBe('');
    expect(flushReplicaLag(replicas[1])).toBe(1);
    expect(replicas[1].value).toBe('v1');

    expect(resolveConflict({ value: 'A', timestamp: 5, version: 2 }, { value: 'B', timestamp: 9, version: 1 }, 'lww')).toBe('B');
    expect(resolveConflict({ value: 'A', timestamp: 5, version: 2 }, { value: 'B', timestamp: 9, version: 1 }, 'highest-version')).toBe('A');
    expect(resolveConflict({ value: 'B', timestamp: 5, version: 1 }, { value: 'A', timestamp: 9, version: 2 }, 'merge-set')).toBe('A + B');
  });

  it('computes Lamport and Vector clocks and detects concurrent events', () => {
    expect(lamportReceive(lamportTick(2), 7)).toBe(8);
    const a1 = vectorTick({}, 'A');
    const b1 = vectorTick({}, 'B');
    expect(compareVectorClocks(a1, b1)).toBe('concurrent');
    const b2 = vectorReceive(b1, a1, 'B');
    expect(compareVectorClocks(a1, b2)).toBe('before');
    expect(compareVectorClocks(b2, a1)).toBe('after');
  });

  it('enforces Raft majority election, leader crash, catch-up, and single leader per term', () => {
    const c = createRaftCluster(5);
    expect(raftStartElection(c, 'n1')).toBe(true);
    expect(raftAppendCommand(c, 'n1', 'set x=1')).toBe(true);
    expect(c.nodes[0].commitIndex).toBe(0);

    // Crash old leader and isolate one follower -> remaining 3 still form majority
    c.nodes[0].alive = false;
    c.nodes[4].isolated = true;
    expect(raftStartElection(c, 'n2')).toBe(true);
    expect(raftAppendCommand(c, 'n2', 'set x=2')).toBe(true);
    // Isolated minority cannot elect a leader
    expect(raftStartElection(c, 'n5')).toBe(false);
    // Recover crashed n1 -> catches up cleanly
    raftRecoverNode(c, 'n1');
    expect(c.nodes[0].log.length).toBe(2);
    expect(raftCheckSafety(c).ok).toBe(true);
  });

  it('rejects stale expired lock writes when fencing tokens are enabled', () => {
    const s = createLockState();
    const t1 = acquireLease(s, 'client-A', 10)!;
    s.now = 12; // client-A pauses past expiry
    const t2 = acquireLease(s, 'client-B', 10)!;
    expect(t2).toBeGreaterThan(t1);
    expect(writeWithFencing(s, 'client-B', t2, 'safe-B', true)).toBe(true);
    expect(writeWithFencing(s, 'client-A', t1, 'stale-A', true)).toBe(false);
    expect(s.storageValue).toBe('safe-B');
    // Without fencing, stale write corrupts storage!
    expect(writeWithFencing(s, 'client-A', t1, 'corrupted-A', false)).toBe(true);
    expect(s.storageValue).toBe('corrupted-A');
  });

  it('models 2PC blocking IN_DOUBT state and Saga reverse compensation', () => {
    const blocked = runTwoPc({ db: 'YES', ledger: 'YES' }, true);
    expect(blocked.phase).toBe('blocked_in_doubt');
    const aborted = runTwoPc({ db: 'YES', ledger: 'NO' }, false);
    expect(aborted.phase).toBe('aborted');

    const saga = runSaga('orchestration', 'shipping');
    expect(saga.status).toBe('compensated');
    expect(saga.compensated).toEqual(['payment', 'inventory', 'order']);
  });

  it('models deterministic retry jitter, delivery semantics, and partitioned log lag', () => {
    const imm = simulateRetryStorm(20, 3, 'immediate', 42);
    const jit = simulateRetryStorm(20, 3, 'full_jitter', 42);
    expect(imm.totalRequests).toBe(80);
    expect(jit.peakWaveRequests).toBeLessThan(imm.peakWaveRequests);

    expect(simulateDelivery('at_most_once', true, false).lost).toBe(true);
    expect(simulateDelivery('at_least_once', false, true).duplicated).toBe(true);
    expect(simulateDelivery('at_least_once_idempotent', false, true).appliedCount).toBe(1);

    const log = createPartitionedLog(3);
    const pid = produceToPartition(log, 'user-7', 'created');
    log.partitions[pid].followerConnected = false;
    produceToPartition(log, 'user-7', 'updated');
    expect(log.partitions[pid].leader.length).toBe(2);
    expect(log.partitions[pid].follower.length).toBe(1);
    log.partitions[pid].followerConnected = true;
    expect(catchUpPartitionFollower(log, pid)).toBe(1);
    expect(log.partitions[pid].follower.length).toBe(2);
  });
});
