// Project 02: Simplified Raft Teaching Cluster (single-leader-per-term invariant)
// NOTE: Teaching model only. Omits disk fsync, snapshots, dynamic membership, Byzantine faults.
export class MiniRaftCluster {
  constructor(count = 5) {
    this.nodes = Array.from({ length: count }, (_, i) => ({
      id: `n${i + 1}`,
      role: 'follower',
      term: 0,
      votedFor: null,
      log: [],
      commitIndex: -1,
      alive: true,
    }));
    this.leadersByTerm = new Map();
  }

  majority() {
    return Math.floor(this.nodes.length / 2) + 1;
  }

  startElection(candidateId) {
    const cand = this.nodes.find((n) => n.id === candidateId);
    if (!cand || !cand.alive) return false;
    cand.term += 1;
    cand.role = 'candidate';
    cand.votedFor = cand.id;
    let votes = 1;
    for (const p of this.nodes) {
      if (p.id === cand.id || !p.alive) continue;
      if (p.term < cand.term && cand.log.length >= p.log.length) {
        p.term = cand.term;
        p.role = 'follower';
        p.votedFor = cand.id;
        votes += 1;
      }
    }
    if (votes >= this.majority()) {
      cand.role = 'leader';
      const set = this.leadersByTerm.get(cand.term) ?? new Set();
      set.add(cand.id);
      this.leadersByTerm.set(cand.term, set);
      return true;
    }
    return false;
  }

  append(leaderId, cmd) {
    const leader = this.nodes.find((n) => n.id === leaderId);
    if (!leader || !leader.alive || leader.role !== 'leader') return false;
    leader.log.push({ term: leader.term, cmd });
    const idx = leader.log.length - 1;
    let acks = 1;
    for (const p of this.nodes) {
      if (p.id === leader.id || !p.alive) continue;
      p.term = leader.term;
      p.log = leader.log.map((e) => ({ ...e }));
      acks += 1;
    }
    if (acks >= this.majority()) {
      leader.commitIndex = idx;
      for (const p of this.nodes) if (p.alive) p.commitIndex = idx;
      return true;
    }
    return false;
  }

  recover(nodeId) {
    const n = this.nodes.find((x) => x.id === nodeId);
    const leader = this.nodes.find((x) => x.alive && x.role === 'leader');
    if (!n) return;
    n.alive = true;
    if (leader && leader.term >= n.term) {
      n.term = leader.term;
      n.role = 'follower';
      n.log = leader.log.map((e) => ({ ...e }));
      n.commitIndex = leader.commitIndex;
    }
  }

  hasElectionSafety() {
    for (const leaders of this.leadersByTerm.values()) {
      if (leaders.size > 1) return false;
    }
    return true;
  }
}
