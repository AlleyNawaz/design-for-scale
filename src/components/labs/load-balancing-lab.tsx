import clsx from 'clsx';
import { Plus, Power, RotateCcw, Send, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Algo = 'round-robin' | 'least-conn' | 'ip-hash';

interface BackendNode {
  id: number;
  name: string;
  healthy: boolean;
  served: number;
  inFlight: number;
}

const INITIAL_NODES: BackendNode[] = [
  { id: 1, name: 'app-az1-a', healthy: true, served: 0, inFlight: 0 },
  { id: 2, name: 'app-az2-b', healthy: true, served: 0, inFlight: 0 },
  { id: 3, name: 'app-az3-c', healthy: true, served: 0, inFlight: 0 },
];

export function LoadBalancingLab() {
  const [nodes, setNodes] = useState<BackendNode[]>(INITIAL_NODES);
  const [algo, setAlgo] = useState<Algo>('least-conn');
  const [dropped, setDropped] = useState(0);
  const rrRef = useRef(0);

  const sendRequests = (count: number) => {
    setNodes((prev) => {
      const next = prev.map((n) => ({ ...n }));
      let localDrops = 0;

      for (let i = 0; i < count; i++) {
        const healthy = next.filter((n) => n.healthy);
        if (healthy.length === 0) {
          localDrops += 1;
          continue;
        }
        let target: BackendNode;
        if (algo === 'round-robin') {
          target = healthy[rrRef.current % healthy.length];
          rrRef.current += 1;
        } else if (algo === 'least-conn') {
          target = [...healthy].sort((a, b) => a.inFlight - b.inFlight || a.served - b.served)[0];
        } else {
          // Deterministic client IP bucket hash
          const pseudoIp = (rrRef.current + i) % 5;
          rrRef.current += 1;
          target = healthy[pseudoIp % healthy.length];
        }
        target.served += 1;
        target.inFlight = Math.min(12, target.inFlight + 1 + (i % 2));
      }

      // Simulate draining a few completed requests
      for (const n of next) {
        if (n.inFlight > 2) n.inFlight = Math.max(0, n.inFlight - Math.floor(count / 4));
      }
      if (localDrops > 0) setDropped((d) => d + localDrops);
      return next;
    });
  };

  const addServer = () => {
    const nextId = (nodes.reduce((m, n) => Math.max(m, n.id), 0) || 0) + 1;
    setNodes((prev) => [
      ...prev,
      { id: nextId, name: `app-az${((nextId - 1) % 3) + 1}-${nextId}`, healthy: true, served: 0, inFlight: 0 },
    ]);
  };

  const maxServed = Math.max(1, ...nodes.map((n) => n.served));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Load balancing algorithm">
          {([
            ['round-robin', 'Round Robin'],
            ['least-conn', 'Least Connections'],
            ['ip-hash', 'IP Hash'],
          ] as Array<[Algo, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setAlgo(id)}
              className={clsx(
                'pressable h-8 rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium cursor-pointer',
                algo === id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button variant="primary" size="sm" onClick={() => sendRequests(1)}>
            <Send className="h-3.5 w-3.5" />
            <span>+1 req</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => sendRequests(20)}>
            <span>+20 burst</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={addServer} disabled={nodes.length >= 6}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add node</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setNodes(INITIAL_NODES);
              setDropped(0);
              rrRef.current = 0;
            }}
            aria-label="Reset simulation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {dropped > 0 ? (
        <div className="rounded-[var(--radius-sm)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] px-3 py-2 text-xs text-[var(--status-danger)] font-mono-tabular">
          {dropped} {dropped === 1 ? 'request' : 'requests'} returned 503 Service Unavailable — no healthy backends available.
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {nodes.map((node) => {
          const sharePct = (node.served / maxServed) * 100;
          return (
            <div
              key={node.id}
              className={clsx(
                'flex flex-col gap-3 rounded-[var(--radius-md)] border p-4',
                node.healthy
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  : 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] opacity-85',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)] truncate">
                    {node.name}
                  </div>
                  <Badge tone={node.healthy ? 'ok' : 'danger'} className="mt-1">
                    {node.healthy ? 'Healthy' : 'Offline'}
                  </Badge>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() =>
                      setNodes((prev) =>
                        prev.map((n) => (n.id === node.id ? { ...n, healthy: !n.healthy, inFlight: 0 } : n)),
                      )
                    }
                    aria-label={node.healthy ? `Disable ${node.name}` : `Enable ${node.name}`}
                    title={node.healthy ? 'Simulate crash' : 'Restore node'}
                  >
                    <Power className="h-3.5 w-3.5" />
                  </Button>
                  {nodes.length > 1 ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-[var(--text-muted)]"
                      onClick={() => setNodes((prev) => prev.filter((n) => n.id !== node.id))}
                      aria-label={`Remove ${node.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono-tabular text-[var(--text-secondary)]">
                <span>Served: {node.served}</span>
                <span>Active: {node.inFlight}</span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className={clsx(
                    'h-full rounded-full transition-[width] duration-150',
                    node.healthy ? 'bg-[var(--accent)]' : 'bg-[var(--status-danger)]',
                  )}
                  style={{ width: `${sharePct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
