import clsx from 'clsx';
import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SD_LAB_SPECS } from '@/data/system-design/labs';
import { runGenericSdLab } from '@/domain/sd-sim-engines';

const GROUPS = ['All', 'Methodology & Math', 'Data & Caching', 'Distributed & Traffic', 'Domains & Review'] as const;

export function SdLabsSuite() {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All');
  const [selectedId, setSelectedId] = useState(SD_LAB_SPECS[0].id);
  const [primary, setPrimary] = useState(25);
  const [secondary, setSecondary] = useState(15);

  const visibleLabs = useMemo(
    () => (group === 'All' ? SD_LAB_SPECS : SD_LAB_SPECS.filter((l) => l.group === group)),
    [group],
  );
  const active = SD_LAB_SPECS.find((l) => l.id === selectedId) ?? visibleLabs[0] ?? SD_LAB_SPECS[0];
  const result = runGenericSdLab(active.number, primary, secondary);

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="System design lab groups">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            role="tab"
            aria-selected={group === g}
            onClick={() => setGroup(g)}
            className={clsx(
              'pressable rounded-[var(--radius-sm)] border px-2.5 py-1 cursor-pointer',
              group === g
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
            )}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-4">
        <div className="flex flex-col gap-1 max-h-[540px] overflow-y-auto pr-1">
          {visibleLabs.map((lab) => (
            <button
              key={lab.id}
              type="button"
              onClick={() => setSelectedId(lab.id)}
              className={clsx(
                'rounded-[var(--radius-sm)] border px-2.5 py-2 text-left cursor-pointer',
                lab.id === active.id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-[10px] text-[var(--accent)]">#{lab.number} · {lab.courseId}</span>
                <span className="text-[10px] capitalize text-[var(--text-muted)]">{lab.difficulty}</span>
              </div>
              <div className="mt-0.5 font-medium leading-snug">{lab.title}</div>
            </button>
          ))}
        </div>

        <section className="min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">Lab #{active.number}</Badge>
                <Badge tone="neutral">{active.group}</Badge>
                <Badge tone="ok">{active.courseId}</Badge>
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-[var(--text-primary)]">{active.title}</h3>
              <p className="mt-1 text-[var(--text-secondary)]">{active.scenario}</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => { setPrimary(25); setSecondary(15); }}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-[var(--text-primary)]">Primary scale / load parameter</span>
                <span className="font-mono-tabular text-[var(--accent)]">{primary}</span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={primary}
                onChange={(e) => setPrimary(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-[var(--text-primary)]">Secondary tuning / safety margin</span>
                <span className="font-mono-tabular text-[var(--accent)]">{secondary}</span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={secondary}
                onChange={(e) => setSecondary(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3">
              <div className="text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">Simulated Outcome</div>
              <div className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--accent)]">{result.metric}</div>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
              <div className="text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">Secondary Signal</div>
              <div className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">{result.secondaryMetric}</div>
            </div>
          </div>

          <p className="text-[var(--text-secondary)]"><strong>Simulation reading:</strong> {result.detail}</p>
          <p className="text-[11px] text-[var(--text-muted)]"><strong>Expected outcome:</strong> {active.expectedOutcome}</p>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-1 text-[11px]">
            <div><strong>Common mistake:</strong> {active.commonMistake}</div>
            <div><strong>Challenge:</strong> {active.challenge}</div>
            <div className="text-[var(--text-muted)]">{active.explanation}</div>
          </div>
        </section>
      </div>
    </div>
  );
}
