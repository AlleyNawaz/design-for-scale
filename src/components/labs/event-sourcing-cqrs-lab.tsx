import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { replayAccountEvents, type AccountEvent } from '@/domain/messaging-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function EventSourcingCqrsLab() {
  const [events, setEvents] = useState<AccountEvent[]>([
    { seq: 1, type: 'deposit', amount: 100 },
  ]);
  const [snapshot, setSnapshot] = useState<{ uptoSeq: number; balance: number } | undefined>(undefined);
  const [readModelBalance, setReadModelBalance] = useState(100);
  const [readLag, setReadLag] = useState(0);

  const writeState = replayAccountEvents(events, snapshot);

  const append = (type: 'deposit' | 'withdraw', amount: number) => {
    const seq = events.length + 1;
    setEvents((prev) => [...prev, { seq, type, amount }]);
    setReadLag((l) => l + 1);
  };

  const syncProjection = () => {
    const rebuilt = replayAccountEvents(events);
    setReadModelBalance(rebuilt.balance);
    setReadLag(0);
  };

  const takeSnapshot = () => {
    const cur = replayAccountEvents(events);
    setSnapshot({ uptoSeq: events.length, balance: cur.balance });
  };

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="primary" onClick={() => append('deposit', 50)}>+ Deposit $50</Button>
        <Button size="sm" variant="secondary" onClick={() => append('withdraw', 20)}>- Withdraw $20</Button>
        <Button size="sm" variant="secondary" onClick={takeSnapshot}>Save Snapshot (seq {events.length})</Button>
        <Button size="sm" variant="secondary" onClick={syncProjection}>Project to Read Model ({readLag} lagging)</Button>
        <Button size="sm" variant="ghost" onClick={() => { setEvents([{ seq: 1, type: 'deposit', amount: 100 }]); setSnapshot(undefined); setReadModelBalance(100); setReadLag(0); }}>
          Reset
        </Button>
      </div>

      <div role="status" aria-live="polite" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Write Model (Event Log Replay)</div>
          <div className="mt-1 font-mono-tabular text-base font-semibold">${writeState.balance}</div>
          <div className="text-[11px] text-[var(--text-muted)]">Replayed {writeState.eventsApplied} event(s) {snapshot ? `from snap#${snapshot.uptoSeq}` : 'from scratch'}</div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">CQRS Read Model (Projection)</div>
          <div className="mt-1 font-mono-tabular text-base font-semibold">${readModelBalance}</div>
          <Badge className="mt-1" tone={readLag > 0 ? 'warn' : 'ok'}>
            {readLag > 0 ? `Eventual lag: ${readLag} event(s)` : 'Caught up'}
          </Badge>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Append-Only Event Store ({events.length})</div>
          <div className="mt-1 font-mono-tabular text-[11px] max-h-16 overflow-y-auto text-[var(--text-secondary)]">
            {events.map((e) => `#${e.seq} ${e.type} $${e.amount}`).join(' | ')}
          </div>
        </div>
      </div>

      <DsLabGuide
        objective="Experience immutable event replay, snapshot acceleration, and temporary CQRS write-vs-read divergence."
        caveat="Simulated single-account ledger; never use Event Sourcing where plain CRUD tables cleanly fit business requirements."
        experiments={[
          'Deposit +$50 twice WITHOUT clicking Project: observe Write Model=$200 vs Read Model=$100 (CQRS lag).',
          'Take a Snapshot, append more events, and note Replay applies fewer events while keeping identical balance.',
        ]}
        exercises={[
          { q: 'Does CQRS require Event Sourcing?', solution: 'No! You can separate read replicas/projections from normalized write tables without storing every change as an event stream.' },
          { q: 'Why is Event Sourcing not the same as debug logging?', solution: 'Event streams are the authoritative source of truth used to rebuild business state, not throwaway diagnostic text.' },
          { q: 'How do snapshots speed recovery?', solution: 'They cache aggregate state at sequence K so replay only folds events > K instead of the entire history.' },
        ]}
      />
    </div>
  );
}
