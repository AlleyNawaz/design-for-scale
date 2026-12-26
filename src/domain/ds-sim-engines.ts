/**
 * Pure, deterministic simulation engines for Step 10 Distributed Systems Labs.
 * Kept strictly separate from React UI so core invariants can be unit-tested.
 *
 * NOTE: These are simplified teaching models. Production systems add disk fsync,
 * WAL checksums, membership reconfiguration, log compaction, TLS, and Byzantine defenses.
 */

export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/* -------------------------------------------------------------------------- */
/* 1. Network Partition & Connectivity Matrix                                 */
/* -------------------------------------------------------------------------- */

export interface PartitionAnalysis {
  components: string[][];
  reachablePairs: number;
  totalPairs: number;
}

export function analyzePartitions(
  nodes: string[],
  blockedEdges: Array<[string, string]>,
): PartitionAnalysis {
  const blocked = new Set<string>();
  for (const [a, b] of blockedEdges) {
    blocked.add(`${a}|${b}`);
    blocked.add(`${b}|${a}`);
  }
  const visited = new Set<string>();
  const components: string[][] = [];

  for (const start of nodes) {
    if (visited.has(start)) continue;
    const comp: string[] = [];
    const queue = [start];
    visited.add(start);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      comp.push(cur);
      for (const nxt of nodes) {
        if (!visited.has(nxt) && !blocked.has(`${cur}|${nxt}`)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    components.push(comp.sort());
  }

  const totalPairs = (nodes.length * (nodes.length - 1)) / 2;
  const reachablePairs = components.reduce((acc, c) => acc + (c.length * (c.length - 1)) / 2, 0);
  return { components, reachablePairs, totalPairs };
}

/* -------------------------------------------------------------------------- */
/* 2. Quorum Calculator                                                       */
/* -------------------------------------------------------------------------- */

export interface QuorumAnalysis {
  n: number;
  w: number;
  r: number;
  available: number;
  strongIntersection: boolean;
  canWrite: boolean;
  canRead: boolean;
  writeFailuresTolerated: number;
  readFailuresTolerated: number;
  splitBrainWriteRisk: boolean;
  explanation: string;
}

export function analyzeQuorum(n: number, w: number, r: number, available: number): QuorumAnalysis {
  const safeN = Math.max(1, Math.floor(n));
  const safeW = Math.min(safeN, Math.max(1, Math.floor(w)));
  const safeR = Math.min(safeN, Math.max(1, Math.floor(r)));
  const safeAvail = Math.min(safeN, Math.max(0, Math.floor(available)));
  const strongIntersection = safeR + safeW > safeN;
  const canWrite = safeAvail >= safeW;
  const canRead = safeAvail >= safeR;
  const splitBrainWriteRisk = safeW * 2 <= safeN;

  let explanation = '';
  if (safeAvail === 0) {
    explanation = 'All replicas are unavailable: neither reads nor writes can succeed.';
  } else if (!canWrite && !canRead) {
    explanation = `Only ${safeAvail} replica(s) reachable, below W=${safeW} and R=${safeR}. Both reads and writes block.`;
  } else if (!canWrite) {
    explanation = `Writes require W=${safeW} replicas but only ${safeAvail} are reachable. System rejects writes to preserve safety.`;
  } else if (!strongIntersection) {
    explanation = `R+W=${safeR + safeW} <= N=${safeN}: a read quorum can miss the latest write and return stale data.`;
  } else if (splitBrainWriteRisk) {
    explanation = `W=${safeW} allows two disjoint partitions to each satisfy W concurrently (split-brain write risk).`;
  } else {
    explanation = `R+W=${safeR + safeW} > N=${safeN} guarantees read/write overlap; writes tolerate up to ${safeN - safeW} failures.`;
  }

  return {
    n: safeN,
    w: safeW,
    r: safeR,
    available: safeAvail,
    strongIntersection,
    canWrite,
    canRead,
    writeFailuresTolerated: safeN - safeW,
    readFailuresTolerated: safeN - safeR,
    splitBrainWriteRisk,
    explanation,
  };
}

/* -------------------------------------------------------------------------- */
/* 3. Replication & Lag / Split-Brain Conflict Resolution                     */
/* -------------------------------------------------------------------------- */

export interface ReplicaState {
  id: string;
  version: number;
  value: string;
  connected: boolean;
  pendingOps: Array<{ version: number; value: string; source: string; timestamp: number }>;
  lastTimestamp: number;
}

export interface ReplicationResult {
  committed: boolean;
  staleReadRisk: boolean;
  note: string;
}

export function writeReplicated(
  replicas: ReplicaState[],
  leaderId: string,
  value: string,
  mode: 'sync' | 'async',
  timestamp: number,
): ReplicationResult {
  const leader = replicas.find((r) => r.id === leaderId);
  if (!leader || !leader.connected) {
    return { committed: false, staleReadRisk: false, note: 'Leader is unreachable.' };
  }
  const nextVer = Math.max(...replicas.map((r) => r.version), 0) + 1;
  const followers = replicas.filter((r) => r.id !== leaderId);
  const connectedFollowers = followers.filter((f) => f.connected);

  if (mode === 'sync' && connectedFollowers.length < Math.ceil(replicas.length / 2) - 1) {
    return {
      committed: false,
      staleReadRisk: false,
      note: 'Sync quorum unavailable: write aborted rather than risking data loss.',
    };
  }

  leader.version = nextVer;
  leader.value = value;
  leader.lastTimestamp = timestamp;

  for (const f of followers) {
    if (mode === 'sync' && f.connected) {
      f.version = nextVer;
      f.value = value;
      f.lastTimestamp = timestamp;
    } else {
      f.pendingOps.push({ version: nextVer, value, source: leaderId, timestamp });
    }
  }

  return {
    committed: true,
    staleReadRisk: mode === 'async' || connectedFollowers.length < followers.length,
    note:
      mode === 'sync'
        ? `Committed v${nextVer} synchronously across reachable majority.`
        : `Committed v${nextVer} on leader; followers lag until catch-up flush.`,
  };
}

export function flushReplicaLag(replica: ReplicaState): number {
  if (!replica.connected) return 0;
  const applied = replica.pendingOps.length;
  for (const op of replica.pendingOps) {
    if (op.version >= replica.version) {
      replica.version = op.version;
      replica.value = op.value;
      replica.lastTimestamp = op.timestamp;
    }
  }
  replica.pendingOps = [];
  return applied;
}

export function resolveConflict(
  a: { value: string; timestamp: number; version: number },
  b: { value: string; timestamp: number; version: number },
  policy: 'lww' | 'merge-set' | 'highest-version',
): string {
  if (policy === 'lww') {
    return b.timestamp >= a.timestamp ? b.value : a.value;
  }
  if (policy === 'highest-version') {
    return b.version >= a.version ? b.value : a.value;
  }
  const items = Array.from(new Set([a.value, b.value].filter(Boolean))).sort();
  return items.join(' + ');
}

/* -------------------------------------------------------------------------- */
/* 4. Lamport & Vector Clocks                                                 */
/* -------------------------------------------------------------------------- */

export type VectorClock = Record<string, number>;
export type CausalRelation = 'equal' | 'before' | 'after' | 'concurrent';

export function lamportTick(current: number): number {
  return current + 1;
}

export function lamportReceive(local: number, incoming: number): number {
  return Math.max(local, incoming) + 1;
}

export function vectorTick(clock: VectorClock, nodeId: string): VectorClock {
  return { ...clock, [nodeId]: (clock[nodeId] ?? 0) + 1 };
}

export function vectorReceive(local: VectorClock, incoming: VectorClock, nodeId: string): VectorClock {
  const keys = new Set([...Object.keys(local), ...Object.keys(incoming), nodeId]);
  const merged: VectorClock = {};
  for (const k of keys) {
    merged[k] = Math.max(local[k] ?? 0, incoming[k] ?? 0);
  }
  merged[nodeId] = (merged[nodeId] ?? 0) + 1;
  return merged;
}

export function compareVectorClocks(a: VectorClock, b: VectorClock): CausalRelation {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let aLess = false;
  let bLess = false;
  for (const k of keys) {
    const va = a[k] ?? 0;
    const vb = b[k] ?? 0;
    if (va < vb) aLess = true;
    if (va > vb) bLess = true;
  }
  if (!aLess && !bLess) return 'equal';
  if (aLess && !bLess) return 'before';
  if (bLess && !aLess) return 'after';
  return 'concurrent';
}

/* -------------------------------------------------------------------------- */
/* 5. Simplified Raft Consensus State Machine (Teaching Model)                */
/* -------------------------------------------------------------------------- */

export type RaftRole = 'follower' | 'candidate' | 'leader';

export interface RaftLogEntry {
  term: number;
  command: string;
}

export interface RaftNode {
  id: string;
  role: RaftRole;
  term: number;
  votedFor: string | null;
  log: RaftLogEntry[];
  commitIndex: number;
  alive: boolean;
  isolated: boolean;
}

export interface RaftCluster {
  nodes: RaftNode[];
  leadersByTerm: Record<number, string[]>;
  history: string[];
}

export function createRaftCluster(count = 5): RaftCluster {
  const nodes: RaftNode[] = Array.from({ length: count }, (_, i) => ({
    id: `n${i + 1}`,
    role: 'follower',
    term: 0,
    votedFor: null,
    log: [],
    commitIndex: -1,
    alive: true,
    isolated: false,
  }));
  return { nodes, leadersByTerm: {}, history: ['Initialized cluster with all followers at term 0.'] };
}

function raftReachable(a: RaftNode, b: RaftNode): boolean {
  if (!a.alive || !b.alive) return false;
  return a.isolated === b.isolated;
}

export function raftStartElection(cluster: RaftCluster, candidateId: string): boolean {
  const cand = cluster.nodes.find((n) => n.id === candidateId);
  if (!cand || !cand.alive) return false;

  cand.term += 1;
  cand.role = 'candidate';
  cand.votedFor = cand.id;
  let votes = 1;

  for (const peer of cluster.nodes) {
    if (peer.id === cand.id || !raftReachable(cand, peer)) continue;
    const peerLastIdx = peer.log.length - 1;
    const peerLastTerm = peerLastIdx >= 0 ? peer.log[peerLastIdx].term : 0;
    const candLastIdx = cand.log.length - 1;
    const candLastTerm = candLastIdx >= 0 ? cand.log[candLastIdx].term : 0;
    const upToDate =
      candLastTerm > peerLastTerm || (candLastTerm === peerLastTerm && candLastIdx >= peerLastIdx);

    if (peer.term < cand.term && upToDate) {
      peer.term = cand.term;
      peer.role = 'follower';
      peer.votedFor = cand.id;
      votes += 1;
    }
  }

  const majority = Math.floor(cluster.nodes.length / 2) + 1;
  if (votes >= majority) {
    cand.role = 'leader';
    const seen = cluster.leadersByTerm[cand.term] ?? [];
    if (!seen.includes(cand.id)) {
      cluster.leadersByTerm[cand.term] = [...seen, cand.id];
    }
    cluster.history.push(`Term ${cand.term}: ${cand.id} elected leader with ${votes}/${cluster.nodes.length} votes.`);
    return true;
  }

  cluster.history.push(`Term ${cand.term}: ${cand.id} got ${votes}/${cluster.nodes.length} votes (no majority).`);
  return false;
}

export function raftAppendCommand(cluster: RaftCluster, leaderId: string, command: string): boolean {
  const leader = cluster.nodes.find((n) => n.id === leaderId);
  if (!leader || !leader.alive || leader.role !== 'leader') return false;

  const entry: RaftLogEntry = { term: leader.term, command };
  leader.log.push(entry);
  let acks = 1;
  const idx = leader.log.length - 1;

  for (const peer of cluster.nodes) {
    if (peer.id === leader.id || !raftReachable(leader, peer)) continue;
    if (peer.term <= leader.term) {
      peer.term = leader.term;
      peer.role = 'follower';
      peer.log = leader.log.map((e) => ({ ...e }));
      acks += 1;
    }
  }

  const majority = Math.floor(cluster.nodes.length / 2) + 1;
  if (acks >= majority) {
    leader.commitIndex = idx;
    for (const peer of cluster.nodes) {
      if (peer.id !== leader.id && raftReachable(leader, peer) && peer.log.length > idx) {
        peer.commitIndex = idx;
      }
    }
    cluster.history.push(`Term ${leader.term}: committed "${command}" at index ${idx} (${acks}/${cluster.nodes.length} acks).`);
    return true;
  }

  cluster.history.push(`Term ${leader.term}: "${command}" appended on ${leader.id} only (uncommitted, ${acks}/${cluster.nodes.length} acks).`);
  return false;
}

export function raftCheckSafety(cluster: RaftCluster): { ok: boolean; violation?: string } {
  for (const [term, leaders] of Object.entries(cluster.leadersByTerm)) {
    if (leaders.length > 1) {
      return { ok: false, violation: `Multiple leaders in term ${term}: ${leaders.join(', ')}` };
    }
  }
  return { ok: true };
}

export function raftRecoverNode(cluster: RaftCluster, nodeId: string): void {
  const node = cluster.nodes.find((n) => n.id === nodeId);
  if (!node) return;
  node.alive = true;
  node.isolated = false;
  const leader = cluster.nodes
    .filter((n) => n.alive && !n.isolated && n.role === 'leader')
    .sort((a, b) => b.term - a.term)[0];
  if (leader && leader.term >= node.term) {
    node.term = leader.term;
    node.role = 'follower';
    node.votedFor = null;
    node.log = leader.log.map((e) => ({ ...e }));
    node.commitIndex = leader.commitIndex;
    cluster.history.push(`${node.id} recovered and caught up to leader ${leader.id} (term ${leader.term}, commitIndex ${leader.commitIndex}).`);
  } else {
    node.role = 'follower';
    cluster.history.push(`${node.id} recovered as follower.`);
  }
}

/* -------------------------------------------------------------------------- */
/* 6. Distributed Lock, Lease & Fencing Token Engine                          */
/* -------------------------------------------------------------------------- */

export interface LockServiceState {
  now: number;
  holder: string | null;
  token: number;
  leaseExpiresAt: number;
  storageValue: string;
  highestStorageToken: number;
  events: string[];
}

export function createLockState(): LockServiceState {
  return {
    now: 0,
    holder: null,
    token: 0,
    leaseExpiresAt: 0,
    storageValue: 'initial',
    highestStorageToken: 0,
    events: ['Lock free; storage highestToken=0.'],
  };
}

export function acquireLease(state: LockServiceState, clientId: string, ttlSec: number): number | null {
  if (state.holder && state.now < state.leaseExpiresAt && state.holder !== clientId) {
    state.events.push(`t=${state.now}s: ${clientId} denied (held by ${state.holder} until t=${state.leaseExpiresAt}s).`);
    return null;
  }
  state.token += 1;
  state.holder = clientId;
  state.leaseExpiresAt = state.now + ttlSec;
  state.events.push(`t=${state.now}s: ${clientId} acquired lock with fencing token #${state.token} (expires t=${state.leaseExpiresAt}s).`);
  return state.token;
}

export function writeWithFencing(
  state: LockServiceState,
  clientId: string,
  token: number,
  value: string,
  enforceFencing: boolean,
): boolean {
  if (enforceFencing && token < state.highestStorageToken) {
    state.events.push(`t=${state.now}s: REJECTED stale write from ${clientId} (token #${token} < #${state.highestStorageToken}).`);
    return false;
  }
  state.storageValue = value;
  if (token > state.highestStorageToken) {
    state.highestStorageToken = token;
  }
  state.events.push(`t=${state.now}s: ACCEPTED write "${value}" from ${clientId} (token #${token}${enforceFencing ? '' : ', fencing OFF!'}).`);
  return true;
}

/* -------------------------------------------------------------------------- */
/* 7. Two-Phase Commit (2PC) & Saga Workflow                                  */
/* -------------------------------------------------------------------------- */

export type TwoPcPhase = 'idle' | 'prepared' | 'committed' | 'aborted' | 'blocked_in_doubt';

export interface TwoPcResult {
  phase: TwoPcPhase;
  participantStates: Record<string, string>;
  note: string;
}

export function runTwoPc(
  votes: Record<string, 'YES' | 'NO'>,
  coordinatorCrashesAfterPrepare: boolean,
): TwoPcResult {
  const names = Object.keys(votes);
  const participantStates: Record<string, string> = {};
  const anyNo = names.some((n) => votes[n] === 'NO');

  if (coordinatorCrashesAfterPrepare && !anyNo) {
    for (const n of names) participantStates[n] = 'IN_DOUBT (locks held)';
    return {
      phase: 'blocked_in_doubt',
      participantStates,
      note: 'All participants voted YES, then coordinator crashed before sending COMMIT. Participants must block holding locks until coordinator recovers.',
    };
  }

  if (anyNo) {
    for (const n of names) participantStates[n] = 'ABORTED';
    return {
      phase: 'aborted',
      participantStates,
      note: 'At least one participant voted NO during PREPARE; coordinator broadcasts ABORT to all.',
    };
  }

  for (const n of names) participantStates[n] = 'COMMITTED';
  return {
    phase: 'committed',
    participantStates,
    note: 'All participants voted YES and durably committed.',
  };
}

export type SagaStep = 'order' | 'inventory' | 'payment' | 'shipping';

export interface SagaTrace {
  status: 'completed' | 'compensated';
  executed: SagaStep[];
  compensated: SagaStep[];
  failedAt: SagaStep | null;
  mode: 'orchestration' | 'choreography';
}

export function runSaga(
  mode: 'orchestration' | 'choreography',
  failAt: SagaStep | null,
): SagaTrace {
  const order: SagaStep[] = ['order', 'inventory', 'payment', 'shipping'];
  const executed: SagaStep[] = [];
  for (const step of order) {
    if (step === failAt) {
      return {
        status: 'compensated',
        executed,
        compensated: [...executed].reverse(),
        failedAt: step,
        mode,
      };
    }
    executed.push(step);
  }
  return { status: 'completed', executed, compensated: [], failedAt: null, mode };
}

/* -------------------------------------------------------------------------- */
/* 8. Retry Storm, Delivery Semantics & Partitioned Log                       */
/* -------------------------------------------------------------------------- */

export interface RetrySimResult {
  totalRequests: number;
  amplification: number;
  peakWaveRequests: number;
  note: string;
}

export function simulateRetryStorm(
  clients: number,
  maxRetries: number,
  strategy: 'none' | 'immediate' | 'exponential' | 'full_jitter',
  seed = 42,
): RetrySimResult {
  if (strategy === 'none') {
    return {
      totalRequests: clients,
      amplification: 1,
      peakWaveRequests: clients,
      note: 'No retries: fast fail protects downstream capacity (1.0x load).',
    };
  }
  const rng = createSeededRng(seed);
  const buckets = new Map<number, number>();
  let total = 0;
  for (let c = 0; c < clients; c++) {
    let time = 0;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const slot = Math.floor(time);
      buckets.set(slot, (buckets.get(slot) ?? 0) + 1);
      total += 1;
      if (attempt === maxRetries) break;
      if (strategy === 'immediate') time += 0;
      else if (strategy === 'exponential') time += Math.pow(2, attempt);
      else time += rng() * Math.pow(2, attempt);
    }
  }
  const peak = Math.max(...buckets.values(), 0);
  const amplification = Number((total / Math.max(1, clients)).toFixed(2));
  const note =
    strategy === 'immediate'
      ? 'Immediate retries hit simultaneously, creating a severe thundering-herd spike.'
      : strategy === 'exponential'
        ? 'Synchronized exponential waves still cluster retries at powers of 2.'
        : 'Full jitter spreads retries across time slots, flattening the peak wave.';
  return { totalRequests: total, amplification, peakWaveRequests: peak, note };
}

export interface DeliveryResult {
  deliveredCount: number;
  appliedCount: number;
  lost: boolean;
  duplicated: boolean;
  note: string;
}

export function simulateDelivery(
  mode: 'at_most_once' | 'at_least_once' | 'at_least_once_idempotent',
  packetDroppedOnce: boolean,
  ackDroppedOnce: boolean,
): DeliveryResult {
  if (mode === 'at_most_once') {
    const lost = packetDroppedOnce;
    return {
      deliveredCount: lost ? 0 : 1,
      appliedCount: lost ? 0 : 1,
      lost,
      duplicated: false,
      note: lost ? 'Packet lost and never retried.' : 'Processed once (safe only if drops are acceptable).',
    };
  }
  const deliveries = ackDroppedOnce ? 2 : 1;
  const applied = mode === 'at_least_once_idempotent' ? 1 : deliveries;
  return {
    deliveredCount: deliveries,
    appliedCount: applied,
    lost: false,
    duplicated: applied > 1,
    note:
      mode === 'at_least_once_idempotent'
        ? `Delivered ${deliveries}x, deduplicated by idempotency key to exactly 1 business effect.`
        : ackDroppedOnce
          ? 'ACK drop triggered retry, causing 2 duplicate business executions!'
          : 'Delivered and applied once on happy path.',
  };
}

export interface PartitionedLogState {
  partitions: Array<{ id: number; leader: string[]; follower: string[]; followerConnected: boolean }>;
}

export function createPartitionedLog(numPartitions = 3): PartitionedLogState {
  return {
    partitions: Array.from({ length: numPartitions }, (_, id) => ({
      id,
      leader: [],
      follower: [],
      followerConnected: true,
    })),
  };
}

export function produceToPartition(state: PartitionedLogState, key: string, payload: string): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  const pid = hash % state.partitions.length;
  const p = state.partitions[pid];
  const offset = p.leader.length;
  const entry = `off=${offset}:${key}=${payload}`;
  p.leader.push(entry);
  if (p.followerConnected) p.follower.push(entry);
  return pid;
}

export function catchUpPartitionFollower(state: PartitionedLogState, pid: number): number {
  const p = state.partitions[pid];
  if (!p || !p.followerConnected) return 0;
  const delta = p.leader.length - p.follower.length;
  p.follower = [...p.leader];
  return delta;
}
