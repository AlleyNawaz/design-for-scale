import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { assignPartitions, computeConsumerLag } from '@/domain/messaging-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function KafkaPartitionsGroupsLab() {
  const [partitions, setPartitions] = useState(4);
  const [consumerCount, setConsumerCount] = useState(3);
  const [strategy, setStrategy] = useState<'round-robin' | 'range'>('round-robin');
  const [produced, setProduced] = useState<number[]>([25, 25, 25, 25]);
  const [committed, setCommitted] = useState<number[]>([15, 25, 10, 20]);

  const consumers = Array.from({ length: consumerCount }, (_, i) => `c${i + 1}`);
  const assignment = assignPartitions(partitions, consumers, strategy);
  const lag = computeConsumerLag(produced.slice(0, partitions), committed.slice(0, partitions));

  const produceBurst = () => {
    setProduced((prev) => {
      const next = [...prev];
      while (next.length < 8) next.push(0);
      for (let i = 0; i < partitions; i++) next[i] += 10;
      return next;
    });
  };

  const drainStep = () => {
    setCommitted((prev) => {
      const next = [...prev];
      while (next.length < 8) next.push(0);
      for (let i = 0; i < partitions; i++) {
        next[i] = Math.min(produced[i] ?? 0, next[i] + 10);
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setPartitions((p) => (p >= 8 ? 2 : p + 1))}>Partitions: {partitions}</Button>
        <Button size="sm" variant="secondary" onClick={() => setConsumerCount((c) => (c >= 8 ? 1 : c + 1))}>Consumers: {consumerCount}</Button>
        <Button size="sm" variant="secondary" onClick={() => setStrategy((s) => (s === 'round-robin' ? 'range' : 'round-robin'))}>
          Strategy: {strategy}
        </Button>
        <Button size="sm" variant="primary" onClick={produceBurst}>Produce +10/part</Button>
        <Button size="sm" variant="secondary" onClick={drainStep}>Consume +10/part</Button>
        <Badge tone={consumerCount > partitions ? 'warn' : 'ok'}>
          {consumerCount > partitions ? `${consumerCount - partitions} idle consumer(s)` : `Lag: ${lag}`}
        </Badge>
      </div>

      <div role="status" aria-live="polite" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {consumers.map((c) => (
          <div key={c} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="flex items-center justify-between font-semibold">
              <span>Consumer {c}</span>
              <Badge tone={assignment[c].length === 0 ? 'warn' : 'ok'}>
                {assignment[c].length === 0 ? 'Idle' : `${assignment[c].length} part`}
              </Badge>
            </div>
            <div className="mt-1.5 font-mono-tabular text-[var(--text-secondary)]">
              Assigned: {assignment[c].length ? assignment[c].map((p) => `P${p}`).join(', ') : 'none'}
            </div>
          </div>
        ))}
      </div>

      <DsLabGuide
        objective="Visualize Kafka consumer group partition ownership, rebalancing strategies, idle consumers, and lag."
        caveat="Real Kafka adds cooperative sticky rebalancing and static group membership to reduce stop-the-world pauses."
        experiments={[
          'Increase Consumers above Partitions and confirm extra consumers go Idle.',
          'Toggle round-robin vs range with 5 partitions and 3 consumers to compare balance.',
          'Click Produce +10/part and observe Lag climb until Consume catches up.',
        ]}
        exercises={[
          { q: 'Why cannot two consumers in one group share one partition?', solution: 'Sharing breaks per-partition ordering and complicates single-offset commit tracking.' },
          { q: 'What is consumer lag?', solution: 'The sum of (logEndOffset - committedOffset) across assigned partitions.' },
          { q: 'How do two teams read the exact same topic independently?', solution: 'Each team runs its own separate Consumer Group with independent committed offsets.' },
        ]}
      />
    </div>
  );
}
