import clsx from 'clsx';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Tab = 'lsm' | 'btree' | 'shard';

const TOMBSTONE = 'DEL';

export function StorageShardingLab() {
  const [tab, setTab] = useState<Tab>('lsm');

  // LSM state
  const [mem, setMem] = useState<Record<string, string>>({ a: 'v1' });
  const [sst, setSst] = useState<Array<Record<string, string>>>([]);
  const [lsmMsg, setLsmMsg] = useState('Active Memtable holds {a: v1}.');

  // B+Tree state (simple leaf order cap 3 for visual splits)
  const [keys, setKeys] = useState<number[]>([10, 20, 30]);
  const [nextKey, setNextKey] = useState(40);

  // Sharding mode
  const [shardMode, setShardMode] = useState<'range' | 'hash'>('range');

  const putLsm = (k: string, v: string) => {
    setMem((prev) => ({ ...prev, [k]: v }));
    setLsmMsg(`Appended PUT(${k}, ${v}) to WAL + Memtable.`);
  };
  const delLsm = (k: string) => {
    setMem((prev) => ({ ...prev, [k]: TOMBSTONE }));
    setLsmMsg(`Appended TOMBSTONE(${k}) to WAL + Memtable (shadows older SSTables).`);
  };
  const flushLsm = () => {
    if (Object.keys(mem).length === 0) return;
    setSst((prev) => [{ ...mem }, ...prev]);
    setMem({});
    setLsmMsg('Flushed immutable sorted SSTable L0 to disk; cleared Memtable.');
  };
  const compactLsm = () => {
    const merged: Record<string, string> = {};
    for (let i = sst.length - 1; i >= 0; i--) {
      for (const [k, v] of Object.entries(sst[i])) {
        if (v === TOMBSTONE) delete merged[k];
        else merged[k] = v;
      }
    }
    setSst(Object.keys(merged).length ? [merged] : []);
    setLsmMsg('Compacted SSTables oldest->newest: dropped overwritten versions and reclaimed tombstones.');
  };

  // Group sorted keys into linked leaf pages of max size 3
  const sorted = [...keys].sort((a, b) => a - b);
  const leaves: number[][] = [];
  for (let i = 0; i < sorted.length; i += 3) leaves.push(sorted.slice(i, i + 3));

  // Shard distribution across 3 shards for monotonic IDs 100..129
  const counts = [0, 0, 0];
  for (let id = 100; id < 130; id++) {
    const s = shardMode === 'range' ? (id < 105 ? 0 : id < 110 ? 1 : 2) : (id * 2654435761 >>> 0) % 3;
    counts[s]++;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Storage and sharding tabs">
        {([
          ['lsm', 'LSM Tree & Compaction'],
          ['btree', 'B+Tree Leaf Split Explorer'],
          ['shard', 'Shard Skew Simulator'],
        ] as Array<[Tab, string]>).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={clsx(
              'pressable rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium cursor-pointer',
              tab === id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'lsm' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => putLsm('a', 'v2')}>PUT a=v2</Button>
            <Button size="sm" variant="secondary" onClick={() => putLsm('b', 'v1')}>PUT b=v1</Button>
            <Button size="sm" variant="secondary" onClick={() => delLsm('a')}>DELETE a (tombstone)</Button>
            <Button size="sm" variant="primary" onClick={flushLsm}>Flush Memtable -&gt; SSTable</Button>
            <Button size="sm" variant="secondary" onClick={compactLsm} disabled={sst.length < 2}>Compact SSTables</Button>
            <Button size="sm" variant="ghost" onClick={() => { setMem({ a: 'v1' }); setSst([]); setLsmMsg('Reset LSM state.'); }}>
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
          <p className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)]">{lsmMsg}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="font-semibold text-[var(--text-primary)]">Active Memtable (RAM)</div>
              <pre className="mt-1 font-mono text-[var(--accent)]">{JSON.stringify(mem)}</pre>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="font-semibold text-[var(--text-primary)]">Immutable SSTables ({sst.length} on disk, newest first)</div>
              <pre className="mt-1 font-mono text-[var(--text-secondary)]">{sst.length ? sst.map((s, i) => `L0[${i}]: ${JSON.stringify(s)}`).join('\n') : '(none flushed yet)'}</pre>
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'btree' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                setKeys((prev) => [...prev, nextKey]);
                setNextKey((k) => k + 10);
              }}
            >
              Insert key {nextKey}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setKeys([10, 20, 30]); setNextKey(40); }}>Reset</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2 overflow-x-auto">
            {leaves.map((leaf, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-xs">
                  <div className="text-[10px] text-[var(--text-muted)]">Leaf {i + 1}</div>
                  <div className="font-semibold text-[var(--text-primary)]">[{leaf.join(' | ')}]</div>
                </div>
                {i < leaves.length - 1 ? <span className="text-xs text-[var(--text-muted)]">-&gt;</span> : null}
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Simplified page capacity = 3 keys. Inserting beyond capacity splits into linked leaf pages enabling fast sorted range scans.
          </p>
        </div>
      ) : null}

      {tab === 'shard' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={shardMode === 'range' ? 'primary' : 'secondary'} onClick={() => setShardMode('range')}>Range Sharding (Monotonic IDs)</Button>
            <Button size="sm" variant={shardMode === 'hash' ? 'primary' : 'secondary'} onClick={() => setShardMode('hash')}>Hash Sharding</Button>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs">
            {counts.map((c, idx) => (
              <div key={idx} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
                <div className="text-[var(--text-muted)]">Shard {idx}</div>
                <div className="mt-1 font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">{c} keys</div>
                <Badge tone={c >= 18 ? 'danger' : 'ok'} className="mt-1">{c >= 18 ? 'Hot hotspot' : 'Balanced'}</Badge>
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            {shardMode === 'range'
              ? 'Monotonic timestamp/ID inserts slam the newest range shard (Shard 2), leaving older shards mostly idle.'
              : 'Hash sharding spreads 30 monotonic keys evenly across all 3 shards at the cost of scatter-gather range queries.'}
          </p>
        </div>
      ) : null}
    </div>
  );
}
