import clsx from 'clsx';
import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { fnv1aHash } from '@/domain/lab-engines';

const BUCKETS = 7;
const SORTED_ARRAY = [4, 9, 15, 22, 28, 35, 41, 49, 56, 63, 72, 84, 91, 99];

export function DsaHashingLab() {
  const [strategy, setStrategy] = useState<'chaining' | 'probing'>('chaining');
  const [keyInput, setKeyInput] = useState('redis');
  const [keys, setKeys] = useState<string[]>(['api', 'auth', 'cdn', 'cache', 'db']);
  const [searchTarget, setSearchTarget] = useState(63);

  const table = useMemo(() => {
    const slots: string[][] = Array.from({ length: BUCKETS }, () => []);
    let collisions = 0;
    for (const k of keys) {
      const base = fnv1aHash(k) % BUCKETS;
      if (strategy === 'chaining') {
        if (slots[base].length > 0) collisions += 1;
        slots[base].push(k);
      } else {
        let placed = false;
        for (let step = 0; step < BUCKETS; step++) {
          const idx = (base + step) % BUCKETS;
          if (slots[idx].length === 0) {
            slots[idx].push(k);
            if (step > 0) collisions += 1;
            placed = true;
            break;
          }
        }
        if (!placed) collisions += 1;
      }
    }
    return { slots, collisions };
  }, [keys, strategy]);

  const binaryTrace = useMemo(() => {
    let lo = 0;
    let hi = SORTED_ARRAY.length - 1;
    const steps: Array<{ lo: number; hi: number; mid: number; val: number; verdict: string }> = [];
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const val = SORTED_ARRAY[mid];
      if (val === searchTarget) {
        steps.push({ lo, hi, mid, val, verdict: 'FOUND' });
        break;
      } else if (val < searchTarget) {
        steps.push({ lo, hi, mid, val, verdict: `${val} < ${searchTarget} → go right` });
        lo = mid + 1;
      } else {
        steps.push({ lo, hi, mid, val, verdict: `${val} > ${searchTarget} → go left` });
        hi = mid - 1;
      }
    }
    return steps;
  }, [searchTarget]);

  const insertKey = () => {
    const clean = keyInput.trim();
    if (!clean || keys.includes(clean) || keys.length >= BUCKETS) return;
    setKeys((prev) => [...prev, clean]);
    setKeyInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Hash Table collisions (7 buckets)
          </h3>
          <Badge tone={table.collisions > 0 ? 'warn' : 'ok'} className="font-mono-tabular">
            {table.collisions} {table.collisions === 1 ? 'collision' : 'collisions'} · load {(keys.length / BUCKETS).toFixed(2)}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStrategy('chaining')}
            className={clsx(
              'pressable h-7 rounded-[var(--radius-sm)] border px-2.5 text-xs cursor-pointer',
              strategy === 'chaining' ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium' : 'border-[var(--border-subtle)] text-[var(--text-secondary)]',
            )}
          >
            Separate Chaining
          </button>
          <button
            type="button"
            onClick={() => setStrategy('probing')}
            className={clsx(
              'pressable h-7 rounded-[var(--radius-sm)] border px-2.5 text-xs cursor-pointer',
              strategy === 'probing' ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium' : 'border-[var(--border-subtle)] text-[var(--text-secondary)]',
            )}
          >
            Linear Probing
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Input
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Insert key..."
            className="h-8 text-xs"
            onKeyDown={(e) => {
              if (e.key === 'Enter') insertKey();
            }}
          />
          <Button variant="primary" size="sm" onClick={insertKey} disabled={keys.length >= BUCKETS}>
            Insert
          </Button>
          <Button variant="ghost" size="icon" aria-label="Reset hash table" onClick={() => setKeys(['api', 'auth', 'cdn', 'cache', 'db'])}>
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="flex flex-col gap-1.5 font-mono-tabular text-xs">
          {table.slots.map((bucket, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5"
            >
              <span className="w-8 shrink-0 text-[var(--text-muted)]">[{idx}]</span>
              <div className="flex flex-wrap gap-1.5">
                {bucket.length === 0 ? (
                  <span className="text-[var(--text-muted)] opacity-50">empty</span>
                ) : (
                  bucket.map((item) => (
                    <span key={item} className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[var(--accent)]">
                      {item}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Binary Search trace (14 sorted items)
          </h3>
          <Badge tone="accent" className="font-mono-tabular">
            {binaryTrace.length} checks vs {SORTED_ARRAY.length} worst-case linear
          </Badge>
        </div>

        <div className="flex flex-wrap gap-1">
          {SORTED_ARRAY.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setSearchTarget(v)}
              className={clsx(
                'pressable h-7 min-w-[32px] rounded border font-mono-tabular text-xs cursor-pointer',
                searchTarget === v
                  ? 'border-[var(--status-ok)] bg-[var(--status-ok-soft)] text-[var(--status-ok)] font-semibold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
              )}
            >
              {v}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1.5 font-mono-tabular text-xs">
          {binaryTrace.map((s, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2"
            >
              <span className="text-[var(--text-muted)]">
                #{idx + 1} [lo={s.lo}, hi={s.hi}] mid={s.mid} (val={s.val})
              </span>
              <span className={s.verdict === 'FOUND' ? 'text-[var(--status-ok)] font-semibold' : 'text-[var(--accent)]'}>
                {s.verdict}
              </span>
            </div>
          ))}
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Every comparison halves the remaining range — scaling from 14 items to 1,000,000 items takes at most 20 comparisons.
        </p>
      </section>
    </div>
  );
}
