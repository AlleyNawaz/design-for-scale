import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  analyzePartitions,
  flushReplicaLag,
  resolveConflict,
  writeReplicated,
  type ReplicaState,
} from '@/domain/ds-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

function initialReplicas(): ReplicaState[] {
  return [
    { id: 'n1', version: 0, value: 'empty', connected: true, pendingOps: [], lastTimestamp: 0 },
    { id: 'n2', version: 0, value: 'empty', connected: true, pendingOps: [], lastTimestamp: 0 },
    { id: 'n3', version: 0, value: 'empty', connected: true, pendingOps: [], lastTimestamp: 0 },
    { id: 'n4', version: 0, value: 'empty', connected: true, pendingOps: [], lastTimestamp: 0 },
  ];
}

export function DsPartitionReplicationLab() {
  const [tab, setTab] = useState<'partition' | 'replication' | 'conflict'>('partition');
  const [split, setSplit] = useState(false);
  const [mode, setMode] = useState<'sync' | 'async'>('async');
  const [replicas, setReplicas] = useState<ReplicaState[]>(initialReplicas);
  const [writeSeq, setWriteSeq] = useState(1);
  const [status, setStatus] = useState('Healthy cluster: all 4 nodes reachable.');
  const [policy, setPolicy] = useState<'lww' | 'merge-set' | 'highest-version'>('merge-set');
  const [fault, setFault] = useState<'none' | 'delay' | 'drop' | 'reorder' | 'clock-skew'>('none');

  const part = analyzePartitions(
    ['n1', 'n2', 'n3', 'n4'],
    split ? [['n1', 'n3'], ['n1', 'n4'], ['n2', 'n3'], ['n2', 'n4']] : [],
  );

  const handleWrite = () => {
    const next = replicas.map((r) => ({ ...r, pendingOps: [...r.pendingOps] }));
    const res = writeReplicated(next, 'n1', `order-v${writeSeq}`, mode, 100 + writeSeq * 5);
    setReplicas(next);
    setWriteSeq((s) => s + 1);
    setStatus(res.note);
  };

  const toggleNode = (id: string) => {
    setReplicas((prev) =>
      prev.map((r) => (r.id === id ? { ...r, connected: !r.connected } : r)),
    );
    setStatus(`Toggled link state for ${id}.`);
  };

  const flushAll = () => {
    const next = replicas.map((r) => ({ ...r, pendingOps: [...r.pendingOps] }));
    let total = 0;
    for (const r of next) total += flushReplicaLag(r);
    setReplicas(next);
    setStatus(`Caught up ${total} queued replication operation(s) on connected replicas.`);
  };

  const conflictResolved = resolveConflict(
    { value: 'item:shoes', timestamp: 120, version: 3 },
    { value: 'item:hat', timestamp: 118, version: 4 },
    policy,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Partition and replication modes">
        {([
          ['partition', 'Network Partition'],
          ['replication', 'Replication & Lag'],
          ['conflict', 'Split-Brain & Faults'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={clsx(
              'pressable rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium cursor-pointer',
              tab === id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'partition' ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant={split ? 'primary' : 'secondary'} onClick={() => {
              setSplit((s) => !s);
              setStatus(!split ? 'Partition injected: [n1, n2] isolated from [n3, n4].' : 'Partition healed: full mesh restored.');
            }}>
              {split ? 'Heal network partition' : 'Inject 2 vs 2 partition'}
            </Button>
            <Badge tone={split ? 'danger' : 'ok'} className="font-mono-tabular">
              {part.components.length} component(s) | {part.reachablePairs}/{part.totalPairs} pairs
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {part.components.map((comp, idx) => (
              <div key={idx} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--text-primary)]">Component {idx + 1}</span>
                  <Badge tone={comp.length >= 3 ? 'ok' : 'warn'}>
                    {comp.length >= 3 ? 'Majority (CP writes OK)' : 'Minority (CP blocks writes)'}
                  </Badge>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5 font-mono-tabular">
                  {comp.map((id) => (
                    <span key={id} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1">{id}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'replication' ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary" onClick={handleWrite}>Write order-v{writeSeq} to n1</Button>
            <Button size="sm" variant="secondary" onClick={() => setMode((m) => (m === 'async' ? 'sync' : 'async'))}>
              Mode: {mode === 'async' ? 'Async (stale reads possible)' : 'Sync majority'}
            </Button>
            <Button size="sm" variant="secondary" onClick={flushAll}>Flush replication lag</Button>
            <Button size="sm" variant="ghost" onClick={() => { setReplicas(initialReplicas()); setWriteSeq(1); setStatus('Reset cluster replicas.'); }}>
              Reset
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {replicas.map((r) => (
              <div key={r.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular font-semibold">{r.id} {r.id === 'n1' ? '(Leader)' : '(Replica)'}</span>
                  <Badge tone={r.connected ? 'ok' : 'danger'}>{r.connected ? 'Online' : 'Offline'}</Badge>
                </div>
                <div className="mt-2 font-mono-tabular text-[var(--text-primary)]">val: {r.value} (v{r.version})</div>
                <div className="text-[11px] text-[var(--text-muted)]">lag queue: {r.pendingOps.length}</div>
                {r.id !== 'n1' ? (
                  <Button className="mt-2 w-full" size="sm" variant="secondary" onClick={() => toggleNode(r.id)}>
                    {r.connected ? 'Disconnect' : 'Reconnect'}
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'conflict' ? (
        <div className="flex flex-col gap-3 text-xs">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="font-semibold text-[var(--text-primary)]">Divergent writes during split-brain</div>
            <p className="mt-1 text-[var(--text-secondary)]">
              Side A wrote <code>item:shoes</code> (ts=120, v3). Side B wrote <code>item:hat</code> (ts=118, v4). Notice timestamp says Side A is newer while version says Side B is higher.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(['lww', 'highest-version', 'merge-set'] as const).map((p) => (
                <Button key={p} size="sm" variant={policy === p ? 'primary' : 'secondary'} onClick={() => setPolicy(p)}>
                  Policy: {p}
                </Button>
              ))}
            </div>
            <div className="mt-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 font-mono-tabular">
              Merged result ({policy}): <strong>{conflictResolved}</strong>
            </div>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="font-semibold text-[var(--text-primary)]">Fault-injection effect preview (isolated local model)</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(['none', 'delay', 'drop', 'reorder', 'clock-skew'] as const).map((f) => (
                <Button key={f} size="sm" variant={fault === f ? 'primary' : 'secondary'} onClick={() => setFault(f)}>
                  {f}
                </Button>
              ))}
            </div>
            <p className="mt-2 text-[var(--text-secondary)]">
              {fault === 'none' && 'Healthy FIFO link.'}
              {fault === 'delay' && 'Added latency triggers ambiguous client timeouts even when the write succeeded.'}
              {fault === 'drop' && 'Silent packet drop requires retry + idempotency key to prevent duplicate side effects.'}
              {fault === 'reorder' && 'Message v2 arrives before v1; receiver must check version/sequence numbers.'}
              {fault === 'clock-skew' && 'Wall clock skew makes LWW silently discard the causally newer write!'}
            </p>
          </div>
        </div>
      ) : null}

      <div role="status" aria-live="polite" className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)]">
        <strong>State:</strong> {status}
      </div>

      <DsLabGuide
        objective="Observe partial failures, stale async reads, CP vs AP partition trade-offs, and why LWW loses writes under clock skew."
        caveat="Local deterministic simulator covering 4 nodes; real clusters add gossip membership, anti-entropy Merkle trees, and TLS transport."
        experiments={[
          'Inject a 2 vs 2 partition and compare why CP systems refuse writes on BOTH sides (no majority of 3).',
          'Switch Replication to Async, write to n1, and inspect lag on n2-n4 before clicking Flush.',
          'Compare LWW vs merge-set under concurrent shopping cart edits with skewed timestamps.',
        ]}
        exercises={[
          { q: 'Why does a 2 vs 2 split block CP writes on both sides?', solution: 'A majority of 4 is 3. Neither side holds 3 nodes, so rejecting writes prevents split-brain.' },
          { q: 'Why is sync majority safer than async when the leader crashes?', solution: 'At least one surviving follower already holds the committed record, avoiding silent data loss.' },
          { q: 'When is Last-Write-Wins (LWW) risky?', solution: 'Under clock skew or concurrent user edits (like shopping carts), LWW silently drops valid updates.' },
        ]}
      />
    </div>
  );
}
