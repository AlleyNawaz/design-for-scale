import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  createRaftCluster,
  raftAppendCommand,
  raftCheckSafety,
  raftRecoverNode,
  raftStartElection,
  type RaftCluster,
} from '@/domain/ds-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

function cloneCluster(c: RaftCluster): RaftCluster {
  return {
    nodes: c.nodes.map((n) => ({ ...n, log: n.log.map((e) => ({ ...e })) })),
    leadersByTerm: Object.fromEntries(Object.entries(c.leadersByTerm).map(([k, v]) => [Number(k), [...v]])),
    history: [...c.history],
  };
}

export function DsRaftElectionLab() {
  const [cluster, setCluster] = useState<RaftCluster>(() => createRaftCluster(5));
  const [cmdNum, setCmdNum] = useState(1);

  const leader = cluster.nodes.find((n) => n.alive && !n.isolated && n.role === 'leader');
  const safety = raftCheckSafety(cluster);

  const elect = (id: string) => {
    const next = cloneCluster(cluster);
    raftStartElection(next, id);
    setCluster(next);
  };

  const append = () => {
    if (!leader) return;
    const next = cloneCluster(cluster);
    raftAppendCommand(next, leader.id, `set x=${cmdNum}`);
    setCmdNum((n) => n + 1);
    setCluster(next);
  };

  const toggleCrash = (id: string) => {
    const next = cloneCluster(cluster);
    const n = next.nodes.find((x) => x.id === id);
    if (!n) return;
    if (n.alive) {
      n.alive = false;
      next.history.push(`${id} crashed.`);
    } else {
      raftRecoverNode(next, id);
    }
    setCluster(next);
  };

  const toggleIso = (id: string) => {
    const next = cloneCluster(cluster);
    const n = next.nodes.find((x) => x.id === id);
    if (!n) return;
    n.isolated = !n.isolated;
    next.history.push(`${id} ${n.isolated ? 'isolated into minority partition' : 'rejoined main network'}.`);
    setCluster(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="primary" disabled={!leader} onClick={append}>
          Append command (x={cmdNum})
        </Button>
        <Button size="sm" variant="ghost" onClick={() => { setCluster(createRaftCluster(5)); setCmdNum(1); }}>
          Reset cluster
        </Button>
        <Badge tone={safety.ok ? 'ok' : 'danger'}>
          Safety invariant: {safety.ok ? 'PASS (<=1 leader/term)' : safety.violation}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
        {cluster.nodes.map((n) => (
          <div key={n.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular font-semibold">{n.id}</span>
              <Badge tone={!n.alive ? 'danger' : n.role === 'leader' ? 'accent' : n.isolated ? 'warn' : 'neutral'}>
                {!n.alive ? 'crashed' : n.isolated ? `${n.role} (iso)` : n.role}
              </Badge>
            </div>
            <div className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
              term={n.term} | commit={n.commitIndex} | log={n.log.length}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant="secondary" disabled={!n.alive} onClick={() => elect(n.id)}>Elect</Button>
              <Button size="sm" variant="secondary" onClick={() => toggleCrash(n.id)}>{n.alive ? 'Crash' : 'Recover'}</Button>
              <Button size="sm" variant="ghost" disabled={!n.alive} onClick={() => toggleIso(n.id)}>{n.isolated ? 'Heal' : 'Isolate'}</Button>
            </div>
          </div>
        ))}
      </div>

      <div role="status" aria-live="polite" className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
        <div className="font-semibold text-[var(--text-primary)] mb-1">Cluster event log</div>
        <ul className="space-y-0.5 font-mono-tabular text-[11px] text-[var(--text-secondary)] max-h-28 overflow-y-auto">
          {cluster.history.slice(-6).reverse().map((line, i) => <li key={i}>{line}</li>)}
        </ul>
      </div>

      <DsLabGuide
        objective="Step through Raft roles, terms, majority voting, log replication, leader crashes, and follower recovery."
        caveat="Simplified teaching model: omits disk fsync, randomized election timers, dynamic membership changes, log compaction/snapshots, and Byzantine faults (ordinary Raft handles crash faults only)."
        experiments={[
          'Elect n1, append 2 commands, then crash n1 and elect n2. Notice committed entries survive.',
          'Isolate n5 and click Elect on n5: verify a single isolated node fails to reach majority (1/5).',
          'Recover crashed n1 and verify its log catches up to the new leader.',
        ]}
        exercises={[
          { q: 'Does Raft automatically protect against malicious (Byzantine) nodes?', solution: 'No. Raft assumes crash-stop/recovery faults only, not lying or equivocating nodes.' },
          { q: 'Why is 5 nodes better than 4 nodes for quorum fault tolerance?', solution: 'Both 4 and 5 tolerate 2? No: majority of 4 is 3 (tolerates 1 failure), majority of 5 is 3 (tolerates 2 failures).' },
          { q: 'When is a Raft log entry safe to commit?', solution: 'When replicated to a majority of nodes in the leader current term.' },
        ]}
      />
    </div>
  );
}
