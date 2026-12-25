import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const LEAVES = [
  [12, 18, 24],
  [31, 42, 55],
  [63, 74, 88],
  [91, 105, 118],
];
const INTERNAL_MAX = [24, 55, 88, 118];

type Isolation = 'read-committed' | 'repeatable-read' | 'serializable';

const ISOLATION_MATRIX: Record<Isolation, Array<{ name: string; allowed: boolean; note: string }>> = {
  'read-committed': [
    { name: 'Dirty read', allowed: false, note: 'Uncommitted writes stay hidden.' },
    { name: 'Non-repeatable read', allowed: true, note: 'Re-reading a row can see another committed update.' },
    { name: 'Write skew', allowed: true, note: 'Disjoint concurrent writes can break shared invariants.' },
  ],
  'repeatable-read': [
    { name: 'Dirty read', allowed: false, note: 'Blocked by MVCC snapshot.' },
    { name: 'Non-repeatable read', allowed: false, note: 'Snapshot stays fixed for the transaction.' },
    { name: 'Write skew', allowed: true, note: 'Two doctors can still both go off-call simultaneously.' },
  ],
  serializable: [
    { name: 'Dirty read', allowed: false, note: 'Prevented.' },
    { name: 'Non-repeatable read', allowed: false, note: 'Prevented.' },
    { name: 'Write skew', allowed: false, note: 'SSI detects conflict and aborts one tx with 40001 for retry.' },
  ],
};

export function BTreeAcidLab() {
  const [target, setTarget] = useState(74);
  const [isolation, setIsolation] = useState<Isolation>('read-committed');

  const chosenBranch = INTERNAL_MAX.findIndex((m) => target <= m);
  const branchIndex = chosenBranch === -1 ? LEAVES.length - 1 : chosenBranch;
  const leaf = LEAVES[branchIndex];
  const found = leaf.includes(target);

  return (
    <div className="flex flex-col gap-6">
      {/* B-Tree lookup path */}
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              B+Tree lookup path vs sequential scan
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Pick a key to trace the exact 2-hop index path instead of scanning all 12 rows.
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {[18, 42, 74, 99, 105].map((k) => (
              <Button
                key={k}
                variant={target === k ? 'primary' : 'secondary'}
                size="sm"
                className="font-mono-tabular h-7 px-2"
                onClick={() => setTarget(k)}
              >
                {k}
              </Button>
            ))}
          </div>
        </div>

        {/* Root node */}
        <div className="flex flex-col items-center gap-3">
          <div className="rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2 font-mono-tabular text-xs text-[var(--text-primary)]">
            Root page max keys: [ {INTERNAL_MAX.join(' | ')} ]
          </div>

          <div className="grid w-full grid-cols-2 md:grid-cols-4 gap-2.5">
            {LEAVES.map((keys, idx) => {
              const active = idx === branchIndex;
              return (
                <div
                  key={idx}
                  className={clsx(
                    'rounded-[var(--radius-sm)] border p-2.5 font-mono-tabular text-xs text-center',
                    active
                      ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] opacity-60',
                  )}
                >
                  <div className="text-[10px] mb-1">Leaf page {idx + 1}</div>
                  <div>{keys.join(' · ')}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular pt-2 border-t border-[var(--border-subtle)]">
          <span className="text-[var(--text-secondary)]">
            Index lookup: <strong>2 page reads</strong> ({found ? `FOUND key ${target}` : `NOT FOUND (${target})`})
          </span>
          <span className="text-[var(--text-muted)]">Sequential scan: 4 pages (all 12 rows)</span>
        </div>
      </section>

      {/* Isolation anomalies */}
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            SQL isolation level anomaly checker
          </h3>
          <div className="flex flex-wrap gap-1">
            {([
              ['read-committed', 'Read Committed'],
              ['repeatable-read', 'Repeatable Read'],
              ['serializable', 'Serializable'],
            ] as Array<[Isolation, string]>).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setIsolation(id)}
                className={clsx(
                  'pressable h-8 rounded-[var(--radius-sm)] border px-2.5 text-xs cursor-pointer',
                  isolation === id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {ISOLATION_MATRIX[isolation].map((item) => (
            <div
              key={item.name}
              className={clsx(
                'rounded-[var(--radius-sm)] border p-3',
                item.allowed
                  ? 'border-[var(--status-warn-border)] bg-[var(--status-warn-soft)]'
                  : 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)]',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">{item.name}</span>
                <Badge tone={item.allowed ? 'warn' : 'ok'}>
                  {item.allowed ? 'Possible' : 'Prevented'}
                </Badge>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-[var(--text-secondary)]">{item.note}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
