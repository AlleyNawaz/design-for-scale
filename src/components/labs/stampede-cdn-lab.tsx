import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { simulateQueue } from '@/domain/scalability-math';

type Tab = 'stampede' | 'cdn' | 'queue';

export function StampedeCdnLab() {
  const [tab, setTab] = useState<Tab>('stampede');
  const [coalesce, setCoalesce] = useState(false);
  const [lastDbHits, setLastDbHits] = useState<number | null>(null);
  const [popWarm, setPopWarm] = useState<Record<string, boolean>>({ eu: false, us: false });
  const [originHits, setOriginHits] = useState(0);
  const [cdnMsg, setCdnMsg] = useState('Edge PoPs are cold.');
  const [arrivalRps, setArrivalRps] = useState(120);
  const [serviceRps, setServiceRps] = useState(80);

  const fireBurst = () => {
    setLastDbHits(coalesce ? 1 : 200);
  };

  const fetchEdge = (region: 'eu' | 'us') => {
    if (popWarm[region]) {
      setCdnMsg(`${region.toUpperCase()} PoP HIT: served locally (0 origin fetches).`);
    } else {
      setPopWarm((p) => ({ ...p, [region]: true }));
      setOriginHits((n) => n + 1);
      setCdnMsg(`${region.toUpperCase()} PoP MISS: fetched from origin and cached at edge.`);
    }
  };

  const qSim = simulateQueue(arrivalRps, serviceRps, 100, 5);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Stampede CDN and queue tabs">
        {([
          ['stampede', 'Cache Stampede Sim'],
          ['cdn', 'CDN Edge & Purge'],
          ['queue', 'Queue & Load Shedding'],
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

      {tab === 'stampede' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={!coalesce ? 'primary' : 'secondary'} onClick={() => setCoalesce(false)}>Naive Cache-Aside</Button>
            <Button size="sm" variant={coalesce ? 'primary' : 'secondary'} onClick={() => setCoalesce(true)}>Singleflight Coalescing</Button>
            <Button size="sm" variant="primary" onClick={fireBurst}>Expire Key + Fire 200 Concurrent Reads</Button>
          </div>
          {lastDbHits !== null ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
              <Badge tone={lastDbHits === 1 ? 'ok' : 'danger'}>{lastDbHits} DB queries triggered</Badge>
              <p className="mt-2 text-[var(--text-secondary)]">
                {lastDbHits === 1
                  ? 'Singleflight shared 1 in-flight DB fetch across all 200 concurrent callers.'
                  : 'Without coalescing, all 200 expired misses slammed the database simultaneously.'}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === 'cdn' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => fetchEdge('eu')}>Request from EU PoP</Button>
            <Button size="sm" variant="secondary" onClick={() => fetchEdge('us')}>Request from US PoP</Button>
            <Button size="sm" variant="ghost" onClick={() => { setPopWarm({ eu: false, us: false }); setCdnMsg('Purged all edge PoPs.'); }}>Purge Edge Cache</Button>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
            <p className="text-[var(--text-primary)]">{cdnMsg}</p>
            <p className="mt-1 font-mono-tabular text-[var(--text-muted)]">Total origin fetches: {originHits}</p>
          </div>
        </div>
      ) : null}

      {tab === 'queue' ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="flex flex-col gap-1">
              <span className="text-[var(--text-muted)]">Arrival Rate ({arrivalRps} RPS)</span>
              <input type="range" min={20} max={200} step={10} value={arrivalRps} onChange={(e) => setArrivalRps(Number(e.target.value))} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[var(--text-muted)]">Service Capacity ({serviceRps} RPS)</span>
              <input type="range" min={20} max={200} step={10} value={serviceRps} onChange={(e) => setServiceRps(Number(e.target.value))} />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
              <div className="text-[var(--text-muted)]">Served (5s)</div>
              <div className="font-mono-tabular font-semibold">{qSim.served}</div>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
              <div className="text-[var(--text-muted)]">Queue Depth</div>
              <div className="font-mono-tabular font-semibold">{qSim.finalQueue} / 100</div>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
              <div className="text-[var(--text-muted)]">Shed (503)</div>
              <Badge tone={qSim.shed > 0 ? 'danger' : 'ok'} className="mt-0.5 font-mono-tabular">{qSim.shed}</Badge>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
