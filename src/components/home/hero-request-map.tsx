import clsx from 'clsx';
import {
  ArrowRight,
  Cpu,
  Database,
  Globe,
  Layers,
  Network,
  Server,
  Shield,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { LabId } from '@/data/curriculum/types';

interface Hop {
  id: string;
  label: string;
  latency: string;
  icon: typeof Globe;
  role: string;
  failure: string;
  lessonId: string;
  labId?: LabId;
}

const REQUEST_HOPS: Hop[] = [
  {
    id: 'browser',
    label: 'Browser',
    latency: '0 ms',
    icon: Globe,
    role: 'Checks local HTTP/DNS caches, opens socket, parses HTML/JS, and enforces CORS/CSP policies.',
    failure: 'Stale client cache, expired cookies, or aggressive retries causing duplicate writes without idempotency.',
    lessonId: 'life-of-a-web-request',
    labId: 'networking',
  },
  {
    id: 'dns',
    label: 'DNS',
    latency: '10–40 ms',
    icon: Network,
    role: 'Resolves hostname to nearest Anycast IP across browser, recursive resolver, root, TLD, and authoritative servers.',
    failure: 'Overly long TTLs trap users on a dead region IP during failover.',
    lessonId: 'life-of-a-web-request',
    labId: 'networking',
  },
  {
    id: 'cdn',
    label: 'Edge CDN',
    latency: '8–20 ms',
    icon: Layers,
    role: 'Terminates TLS 1.3 close to the user, absorbs DDoS bursts, and serves cached assets or public API responses.',
    failure: 'Cache poisoning or bad cache-key rules leaking personalized responses across users.',
    lessonId: 'caching-eviction-stampedes',
    labId: 'caching',
  },
  {
    id: 'lb',
    label: 'Load Balancer',
    latency: '2–5 ms',
    icon: Network,
    role: 'Distributes connections across healthy availability zones using Round Robin, Least Connections, or consistent hashing.',
    failure: 'Flapping health checks or missing slow-start draining drops in-flight requests during deploys.',
    lessonId: 'load-balancing-scaling',
    labId: 'load-balancing',
  },
  {
    id: 'gateway',
    label: 'API Gateway',
    latency: '4–10 ms',
    icon: Shield,
    role: 'Validates JWT/API keys, applies token-bucket rate limits, enforces request size bounds, and routes versions.',
    failure: 'Single shared rate-limiter outage blocking legitimate checkouts if configured fail-closed blindly.',
    lessonId: 'api-idempotency-rate-limiting',
    labId: 'load-balancing',
  },
  {
    id: 'backend',
    label: 'Service',
    latency: '12–35 ms',
    icon: Server,
    role: 'Executes domain logic, verifies idempotency keys, orchestrates bounded fan-outs, and emits traces.',
    failure: 'N+1 loops, blocking I/O on event loops, or missing downstream timeouts trigger pool exhaustion.',
    lessonId: 'processes-threads-virtual-memory',
  },
  {
    id: 'cache',
    label: 'Cache',
    latency: '1–2 ms',
    icon: Zap,
    role: 'Serves hot key-value payloads from RAM (Redis/Valkey) to shield primary databases from read spikes.',
    failure: 'Cache stampede when a popular key expires simultaneously across hundreds of concurrent callers.',
    lessonId: 'caching-eviction-stampedes',
    labId: 'caching',
  },
  {
    id: 'db',
    label: 'Database',
    latency: '5–25 ms',
    icon: Database,
    role: 'Locates rows via B+Tree/LSM indexes, enforces ACID transactions with MVCC snapshots, and persists via WAL fsync.',
    failure: 'Missing composite index, write skew under Snapshot Isolation, or single-AZ primary outage.',
    lessonId: 'btree-lsm-indexes',
    labId: 'btree-acid',
  },
  {
    id: 'response',
    label: 'Response',
    latency: 'Streams back',
    icon: Cpu,
    role: 'Compresses payload (Brotli/gzip), reuses Keep-Alive socket or QUIC stream, and returns structured status codes.',
    failure: 'Unbounded JSON payloads inflate TTFB and exhaust mobile memory.',
    lessonId: 'estimation-littles-law',
  },
];

export function HeroRequestMap({
  onOpenLesson,
  onOpenLab,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
}) {
  const [activeId, setActiveId] = useState<string>('gateway');
  const activeHop = REQUEST_HOPS.find((h) => h.id === activeId) ?? REQUEST_HOPS[0];

  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5 text-xs">
        <span className="font-medium text-[var(--text-primary)]">
          Interactive request lifecycle
        </span>
        <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
          Select any hop to inspect behavior, failure mode & lab
        </span>
      </div>

      {/* Horizontal scrollable hop rail on narrow screens */}
      <div className="canvas-grid overflow-x-auto px-4 py-5">
        <div className="flex min-w-max items-center gap-0">
          {REQUEST_HOPS.map((hop, idx) => {
            const Icon = hop.icon;
            const selected = hop.id === activeHop.id;
            return (
              <div key={hop.id} className="flex items-center">
                <button
                  type="button"
                  onClick={() => setActiveId(hop.id)}
                  onMouseEnter={() => setActiveId(hop.id)}
                  className={clsx(
                    'pressable flex w-[96px] flex-col items-center gap-1.5 rounded-[var(--radius-md)] border px-2 py-2.5 text-center cursor-pointer',
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
                  )}
                >
                  <Icon
                    className={clsx(
                      'h-4 w-4 shrink-0',
                      selected ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]',
                    )}
                    strokeWidth={1.7}
                  />
                  <span className="text-[11px] font-medium leading-tight">{hop.label}</span>
                  <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
                    {hop.latency}
                  </span>
                </button>

                {idx < REQUEST_HOPS.length - 1 ? (
                  <svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true" className="shrink-0">
                    <line
                      x1="0"
                      y1="8"
                      x2="20"
                      y2="8"
                      stroke="var(--accent-secondary)"
                      strokeWidth="1.5"
                      className="flow-edge-active"
                    />
                    <path d="M17 4.5L22 8L17 11.5" fill="none" stroke="var(--accent-secondary)" strokeWidth="1.4" />
                  </svg>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Live selected hop details */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-4 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {activeHop.label}
            </span>
            <Badge tone="accent" className="font-mono-tabular">
              Typical latency: {activeHop.latency}
            </Badge>
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
            {activeHop.role}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
            <strong className="font-medium text-[var(--status-warn)]">When it fails:</strong>{' '}
            {activeHop.failure}
          </p>
        </div>

        <div className="flex flex-wrap md:flex-col items-start md:items-end justify-center gap-2 shrink-0">
          <Button
            variant="primary"
            size="sm"
            onClick={() => onOpenLesson(activeHop.lessonId)}
          >
            <span>Open lesson</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
          {activeHop.labId ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenLab(activeHop.labId!)}
            >
              <span>Launch lab</span>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
