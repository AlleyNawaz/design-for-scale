import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  catchUpPartitionFollower,
  createPartitionedLog,
  produceToPartition,
  simulateDelivery,
  simulateRetryStorm,
  type PartitionedLogState,
} from '@/domain/ds-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function DsRetryDeliveryLogLab() {
  const [tab, setTab] = useState<'retry' | 'delivery' | 'log'>('retry');
  const [clients, setClients] = useState(40);
  const [retries, setRetries] = useState(3);
  const [strategy, setStrategy] = useState<'none' | 'immediate' | 'exponential' | 'full_jitter'>('immediate');

  const [delMode, setDelMode] = useState<'at_most_once' | 'at_least_once' | 'at_least_once_idempotent'>('at_least_once');
  const [pktDrop, setPktDrop] = useState(false);
  const [ackDrop, setAckDrop] = useState(true);

  const [log, setLog] = useState<PartitionedLogState>(() => createPartitionedLog(3));
  const [seq, setSeq] = useState(1);

  const retryRes = simulateRetryStorm(clients, retries, strategy, 42);
  const delRes = simulateDelivery(delMode, pktDrop, ackDrop);

  const produce = (key: string) => {
    const next: PartitionedLogState = {
      partitions: log.partitions.map((p) => ({ ...p, leader: [...p.leader], follower: [...p.follower] })),
    };
    produceToPartition(next, key, `evt-${seq}`);
    setSeq((s) => s + 1);
    setLog(next);
  };

  const toggleFollower = (pid: number) => {
    const next: PartitionedLogState = {
      partitions: log.partitions.map((p) => (p.id === pid ? { ...p, followerConnected: !p.followerConnected } : p)),
    };
    setLog(next);
  };

  const catchUp = (pid: number) => {
    const next: PartitionedLogState = {
      partitions: log.partitions.map((p) => ({ ...p, leader: [...p.leader], follower: [...p.follower] })),
    };
    catchUpPartitionFollower(next, pid);
    setLog(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Retry, delivery, and log tabs">
        {([
          ['retry', 'Retry Storm & Jitter'],
          ['delivery', 'Delivery Semantics'],
          ['log', 'Partitioned Log'],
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

      {tab === 'retry' ? (
        <div className="flex flex-col gap-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[var(--text-muted)]">Clients ({clients})</span>
              <input type="range" min={10} max={100} step={10} value={clients} onChange={(e) => setClients(Number(e.target.value))} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[var(--text-muted)]">Max Retries ({retries})</span>
              <input type="range" min={0} max={5} value={retries} onChange={(e) => setRetries(Number(e.target.value))} />
            </label>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['none', 'immediate', 'exponential', 'full_jitter'] as const).map((s) => (
              <Button key={s} size="sm" variant={strategy === s ? 'primary' : 'secondary'} onClick={() => setStrategy(s)}>
                {s}
              </Button>
            ))}
          </div>
          <div role="status" aria-live="polite" className="grid grid-cols-3 gap-2.5">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-[var(--text-muted)]">Total Requests</div>
              <div className="font-mono-tabular font-semibold">{retryRes.totalRequests}</div>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-[var(--text-muted)]">Amplification</div>
              <div className="font-mono-tabular font-semibold">{retryRes.amplification}x</div>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-[var(--text-muted)]">Peak Slot Wave</div>
              <div className="font-mono-tabular font-semibold">{retryRes.peakWaveRequests}</div>
            </div>
          </div>
          <p className="text-[var(--text-secondary)]">{retryRes.note}</p>
        </div>
      ) : null}

      {tab === 'delivery' ? (
        <div className="flex flex-col gap-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {(['at_most_once', 'at_least_once', 'at_least_once_idempotent'] as const).map((m) => (
              <Button key={m} size="sm" variant={delMode === m ? 'primary' : 'secondary'} onClick={() => setDelMode(m)}>
                {m}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={pktDrop ? 'primary' : 'secondary'} onClick={() => setPktDrop((v) => !v)}>
              Drop initial packet: {pktDrop ? 'YES' : 'NO'}
            </Button>
            <Button size="sm" variant={ackDrop ? 'primary' : 'secondary'} onClick={() => setAckDrop((v) => !v)}>
              Drop ACK (triggers retry): {ackDrop ? 'YES' : 'NO'}
            </Button>
          </div>
          <div role="status" aria-live="polite" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={delRes.lost ? 'danger' : delRes.duplicated ? 'warn' : 'ok'}>
                Delivered: {delRes.deliveredCount} | Business effects: {delRes.appliedCount}
              </Badge>
            </div>
            <p className="mt-2 text-[var(--text-secondary)]">{delRes.note}</p>
          </div>
        </div>
      ) : null}

      {tab === 'log' ? (
        <div className="flex flex-col gap-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="primary" onClick={() => produce('order-1')}>Produce order-1</Button>
            <Button size="sm" variant="secondary" onClick={() => produce('user-9')}>Produce user-9</Button>
            <Button size="sm" variant="secondary" onClick={() => produce('acct-4')}>Produce acct-4</Button>
            <Button size="sm" variant="ghost" onClick={() => { setLog(createPartitionedLog(3)); setSeq(1); }}>Reset</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {log.partitions.map((p) => (
              <div key={p.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Partition {p.id}</span>
                  <Badge tone={p.followerConnected ? 'ok' : 'danger'}>{p.followerConnected ? 'Follower Sync' : 'Follower Offline'}</Badge>
                </div>
                <div className="font-mono-tabular text-[11px]">Leader len={p.leader.length} | Follower len={p.follower.length}</div>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => toggleFollower(p.id)}>
                    {p.followerConnected ? 'Disconnect' : 'Reconnect'}
                  </Button>
                  <Button size="sm" variant="ghost" disabled={!p.followerConnected || p.follower.length === p.leader.length} onClick={() => catchUp(p.id)}>
                    Catch up
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <DsLabGuide
        objective="Understand retry amplification, end-to-end idempotency vs broker delivery semantics, and per-partition log ordering."
        caveat="Uses deterministic seeded PRNG (seed=42) for reproducible jitter charts; prepares directly for Step 11 (Kafka/Streaming)."
        experiments={[
          'Compare immediate vs full_jitter peak slot wave for 40 clients and 3 retries.',
          'Enable ACK drop under at_least_once vs at_least_once_idempotent and check business effects.',
          'Disconnect a partition follower, produce 2 events, reconnect, and catch up.',
        ]}
        exercises={[
          { q: 'Why does a 3-layer microservice stack with 3 retries each explode traffic?', solution: 'Multiplicative amplification: 4 * 4 * 4 = 64 downstream attempts for 1 user click.' },
          { q: 'Is exactly-once a pure network guarantee?', solution: 'No. Over unreliable networks, combine at-least-once delivery with durable consumer idempotency keys.' },
          { q: 'Where is ordering guaranteed in a partitioned log?', solution: 'Strictly within a single partition, NOT globally across different partitions.' },
        ]}
      />
    </div>
  );
}
