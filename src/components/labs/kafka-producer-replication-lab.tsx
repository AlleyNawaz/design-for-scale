import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { checkIsrWrite, simulateProducerProfile } from '@/domain/messaging-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function KafkaProducerReplicationLab() {
  const [batchSizeKb, setBatchSizeKb] = useState(32);
  const [lingerMs, setLingerMs] = useState(10);
  const [acks, setAcks] = useState<'0' | '1' | 'all'>('all');
  const [compression, setCompression] = useState<'none' | 'lz4' | 'zstd'>('lz4');
  const [idempotent, setIdempotent] = useState(true);
  const [aliveIsr, setAliveIsr] = useState(3);
  const [minIsr, setMinIsr] = useState(2);

  const prof = simulateProducerProfile({ batchSizeKb, lingerMs, acks, compression, idempotent });
  const isr = checkIsrWrite(acks, minIsr, aliveIsr);

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-[var(--text-muted)]">Batch Size ({batchSizeKb} KB)</span>
          <input type="range" min={16} max={128} step={16} value={batchSizeKb} onChange={(e) => setBatchSizeKb(Number(e.target.value))} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[var(--text-muted)]">linger.ms ({lingerMs} ms)</span>
          <input type="range" min={0} max={50} step={5} value={lingerMs} onChange={(e) => setLingerMs(Number(e.target.value))} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {(['0', '1', 'all'] as const).map((a) => (
          <Button key={a} size="sm" variant={acks === a ? 'primary' : 'secondary'} onClick={() => setAcks(a)}>acks={a}</Button>
        ))}
        {(['none', 'lz4', 'zstd'] as const).map((c) => (
          <Button key={c} size="sm" variant={compression === c ? 'primary' : 'ghost'} onClick={() => setCompression(c)}>{c}</Button>
        ))}
        <Button size="sm" variant={idempotent ? 'primary' : 'secondary'} onClick={() => setIdempotent((v) => !v)}>
          Idempotent: {idempotent ? 'ON' : 'OFF'}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setAliveIsr((n) => (n <= 0 ? 3 : n - 1))}>Alive ISR: {aliveIsr}/3</Button>
        <Button size="sm" variant="secondary" onClick={() => setMinIsr((m) => (m === 2 ? 1 : 2))}>min.insync.replicas: {minIsr}</Button>
        <Badge tone={isr.accepted ? 'ok' : 'danger'}>{isr.accepted ? 'Write Accepted' : 'NotEnoughReplicas'}</Badge>
      </div>

      <div role="status" aria-live="polite" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="font-semibold">Simulated Producer Trade-off (NOT benchmark)</div>
          <div className="mt-1 font-mono-tabular">Est batch latency: {prof.estBatchLatencyMs} ms | Throughput index: {prof.estThroughputScore}</div>
          <p className="mt-1 text-[var(--text-secondary)]">{prof.durabilityNote}</p>
          <p className="mt-1 text-[var(--text-muted)]">{prof.duplicateSafety}</p>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="font-semibold">ISR Replication Outcome</div>
          <p className="mt-1 text-[var(--text-secondary)]">{isr.note}</p>
        </div>
      </div>

      <DsLabGuide
        objective="Understand batching/linger/compression/acks trade-offs and how min.insync.replicas protects durability under broker failures."
        caveat="Numbers are relative teaching heuristics only, NOT real cluster benchmarks."
        experiments={[
          'Set acks=all, min.insync.replicas=2, then drop Alive ISR from 3 -> 2 -> 1 to trigger NotEnoughReplicas.',
          'Compare linger.ms=0 vs 40ms with lz4 compression to observe latency vs throughput trade-off.',
        ]}
        exercises={[
          { q: 'Why does acks=all still risk losing data if min.insync.replicas=1?', solution: 'If only the leader is in-sync when it crashes, no follower holds the acknowledged message.' },
          { q: 'What does enable.idempotence=true prevent?', solution: 'Duplicate writes caused by network retries inside one producer session and partition.' },
          { q: 'Does acks=all guarantee end-to-end DB+Kafka atomicity?', solution: 'No. Use Transactional Outbox to couple DB commits with event publishing.' },
        ]}
      />
    </div>
  );
}
