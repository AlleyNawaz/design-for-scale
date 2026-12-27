import { majorityOf } from './model';

/**
 * Educational Raft stepper for one replicated log.
 * Messages are RequestVote, RequestVoteReply, AppendEntries, and AppendEntriesReply.
 * This is not a production Raft library. It omits disk persistence, snapshots,
 * joint consensus membership changes, and pre-vote.
 */

export type TeachRaftRole = 'follower' | 'candidate' | 'leader';

export interface TeachRaftEntry {
  term: number;
  command: string;
}

export interface TeachRaftNode {
  id: string;
  role: TeachRaftRole;
  currentTerm: number;
  votedFor: string | null;
  log: TeachRaftEntry[];
  commitIndex: number;
  alive: boolean;
  group: string;
  electionTimeout: number;
}

export type TeachRaftMessage =
  | { kind: 'RequestVote'; from: string; to: string; term: number; lastLogIndex: number; lastLogTerm: number }
  | { kind: 'RequestVoteReply'; from: string; to: string; term: number; granted: boolean }
  | {
      kind: 'AppendEntries';
      from: string;
      to: string;
      term: number;
      prevLogIndex: number;
      prevLogTerm: number;
      entries: TeachRaftEntry[];
      leaderCommit: number;
    }
  | { kind: 'AppendEntriesReply'; from: string; to: string; term: number; success: boolean; matchIndex: number };

export interface TeachRaftCluster {
  nodes: TeachRaftNode[];
  queue: TeachRaftMessage[];
  votes: Record<string, string[]>;
  nextIndex: Record<string, Record<string, number>>;
  matchIndex: Record<string, Record<string, number>>;
  history: string[];
}

function lastIndex(node: TeachRaftNode): number {
  return node.log.length - 1;
}

function lastTerm(node: TeachRaftNode): number {
  return node.log.length === 0 ? 0 : node.log[node.log.length - 1].term;
}

function reachable(cluster: TeachRaftCluster, from: string, to: string): boolean {
  const a = cluster.nodes.find((node) => node.id === from);
  const b = cluster.nodes.find((node) => node.id === to);
  return Boolean(a?.alive && b?.alive && a.group === b.group);
}

function becomeFollower(node: TeachRaftNode, term: number): void {
  node.role = 'follower';
  node.currentTerm = term;
  node.votedFor = null;
}

export function createTeachRaft(count = 5): TeachRaftCluster {
  const nodes = Array.from({ length: count }, (_, index) => ({
    id: `n${index + 1}`,
    role: 'follower' as const,
    currentTerm: 0,
    votedFor: null,
    log: [],
    commitIndex: -1,
    alive: true,
    group: 'main',
    electionTimeout: 150 + index * 40,
  }));
  return {
    nodes,
    queue: [],
    votes: {},
    nextIndex: {},
    matchIndex: {},
    history: [`Educational Raft cluster with ${count} followers at term 0.`],
  };
}

export function raftLogUpToDate(candidate: TeachRaftNode, voter: TeachRaftNode): boolean {
  const candidateTerm = lastTerm(candidate);
  const voterTerm = lastTerm(voter);
  if (candidateTerm !== voterTerm) return candidateTerm > voterTerm;
  return lastIndex(candidate) >= lastIndex(voter);
}

export function startTeachElection(cluster: TeachRaftCluster, candidateId: string): boolean {
  const candidate = cluster.nodes.find((node) => node.id === candidateId);
  if (!candidate || !candidate.alive) return false;
  candidate.role = 'candidate';
  candidate.currentTerm += 1;
  candidate.votedFor = candidate.id;
  cluster.votes[candidate.id] = [candidate.id];
  cluster.history.push(`${candidate.id} became candidate for term ${candidate.currentTerm} and voted for itself.`);
  for (const peer of cluster.nodes) {
    if (peer.id === candidate.id) continue;
    if (!reachable(cluster, candidate.id, peer.id)) {
      cluster.history.push(`RequestVote from ${candidate.id} to ${peer.id} cannot be sent.`);
      continue;
    }
    cluster.queue.push({
      kind: 'RequestVote',
      from: candidate.id,
      to: peer.id,
      term: candidate.currentTerm,
      lastLogIndex: lastIndex(candidate),
      lastLogTerm: lastTerm(candidate),
    });
  }
  return true;
}

function grantVote(voter: TeachRaftNode, message: Extract<TeachRaftMessage, { kind: 'RequestVote' }>): boolean {
  if (message.term < voter.currentTerm) return false;
  if (message.term > voter.currentTerm) becomeFollower(voter, message.term);
  const alreadyVoted = voter.votedFor !== null && voter.votedFor !== message.from;
  if (alreadyVoted) return false;
  const voterLastTerm = lastTerm(voter);
  const upToDate =
    message.lastLogTerm > voterLastTerm ||
    (message.lastLogTerm === voterLastTerm && message.lastLogIndex >= lastIndex(voter));
  if (!upToDate) return false;
  voter.votedFor = message.from;
  return true;
}

function applyAppend(follower: TeachRaftNode, message: Extract<TeachRaftMessage, { kind: 'AppendEntries' }>): boolean {
  if (message.term < follower.currentTerm) return false;
  if (message.term > follower.currentTerm || follower.role !== 'follower') becomeFollower(follower, message.term);
  if (message.prevLogIndex >= 0) {
    const prev = follower.log[message.prevLogIndex];
    if (!prev || prev.term !== message.prevLogTerm) return false;
  }
  let index = message.prevLogIndex + 1;
  for (const entry of message.entries) {
    const existing = follower.log[index];
    if (!existing) follower.log.push({ ...entry });
    else if (existing.term !== entry.term) follower.log = follower.log.slice(0, index).concat({ ...entry });
    index += 1;
  }
  if (message.leaderCommit > follower.commitIndex) {
    follower.commitIndex = Math.min(message.leaderCommit, follower.log.length - 1);
  }
  return true;
}

function maybeElect(cluster: TeachRaftCluster, candidateId: string): void {
  const candidate = cluster.nodes.find((node) => node.id === candidateId);
  if (!candidate || candidate.role !== 'candidate') return;
  const votes = cluster.votes[candidateId] ?? [];
  if (votes.length >= majorityOf(cluster.nodes.length)) {
    candidate.role = 'leader';
    cluster.nextIndex[candidate.id] = {};
    cluster.matchIndex[candidate.id] = {};
    for (const peer of cluster.nodes) {
      cluster.nextIndex[candidate.id][peer.id] = candidate.log.length;
      cluster.matchIndex[candidate.id][peer.id] = peer.id === candidate.id ? candidate.log.length - 1 : -1;
    }
    cluster.history.push(`${candidate.id} became leader for term ${candidate.currentTerm} with ${votes.length} votes.`);
    sendHeartbeats(cluster, candidate.id);
  }
}

export function sendHeartbeats(cluster: TeachRaftCluster, leaderId: string): void {
  const leader = cluster.nodes.find((node) => node.id === leaderId);
  if (!leader || leader.role !== 'leader' || !leader.alive) return;
  for (const peer of cluster.nodes) {
    if (peer.id === leader.id || !reachable(cluster, leader.id, peer.id)) continue;
    const next = cluster.nextIndex[leader.id]?.[peer.id] ?? leader.log.length;
    const prevLogIndex = next - 1;
    const prevLogTerm = prevLogIndex >= 0 ? leader.log[prevLogIndex]?.term ?? 0 : 0;
    cluster.queue.push({
      kind: 'AppendEntries',
      from: leader.id,
      to: peer.id,
      term: leader.currentTerm,
      prevLogIndex,
      prevLogTerm,
      entries: leader.log.slice(next).map((entry) => ({ ...entry })),
      leaderCommit: leader.commitIndex,
    });
  }
  cluster.history.push(`${leader.id} sent AppendEntries heartbeats for term ${leader.currentTerm}.`);
}

export function clientWriteTeachRaft(cluster: TeachRaftCluster, command: string): boolean {
  const leader = cluster.nodes.find((node) => node.alive && node.role === 'leader');
  if (!leader) {
    cluster.history.push('Client write rejected: no live leader.');
    return false;
  }
  leader.log.push({ term: leader.currentTerm, command });
  cluster.matchIndex[leader.id][leader.id] = leader.log.length - 1;
  cluster.history.push(`${leader.id} appended "${command}" at index ${leader.log.length - 1}.`);
  sendHeartbeats(cluster, leader.id);
  return true;
}

function advanceCommit(cluster: TeachRaftCluster, leader: TeachRaftNode): void {
  const match = cluster.matchIndex[leader.id] ?? {};
  for (let index = leader.log.length - 1; index > leader.commitIndex; index -= 1) {
    if (leader.log[index].term !== leader.currentTerm) continue;
    const replicas = cluster.nodes.filter((node) => (match[node.id] ?? -1) >= index).length;
    if (replicas >= majorityOf(cluster.nodes.length)) {
      leader.commitIndex = index;
      cluster.history.push(`${leader.id} committed index ${index} after a majority stored it.`);
      break;
    }
  }
}

export function deliverTeachRaft(cluster: TeachRaftCluster): TeachRaftMessage | null {
  const message = cluster.queue.shift() ?? null;
  if (!message) return null;
  if (!reachable(cluster, message.from, message.to)) {
    cluster.history.push(`${message.kind} ${message.from}->${message.to} dropped by partition or crash.`);
    return message;
  }
  const target = cluster.nodes.find((node) => node.id === message.to)!;
  if (message.kind === 'RequestVote') {
    const granted = grantVote(target, message);
    cluster.queue.push({ kind: 'RequestVoteReply', from: target.id, to: message.from, term: target.currentTerm, granted });
    cluster.history.push(`${target.id} ${granted ? 'granted' : 'refused'} vote to ${message.from} in term ${message.term}.`);
  } else if (message.kind === 'RequestVoteReply') {
    const candidate = cluster.nodes.find((node) => node.id === message.to);
    if (candidate && message.term > candidate.currentTerm) becomeFollower(candidate, message.term);
    if (candidate && candidate.role === 'candidate' && message.granted && message.term === candidate.currentTerm) {
      const votes = cluster.votes[candidate.id] ?? [];
      if (!votes.includes(message.from)) votes.push(message.from);
      cluster.votes[candidate.id] = votes;
      maybeElect(cluster, candidate.id);
    }
  } else if (message.kind === 'AppendEntries') {
    const success = applyAppend(target, message);
    const matchIndex = success ? target.log.length - 1 : -1;
    cluster.queue.push({
      kind: 'AppendEntriesReply',
      from: target.id,
      to: message.from,
      term: target.currentTerm,
      success,
      matchIndex,
    });
    cluster.history.push(`${target.id} ${success ? 'accepted' : 'rejected'} AppendEntries from ${message.from}.`);
  } else if (message.kind === 'AppendEntriesReply') {
    const leader = cluster.nodes.find((node) => node.id === message.to);
    if (leader && message.term > leader.currentTerm) becomeFollower(leader, message.term);
    if (leader && leader.role === 'leader' && message.term === leader.currentTerm) {
      if (message.success) {
        cluster.matchIndex[leader.id][message.from] = message.matchIndex;
        cluster.nextIndex[leader.id][message.from] = message.matchIndex + 1;
        advanceCommit(cluster, leader);
      } else {
        cluster.nextIndex[leader.id][message.from] = Math.max(0, (cluster.nextIndex[leader.id][message.from] ?? 1) - 1);
        cluster.history.push(`${leader.id} will retry ${message.from} from a lower nextIndex.`);
      }
    }
  }
  return message;
}

export function deliverAllTeachRaft(cluster: TeachRaftCluster, limit = 40): number {
  let delivered = 0;
  while (cluster.queue.length > 0 && delivered < limit) {
    deliverTeachRaft(cluster);
    delivered += 1;
  }
  return delivered;
}

export function crashTeachRaft(cluster: TeachRaftCluster, id: string): void {
  const node = cluster.nodes.find((item) => item.id === id);
  if (!node) return;
  node.alive = false;
  if (node.role === 'leader') node.role = 'follower';
  cluster.history.push(`${id} crashed.`);
}

export function recoverTeachRaft(cluster: TeachRaftCluster, id: string): void {
  const node = cluster.nodes.find((item) => item.id === id);
  if (!node) return;
  node.alive = true;
  node.role = 'follower';
  node.group = 'main';
  cluster.history.push(`${id} recovered as a follower. It still needs AppendEntries to catch up.`);
}

export function partitionTeachRaft(cluster: TeachRaftCluster, minority: string[]): void {
  for (const node of cluster.nodes) node.group = minority.includes(node.id) ? 'minority' : 'main';
  cluster.history.push(`Partitioned minority ${minority.join(',')} from the main group.`);
}

export function healTeachRaft(cluster: TeachRaftCluster): void {
  for (const node of cluster.nodes) node.group = 'main';
  cluster.history.push('Partition healed.');
}

export function teachRaftSafety(cluster: TeachRaftCluster): { ok: boolean; violation?: string } {
  const leadersByTerm = new Map<number, string[]>();
  for (const node of cluster.nodes) {
    if (node.role !== 'leader' || !node.alive) continue;
    const list = leadersByTerm.get(node.currentTerm) ?? [];
    list.push(node.id);
    leadersByTerm.set(node.currentTerm, list);
  }
  for (const [term, leaders] of leadersByTerm) {
    if (leaders.length > 1) return { ok: false, violation: `Two leaders in term ${term}: ${leaders.join(', ')}` };
  }
  const committed = new Map<number, string>();
  for (const node of cluster.nodes) {
    for (let index = 0; index <= node.commitIndex; index += 1) {
      const entry = node.log[index];
      if (!entry) return { ok: false, violation: `${node.id} committed a missing index ${index}.` };
      const key = `${entry.term}:${entry.command}`;
      const seen = committed.get(index);
      if (seen && seen !== key) return { ok: false, violation: `Committed logs disagree at index ${index}.` };
      committed.set(index, key);
    }
  }
  return { ok: true };
}

export function minorityLeaderCannotCommit(cluster: TeachRaftCluster, leaderId: string): boolean {
  const leader = cluster.nodes.find((node) => node.id === leaderId);
  if (!leader || leader.role !== 'leader') return true;
  const before = leader.commitIndex;
  clientWriteTeachRaft(cluster, 'minority-write');
  deliverAllTeachRaft(cluster);
  return leader.commitIndex === before;
}
