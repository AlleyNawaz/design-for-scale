import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  amdahlSpeedup,
  computePercentiles,
  estimateCapacity,
  fanOutTailProb,
} from '@/domain/scalability-math';

type Tab = 'capacity' | 'tail' | 'scale';

const SIM_SAMPLES = [12, 14, 15, 16, 17, 18, 19, 21, 22, 24, 25, 28, 30, 35, 42, 60, 120, 480, 620, 950];

export function CapacityTailLab() {
  const [tab, setTab] = useState<Tab>('capacity');
  const [dau, setDau] = useState(100_000);
  const [reqPerUser, setReqPerUser] = useState(40);
  const [serviceMs, setServiceMs] = useState(50);
  const [parallelPct, setParallelPct] = useState(80);
  const [cores, setCores] = useState(8);
  const [fanOutK, setFanOutK] = useState(20);
  const [apiPods, setApiPods] = useState(4);
  const [dbCap, setDbCap] = useState(500);

  const cap = estimateCapacity({
    dau,
    requestsPerUserPerDay: reqPerUser,
    peakMultiplier: 4,
    avgResponseKb: 10,
    avgServiceMs: serviceMs,
    storagePerDayGb: 5,
    retentionDays: 365,
    replicationFactor: 3,
  });
  const speedup = amdahlSpeedup(parallelPct / 100, cores);
  const pct = computePercentiles(SIM_SAMPLES);
  const breach = fanOutTailProb(0.01, fanOutK) * 100;
  const apiCap = apiPods * 300;
  const ceiling = Math.min(apiCap, dbCap);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Capacity and tail latency tabs">
        {([
          ['capacity', 'Capacity & Amdahl'],
          ['tail', 'Tail Latency & Fan-Out'],
          ['scale', 'Bottleneck Scaling Sim'],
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

      {tab === 'capacity' ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="flex flex-col gap-1">
              <span className="text-[var(--text-muted)]">DAU ({dau.toLocaleString()})</span>
              <input type="range" min={10000} max={1000000} step={10000} value={dau} onChange={(e) => setDau(Number(e.target.value))} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[var(--text-muted)]">Req / User / Day ({reqPerUser})</span>
              <input type="range" min={5} max={200} step={5} value={reqPerUser} onChange={(e) => setReqPerUser(Number(e.target.value))} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[var(--text-muted)]">Avg Service Time ({serviceMs} ms)</span>
              <input type="range" min={10} max={500} step={10} value={serviceMs} onChange={(e) => setServiceMs(Number(e.target.value))} />
            </label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-[var(--text-muted)]">Avg / Peak (4x)</div>
              <div className="mt-1 font-mono-tabular font-semibold">{cap.avgRps.toFixed(1)} / {cap.peakRps.toFixed(1)} RPS</div>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-[var(--text-muted)]">Little Law (L)</div>
              <div className="mt-1 font-mono-tabular font-semibold">{cap.peakConcurrency.toFixed(1)} in-flight</div>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-[var(--text-muted)]">Peak Egress</div>
              <div className="mt-1 font-mono-tabular font-semibold">{cap.peakEgressMbps.toFixed(1)} Mbps</div>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-[var(--text-muted)]">Amdahl ({parallelPct}% / {cores}c)</div>
              <div className="mt-1 font-mono-tabular font-semibold">{speedup.toFixed(2)}x speedup</div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="flex flex-col gap-1">
              <span className="text-[var(--text-muted)]">Parallelizable Fraction ({parallelPct}%)</span>
              <input type="range" min={10} max={99} value={parallelPct} onChange={(e) => setParallelPct(Number(e.target.value))} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[var(--text-muted)]">CPU Cores ({cores})</span>
              <input type="range" min={1} max={64} value={cores} onChange={(e) => setCores(Number(e.target.value))} />
            </label>
          </div>
        </div>
      ) : null}

      {tab === 'tail' ? (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-[var(--text-muted)]">Simulated sample latency distribution (ms, N=20). Notice how mean hides normal p50 and extreme p99 tail.</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
            {([
              ['Mean', pct.mean.toFixed(1)],
              ['p50', pct.p50],
              ['p90', pct.p90],
              ['p95', pct.p95],
              ['p99', pct.p99],
            ] as const).map(([label, val]) => (
              <div key={label} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
                <div className="text-[var(--text-muted)]">{label}</div>
                <div className="font-mono-tabular font-semibold text-[var(--text-primary)]">{val} ms</div>
              </div>
            ))}
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>Parallel Fan-Out Calls (k={fanOutK}, each 1% slow)</span>
              <Badge tone={breach > 15 ? 'danger' : 'warn'}>{breach.toFixed(1)}% chance overall slow</Badge>
            </div>
            <input className="mt-2 w-full" type="range" min={1} max={40} value={fanOutK} onChange={(e) => setFanOutK(Number(e.target.value))} />
          </div>
        </div>
      ) : null}

      {tab === 'scale' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setApiPods((n) => n + 2)}>Add +2 API Pods ({apiPods})</Button>
            <Button size="sm" variant="secondary" onClick={() => setDbCap((c) => c + 500)}>Upgrade DB +500 RPS ({dbCap})</Button>
            <Button size="sm" variant="ghost" onClick={() => { setApiPods(4); setDbCap(500); }}>Reset</Button>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
            <div className="font-mono-tabular text-base font-semibold text-[var(--text-primary)]">Effective Ceiling: {ceiling} RPS</div>
            <p className="mt-1 text-[var(--text-secondary)]">
              API Tier Capacity: {apiCap} RPS | Shared DB Capacity: {dbCap} RPS.{' '}
              <strong>Bottleneck: {dbCap < apiCap ? 'Shared DB' : 'API Pods'}.</strong>
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
