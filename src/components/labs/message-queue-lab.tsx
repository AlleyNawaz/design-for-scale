import clsx from 'clsx';
import { Pause, Play, RotateCcw, Send, Skull } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface QueueMsg {
  id: number;
  partition: number;
  retries: number;
  poison?: boolean;
}

export function MessageQueueLab() {
  const [partitions, setPartitions] = useState<QueueMsg[][]>([[], [], []]);
  const [dlq, setDlq] = useState<QueueMsg[]>([]);
  const [processed, setProcessed] = useState(0);
  const [consumerRunning, setConsumerRunning] = useState(true);
  const [nextId, setNextId] = useState(1);

  const totalLag = partitions.reduce((s, p) => s + p.length, 0);

  const produce = (count: number, poison = false) => {
    setPartitions((prev) => {
      const next = prev.map((p) => [...p]);
      for (let i = 0; i < count; i++) {
        const id = nextId + i;
        const partition = id % 3;
        next[partition].push({ id, partition, retries: 0, poison });
      }
      return next;
    });
    setNextId((id) => id + count);
  };

  const consumeStep = () => {
    if (!consumerRunning) return;
    setPartitions((prev) => {
      const next = prev.map((p) => [...p]);
      const movedToDlq: QueueMsg[] = [];
      let done = 0;

      for (const part of next) {
        const msg = part.shift();
        if (!msg) continue;
        if (msg.poison) {
          if (msg.retries >= 2) {
            movedToDlq.push({ ...msg, retries: msg.retries + 1 });
          } else {
            part.push({ ...msg, retries: msg.retries + 1 });
          }
        } else {
          done += 1;
        }
      }

      if (done > 0) setProcessed((c) => c + done);
      if (movedToDlq.length > 0) setDlq((d) => [...movedToDlq, ...d]);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button variant="primary" size="sm" onClick={() => produce(3)}>
            <Send className="h-3.5 w-3.5" />
            <span>Publish 3 events</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => produce(1, true)}>
            <Skull className="h-3.5 w-3.5 text-[var(--status-danger)]" />
            <span>Publish poison message</span>
          </Button>
          <Button
            variant={consumerRunning ? 'secondary' : 'danger'}
            size="sm"
            onClick={() => setConsumerRunning((r) => !r)}
          >
            {consumerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{consumerRunning ? 'Pause consumers' : 'Resume consumers'}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={consumeStep} disabled={!consumerRunning || totalLag === 0}>
            <span>Consume 1 batch</span>
          </Button>
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Reset queue lab"
          onClick={() => {
            setPartitions([[], [], []]);
            setDlq([]);
            setProcessed(0);
            setNextId(1);
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge tone={totalLag > 6 ? 'warn' : 'neutral'} className="font-mono-tabular">
          Consumer lag: {totalLag}
        </Badge>
        <Badge tone="ok" className="font-mono-tabular">Acked: {processed}</Badge>
        <Badge tone={dlq.length > 0 ? 'danger' : 'neutral'} className="font-mono-tabular">
          DLQ: {dlq.length}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {partitions.map((items, pIdx) => (
          <div key={pIdx} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 flex flex-col gap-2 min-h-[120px]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                partition-{pIdx}
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                {items.length} queued
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {items.length === 0 ? (
                <span className="text-[11px] text-[var(--text-muted)]">Caught up</span>
              ) : (
                items.map((m) => (
                  <span
                    key={m.id}
                    className={clsx(
                      'rounded px-2 py-0.5 font-mono-tabular text-[11px] border',
                      m.poison
                        ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]',
                    )}
                  >
                    #{m.id}{m.retries > 0 ? ` r${m.retries}` : ''}
                  </span>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {dlq.length > 0 ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-3 text-xs">
          <div className="font-semibold text-[var(--status-danger)]">Dead-letter queue (DLQ)</div>
          <p className="mt-1 text-[var(--text-secondary)]">
            Poison messages exceeded 2 retries and were isolated so healthy events keep flowing: {dlq.map((m) => `#${m.id}`).join(', ')}.
          </p>
        </div>
      ) : null}
    </div>
  );
}
