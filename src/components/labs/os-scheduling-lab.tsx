import clsx from 'clsx';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { scheduleProcesses, type ScheduledProcess } from '@/domain/lab-engines';

const WORKLOAD: ScheduledProcess[] = [
  { id: 'P1', arrival: 0, burst: 6 },
  { id: 'P2', arrival: 1, burst: 2 },
  { id: 'P3', arrival: 2, burst: 4 },
  { id: 'P4', arrival: 3, burst: 1 },
];

const COLORS: Record<string, string> = {
  P1: 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)]',
  P2: 'bg-[var(--status-ok-soft)] border-[var(--status-ok-border)] text-[var(--status-ok)]',
  P3: 'bg-[var(--status-warn-soft)] border-[var(--status-warn-border)] text-[var(--status-warn)]',
  P4: 'bg-[var(--status-danger-soft)] border-[var(--status-danger-border)] text-[var(--status-danger)]',
};

export function OsSchedulingLab() {
  const [algo, setAlgo] = useState<'fcfs' | 'sjf' | 'rr'>('rr');
  const [quantum, setQuantum] = useState(2);
  const [lockOrdered, setLockOrdered] = useState(false);

  const result = useMemo(
    () => scheduleProcesses(WORKLOAD, algo, quantum),
    [algo, quantum],
  );
  const totalTime = result.slices[result.slices.length - 1]?.end ?? 1;

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {([
              ['fcfs', 'FCFS'],
              ['sjf', 'SJF (non-preemptive)'],
              ['rr', 'Round Robin'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setAlgo(id)}
                className={clsx(
                  'pressable h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer',
                  algo === id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {algo === 'rr' ? (
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>Quantum:</span>
              <input
                type="range"
                min={1}
                max={6}
                value={quantum}
                onChange={(e) => setQuantum(Number(e.target.value))}
                className="accent-[var(--accent)]"
              />
              <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">{quantum}</span>
            </label>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2 text-[11px] font-mono-tabular text-[var(--text-muted)]">
          {WORKLOAD.map((p) => (
            <span key={p.id} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5">
              {p.id}: arrival={p.arrival}, burst={p.burst}
            </span>
          ))}
        </div>

        {/* Gantt chart */}
        <div className="overflow-x-auto pb-1">
          <div className="flex min-w-[460px] gap-1">
            {result.slices.map((s, idx) => {
              const widthPct = ((s.end - s.start) / totalTime) * 100;
              return (
                <div
                  key={`${s.processId}-${idx}`}
                  style={{ width: `${Math.max(widthPct, 6)}%` }}
                  className={clsx(
                    'flex flex-col items-center justify-center rounded-[var(--radius-sm)] border py-2.5 text-xs font-mono-tabular font-semibold',
                    COLORS[s.processId],
                  )}
                >
                  <span>{s.processId}</span>
                  <span className="text-[10px] opacity-80">{s.start}→{s.end}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <div className="text-[11px] text-[var(--text-muted)]">Avg waiting time</div>
            <div className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">
              {result.avgWaiting} units
            </div>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <div className="text-[11px] text-[var(--text-muted)]">Avg turnaround time</div>
            <div className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--accent)]">
              {result.avgTurnaround} units
            </div>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <div className="text-[11px] text-[var(--text-muted)]">Context switches</div>
            <div className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">
              {Math.max(0, result.slices.length - 1)}
            </div>
          </div>
        </div>
      </section>

      {/* Deadlock Wait-For-Graph toggle */}
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Deadlock Wait-For-Graph check
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Compare inconsistent lock acquisition against strict global lock ordering (`A → B`).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={lockOrdered ? 'ok' : 'danger'}>
              {lockOrdered ? 'Deadlock impossible' : 'Cycle detected!'}
            </Badge>
            <button
              type="button"
              onClick={() => setLockOrdered((v) => !v)}
              className="pressable h-8 rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--accent-soft)] px-3 text-xs font-medium text-[var(--accent)] cursor-pointer"
            >
              {lockOrdered ? 'Break lock order' : 'Apply global lock order'}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono-tabular text-xs">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <div className="font-semibold text-[var(--text-primary)]">Thread 1</div>
            <div className="mt-1 text-[var(--text-secondary)]">
              {lockOrdered
                ? '1. lock(A) → 2. lock(B) → commit → unlock'
                : '1. lock(A) → waiting for lock(B) held by Thread 2'}
            </div>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <div className="font-semibold text-[var(--text-primary)]">Thread 2</div>
            <div className="mt-1 text-[var(--text-secondary)]">
              {lockOrdered
                ? '1. waits for lock(A) → then lock(B) → commit'
                : '1. lock(B) → waiting for lock(A) held by Thread 1'}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
