import { Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { simulateConsistentHashRemap } from '@/domain/lab-engines';

const SAMPLE_KEYS = Array.from({ length: 500 }, (_, i) => `tenant-key:${i}`);
const BASE_NODES = ['cache-a', 'cache-b', 'cache-c'];

export function ConsistentHashingLab() {
  const [nodeCount, setNodeCount] = useState(4);
  const [virtualNodes, setVirtualNodes] = useState(40);

  const nodesAfter = useMemo(
    () => Array.from({ length: nodeCount }, (_, i) => `cache-${String.fromCharCode(97 + i)}`),
    [nodeCount],
  );

  const stats = useMemo(
    () => simulateConsistentHashRemap(SAMPLE_KEYS, BASE_NODES, nodesAfter, virtualNodes),
    [nodesAfter, virtualNodes],
  );

  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Consistent hashing ring vs modulo `hash(key) % N`
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Baseline cluster has <strong>3 shards</strong> (500 sample keys). Scale up/down and watch how many keys get invalidated!
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setNodeCount((c) => Math.max(2, c - 1))} disabled={nodeCount <= 2}>
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove shard</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => setNodeCount((c) => Math.min(8, c + 1))} disabled={nodeCount >= 8}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add shard</span>
          </Button>
        </div>
      </div>

      <label className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
        <span>Virtual nodes per physical shard:</span>
        <input
          type="range"
          min={1}
          max={100}
          value={virtualNodes}
          onChange={(e) => setVirtualNodes(Number(e.target.value))}
          className="accent-[var(--accent)]"
        />
        <Badge tone="accent" className="font-mono-tabular">{virtualNodes} vnodes</Badge>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-[var(--radius-sm)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-3.5">
          <div className="text-[var(--status-ok)] font-semibold">Consistent Hashing remapped</div>
          <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
            {stats.consistentRemapPct}%
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            Only ~K/N keys move when scaling from 3 → {nodeCount} shards.
          </div>
        </div>
        <div className="rounded-[var(--radius-sm)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-3.5">
          <div className="text-[var(--status-danger)] font-semibold">Naive Modulo (`hash % N`) remapped</div>
          <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
            {stats.moduloRemapPct}%
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            Nearly the entire cache turns cold simultaneously!
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-xs font-medium text-[var(--text-secondary)]">
          Key distribution across {nodeCount} active shards (ideal ≈ {Math.round(SAMPLE_KEYS.length / nodeCount)} keys each)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {nodesAfter.map((node) => {
            const count = stats.countsAfter[node] ?? 0;
            const pct = (count / SAMPLE_KEYS.length) * 100;
            return (
              <div key={node} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                <div className="flex items-center justify-between font-mono-tabular text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">{node}</span>
                  <span className="text-[var(--accent)]">{count}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div className="h-full bg-[var(--accent)]" style={{ width: `${Math.min(100, pct * 1.5)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
