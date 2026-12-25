import clsx from 'clsx';
import { RotateCcw, Zap } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Policy = 'LRU' | 'LFU';

interface Entry {
  key: string;
  hits: number;
  lastUsed: number;
}

const KEYS = ['home', 'user:42', 'feed:top', 'sku:9', 'cfg', 'promo', 'search', 'cart'];

export function CachingLab() {
  const [policy, setPolicy] = useState<Policy>('LRU');
  const [capacity, setCapacity] = useState(4);
  const [entries, setEntries] = useState<Entry[]>([
    { key: 'home', hits: 4, lastUsed: 3 },
    { key: 'user:42', hits: 2, lastUsed: 2 },
    { key: 'feed:top', hits: 1, lastUsed: 1 },
  ]);
  const [tick, setTick] = useState(4);
  const [stats, setStats] = useState({ hits: 0, misses: 0, evictions: 0, dbStampede: 0 });
  const [lastEvent, setLastEvent] = useState('Click any key to simulate a cache lookup.');

  const accessKey = (key: string) => {
    const nextTick = tick + 1;
    setTick(nextTick);
    const existing = entries.find((e) => e.key === key);

    if (existing) {
      setEntries((prev) =>
        prev.map((e) => (e.key === key ? { ...e, hits: e.hits + 1, lastUsed: nextTick } : e)),
      );
      setStats((s) => ({ ...s, hits: s.hits + 1 }));
      setLastEvent(`HIT "${key}" — served from RAM in ~1 ms.`);
      return;
    }

    const next = [...entries];
    let evictedMsg = '';
    let evictDelta = 0;

    if (next.length >= capacity) {
      next.sort((a, b) =>
        policy === 'LRU'
          ? a.lastUsed - b.lastUsed
          : a.hits - b.hits || a.lastUsed - b.lastUsed,
      );
      const removed = next.shift()!;
      evictedMsg = ` Evicted "${removed.key}" (${policy}).`;
      evictDelta = 1;
    }

    next.push({ key, hits: 1, lastUsed: nextTick });
    setEntries(next);
    setStats((s) => ({ ...s, misses: s.misses + 1, evictions: s.evictions + evictDelta }));
    setLastEvent(`MISS "${key}" — queried DB (~25 ms) & cached.${evictedMsg}`);
  };

  const triggerStampede = (coalesced: boolean) => {
    const dbHits = coalesced ? 1 : 20;
    setStats((s) => ({ ...s, misses: s.misses + 20, dbStampede: s.dbStampede + dbHits }));
    setLastEvent(
      coalesced
        ? 'Singleflight enabled: 20 simultaneous misses on "home" collapsed into 1 DB query.'
        : 'Stampede! 20 simultaneous misses bypassed the cache and hammered the DB with 20 identical queries.',
    );
  };

  const total = stats.hits + stats.misses;
  const hitRate = total > 0 ? Math.round((stats.hits / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['LRU', 'LFU'] as Policy[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPolicy(p)}
              className={clsx(
                'pressable h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-mono-tabular cursor-pointer',
                policy === p
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
              )}
            >
              {p}
            </button>
          ))}
          <select
            aria-label="Cache capacity"
            value={capacity}
            onChange={(e) => {
              const cap = Number(e.target.value);
              setCapacity(cap);
              setEntries((prev) => prev.slice(0, cap));
            }}
            className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-mono-tabular text-[var(--text-primary)]"
          >
            {[3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                Cap: {n} slots
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button variant="secondary" size="sm" onClick={() => triggerStampede(false)}>
            <Zap className="h-3.5 w-3.5 text-[var(--status-warn)]" />
            <span>Stampede (unguarded)</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => triggerStampede(true)}>
            <span>Singleflight (safe)</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Reset cache lab"
            onClick={() => {
              setEntries([]);
              setStats({ hits: 0, misses: 0, evictions: 0, dbStampede: 0 });
              setLastEvent('Cache cleared.');
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Key trigger buttons */}
      <div className="flex flex-wrap gap-1.5">
        {KEYS.map((key) => (
          <Button key={key} variant="secondary" size="sm" className="font-mono-tabular" onClick={() => accessKey(key)}>
            GET {key}
          </Button>
        ))}
      </div>

      {/* Status + Metrics */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[var(--text-secondary)]">{lastEvent}</span>
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="ok" className="font-mono-tabular">Hit rate: {hitRate}%</Badge>
            <Badge tone="neutral" className="font-mono-tabular">Evictions: {stats.evictions}</Badge>
            <Badge tone={stats.dbStampede > 5 ? 'danger' : 'neutral'} className="font-mono-tabular">
              Stampede DB queries: {stats.dbStampede}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {Array.from({ length: capacity }).map((_, i) => {
            const slot = entries[i];
            return (
              <div
                key={i}
                className={clsx(
                  'rounded-[var(--radius-sm)] border p-3 font-mono-tabular text-xs',
                  slot
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                    : 'border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-muted)]',
                )}
              >
                {slot ? (
                  <>
                    <div className="font-semibold text-[var(--text-primary)]">{slot.key}</div>
                    <div className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      hits: {slot.hits} · t={slot.lastUsed}
                    </div>
                  </>
                ) : (
                  <div className="text-[11px]">Empty slot</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
