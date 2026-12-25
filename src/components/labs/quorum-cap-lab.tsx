import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Field } from '@/components/ui/field';

export function QuorumCapLab() {
  const [n, setN] = useState(5);
  const [w, setW] = useState(3);
  const [r, setR] = useState(3);
  const [partitioned, setPartitioned] = useState(false);

  const clampedW = Math.min(w, n);
  const clampedR = Math.min(r, n);
  const overlap = clampedR + clampedW > n;
  const maxFailuresWrite = n - clampedW;
  const sideA = Math.ceil(n / 2);
  const sideB = n - sideA;
  const minorityBlocked = partitioned && sideB < clampedW;
  const splitBrainRisk = partitioned && clampedW <= sideB;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
        <Field label="Replicas (N)" htmlFor="q-n" action={<span className="font-mono-tabular text-xs">{n}</span>}>
          <input id="q-n" type="range" min={3} max={7} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} className="dfs-range" />
        </Field>
        <Field label="Write quorum (W)" htmlFor="q-w" action={<span className="font-mono-tabular text-xs">{clampedW}</span>}>
          <input id="q-w" type="range" min={1} max={n} step={1} value={clampedW} onChange={(e) => setW(Number(e.target.value))} className="dfs-range" />
        </Field>
        <Field label="Read quorum (R)" htmlFor="q-r" action={<span className="font-mono-tabular text-xs">{clampedR}</span>}>
          <input id="q-r" type="range" min={1} max={n} step={1} value={clampedR} onChange={(e) => setR(Number(e.target.value))} className="dfs-range" />
        </Field>
        <label className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 cursor-pointer">
          <span className="text-xs font-medium text-[var(--text-primary)]">Inject partition</span>
          <input type="checkbox" checked={partitioned} onChange={(e) => setPartitioned(e.target.checked)} className="h-4 w-4 accent-[var(--status-danger)]" />
        </label>
      </div>

      {/* Node split visualization */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              {partitioned ? `Zone A (${sideA} nodes — majority)` : `Healthy cluster (${n} nodes)`}
            </span>
            <Badge tone={sideA >= clampedW ? 'ok' : 'danger'}>
              {sideA >= clampedW ? 'Writes OK' : 'Blocked'}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: partitioned ? sideA : n }).map((_, i) => (
              <div
                key={i}
                className={clsx(
                  'rounded-[var(--radius-sm)] border px-3 py-2 font-mono-tabular text-xs',
                  i < clampedW
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]',
                )}
              >
                n{i + 1} {i < clampedW ? '· W' : ''}
              </div>
            ))}
          </div>
        </div>

        {partitioned ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Zone B ({sideB} nodes — isolated)
              </span>
              <Badge tone={splitBrainRisk ? 'danger' : 'warn'}>
                {splitBrainRisk ? 'Split-brain risk!' : 'CP rejects writes'}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: sideB }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[var(--radius-sm)] border border-[var(--status-danger-border)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-secondary)]"
                >
                  n{sideA + i + 1}
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] leading-snug text-[var(--text-secondary)]">
              {splitBrainRisk
                ? `W=${clampedW} is small enough that BOTH sides can accept conflicting writes concurrently!`
                : minorityBlocked
                  ? `Only ${sideB} nodes reachable (< W=${clampedW}), so Zone B refuses writes to preserve consistency.`
                  : 'Cluster operates safely.'}
            </p>
          </div>
        ) : (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">Quorum overlap (R + W &gt; N)</span>
              <Badge tone={overlap ? 'ok' : 'warn'} className="font-mono-tabular">
                {clampedR} + {clampedW} = {clampedR + clampedW} {overlap ? '>' : '≤'} {n}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)]">Node failures tolerated (writes)</span>
              <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">{maxFailuresWrite}</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Toggle &ldquo;Inject partition&rdquo; to simulate losing cross-AZ network links and observe CP vs AP behavior.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
