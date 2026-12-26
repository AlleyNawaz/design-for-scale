import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { simulateBackpressure, tumbleAggregate, type TimedEvent } from '@/domain/messaging-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

const BASE_EVENTS: TimedEvent[] = [
  { id: 'e1', eventTimeSec: 2, value: 10 },
  { id: 'e2', eventTimeSec: 8, value: 15 },
  { id: 'e3', eventTimeSec: 12, value: 20 },
  { id: 'e4', eventTimeSec: 17, value: 5 },
];

export function StreamWindowsOutboxLab() {
  const [watermark, setWatermark] = useState(10);
  const [lateness, setLateness] = useState(0);
  const [prodRate, setProdRate] = useState(120);
  const [workers, setWorkers] = useState(2);
  const [outboxStep, setOutboxStep] = useState(0);

  const agg = tumbleAggregate(BASE_EVENTS, 10, watermark, lateness);
  const bp = simulateBackpressure(prodRate, 50, workers, 5, 100);

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Tumbling 10s Windows &amp; Event-Time Watermark</div>
        <div className="flex flex-wrap gap-2 items-center">
          <Button size="sm" variant="secondary" onClick={() => setWatermark((w) => (w >= 25 ? 0 : w + 5))}>Watermark: {watermark}s</Button>
          <Button size="sm" variant="secondary" onClick={() => setLateness((l) => (l === 0 ? 10 : 0))}>Allowed lateness: {lateness}s</Button>
          <Badge tone={agg.droppedLate.length > 0 ? 'warn' : 'ok'}>Late dropped: {agg.droppedLate.length}</Badge>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular text-[var(--text-secondary)]">
          Windows: {Object.entries(agg.windows).map(([k, v]) => `${k}=${v}`).join(' | ') || 'none'}
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Backpressure Backlog (5s burst, 50/s per worker, cap=100)</div>
        <div className="flex flex-wrap gap-2 items-center">
          <Button size="sm" variant="secondary" onClick={() => setProdRate((r) => (r >= 200 ? 80 : r + 40))}>Producer: {prodRate}/s</Button>
          <Button size="sm" variant="secondary" onClick={() => setWorkers((w) => (w >= 5 ? 1 : w + 1))}>Workers: {workers}</Button>
          <Badge tone={bp.saturated ? 'danger' : 'ok'}>Drain: {bp.totalDrainRate}/s | Backlog: {bp.finalBacklog} | Dropped: {bp.dropped}</Badge>
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Transactional Outbox Relay Step-Through</div>
        <div className="flex flex-wrap gap-1.5">
          {['0: Idle', '1: ACID DB + Outbox', '2: Relay Publish', '3: Crash before mark', '4: Dup Re-send + Idemp'].map((lbl, idx) => (
            <Button key={lbl} size="sm" variant={outboxStep === idx ? 'primary' : 'secondary'} onClick={() => setOutboxStep(idx)}>{lbl}</Button>
          ))}
        </div>
        <p className="text-[var(--text-secondary)]">
          {outboxStep === 0 && 'Ready to commit order row and outbox event atomically.'}
          {outboxStep === 1 && 'One local SQL transaction inserts order + outbox_event together (zero dual-write loss).'}
          {outboxStep === 2 && 'Separate relay reads unpublished rows (SKIP LOCKED) and pushes to broker.'}
          {outboxStep === 3 && 'Crash after broker ACK before updating published_at leaves row pending.'}
          {outboxStep === 4 && 'Restarted relay publishes again; consumer idempotency key prevents duplicate side effects.'}
        </p>
      </div>

      <DsLabGuide
        objective="Understand event-time watermarks, late event trade-offs, backpressure saturation, and Transactional Outbox recovery."
        caveat="Watermark acts as a progress heuristic, NOT a proof that zero older events can ever arrive later."
        experiments={[
          'Set Watermark=15s with Allowed lateness=0s to watch e1(t=2s) drop; raise lateness to 10s to recover it.',
          'Scale Producer above Workers * 50/s and observe backlog saturating queue cap.',
        ]}
        exercises={[
          { q: 'Why does enlarging queue RAM alone not fix backpressure?', solution: 'If arrival rate exceeds drain rate sustainably, the queue still fills and only delays OOM or timeout failure.' },
          { q: 'Event time vs processing time?', solution: 'Event time is when the user action occurred; processing time is when the server received it.' },
          { q: 'Does Outbox eliminate the need for idempotent consumers?', solution: 'No! Crashes between relay publish and mark-sent emit duplicate messages.' },
        ]}
      />
    </div>
  );
}
