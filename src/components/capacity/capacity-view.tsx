import clsx from 'clsx';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Field, Input } from '@/components/ui/field';
import {
  formatBandwidthMbps,
  formatCompact,
  formatCurrency,
  formatLatency,
  formatNumber,
  formatPercent,
  formatRps,
  formatSlaPercent,
  formatStorageGb,
} from '@/domain/format';
import { useWorkbench } from '@/state/workbench-store';

function clampNumber(raw: string, min: number, max: number, fallback: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function CapacityView() {
  const {
    activeBlueprint,
    capacity,
    analysis,
    updateCapacity,
    updateBlueprintMeta,
    focusNodeInTopology,
  } = useWorkbench();

  const inputs = activeBlueprint.capacity;

  const costData = capacity.costBreakdown.map((item) => ({
    name: item.category.replace('Persistent ', '').replace(' & Nodes', ''),
    usd: item.monthlyUsd,
    detail: item.detail,
  }));

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-6 p-4 md:p-6">
        {/* View heading */}
        <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-subtle)] pb-4">
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-tight">
              Capacity estimator
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[68ch]">
              Adjust workload assumptions below. Throughput, bandwidth, storage growth, cost, and topology bottlenecks recalculate live.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
            <Badge tone={analysis.compositeAvailabilityPct >= activeBlueprint.targetSla ? 'ok' : 'danger'}>
              Est. SLA {formatSlaPercent(analysis.compositeAvailabilityPct)}
            </Badge>
            <Badge tone={analysis.criticalPathLatencyMs <= activeBlueprint.targetP95Ms ? 'neutral' : 'warn'}>
              p95 {formatLatency(analysis.criticalPathLatencyMs)}
            </Badge>
          </div>
        </header>

        {/* Flat hairline KPI strip */}
        <section
          aria-label="Key capacity metrics"
          className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x-0 lg:divide-x divide-[var(--border-subtle)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
        >
          <div className="p-4 min-w-0">
            <div className="text-xs text-[var(--text-muted)]">Peak throughput</div>
            <div className="mt-1 font-mono-tabular text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate">
              {formatRps(capacity.peakRps)}
            </div>
            <div className="mt-1 text-[11px] font-mono-tabular text-[var(--text-secondary)] truncate">
              {formatRps(capacity.avgRps)} avg · {inputs.peakMultiplier}× peak
            </div>
          </div>

          <div className="p-4 min-w-0 border-l border-[var(--border-subtle)] lg:border-l-0">
            <div className="text-xs text-[var(--text-muted)]">Peak egress</div>
            <div className="mt-1 font-mono-tabular text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate">
              {formatBandwidthMbps(capacity.egressMbps)}
            </div>
            <div className="mt-1 text-[11px] font-mono-tabular text-[var(--text-secondary)] truncate">
              {formatBandwidthMbps(capacity.ingressMbps)} ingress
            </div>
          </div>

          <div className="p-4 min-w-0">
            <div className="text-xs text-[var(--text-muted)]">
              {inputs.retentionYears}-year storage
            </div>
            <div className="mt-1 font-mono-tabular text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate">
              {formatStorageGb(capacity.totalStorageGb)}
            </div>
            <div className="mt-1 text-[11px] font-mono-tabular text-[var(--text-secondary)] truncate">
              {formatStorageGb(capacity.cacheRamGb)} cache RAM
            </div>
          </div>

          <div className="p-4 min-w-0 border-l border-[var(--border-subtle)] lg:border-l-0">
            <div className="text-xs text-[var(--text-muted)]">Est. monthly cost</div>
            <div className="mt-1 font-mono-tabular text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate">
              {formatCurrency(capacity.totalMonthlyCost)}
            </div>
            <div className="mt-1 text-[11px] font-mono-tabular text-[var(--text-secondary)] truncate">
              {Math.round(capacity.annualDowntimeMinutes)} min/yr error budget
            </div>
          </div>
        </section>

        {/* Main 2-column workbench: Inputs | Charts, Formulas, Diagnostics */}
        <div className="grid grid-cols-1 lg:grid-cols-[336px_minmax(0,1fr)] gap-6 items-start">
          {/* Left: Structured assumption controls */}
          <aside className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
            <div className="p-4 flex flex-col gap-3.5">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Traffic & workload
              </h2>

              <Field
                label="Daily active users (DAU)"
                htmlFor="cap-dau"
                action={
                  <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                    {formatCompact(inputs.dau)}
                  </span>
                }
              >
                <Input
                  id="cap-dau"
                  type="number"
                  min={0}
                  max={10_000_000_000}
                  className="font-mono-tabular"
                  value={inputs.dau}
                  onChange={(e) =>
                    updateCapacity({
                      dau: clampNumber(e.target.value, 0, 10_000_000_000, inputs.dau),
                    })
                  }
                />
              </Field>

              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Req / user / day" htmlFor="cap-rpu">
                  <Input
                    id="cap-rpu"
                    type="number"
                    min={0}
                    max={100_000}
                    className="font-mono-tabular"
                    value={inputs.requestsPerUserPerDay}
                    onChange={(e) =>
                      updateCapacity({
                        requestsPerUserPerDay: clampNumber(
                          e.target.value,
                          0,
                          100_000,
                          inputs.requestsPerUserPerDay,
                        ),
                      })
                    }
                  />
                </Field>
                <Field label="Peak multiplier" htmlFor="cap-peak">
                  <Input
                    id="cap-peak"
                    type="number"
                    min={1}
                    max={100}
                    step={0.5}
                    className="font-mono-tabular"
                    value={inputs.peakMultiplier}
                    onChange={(e) =>
                      updateCapacity({
                        peakMultiplier: clampNumber(e.target.value, 1, 100, inputs.peakMultiplier),
                      })
                    }
                  />
                </Field>
              </div>

              <Field
                label="Read / write split"
                htmlFor="cap-read"
                action={
                  <span className="font-mono-tabular text-[11px] text-[var(--text-primary)]">
                    {inputs.readPercent}% / {100 - inputs.readPercent}%
                  </span>
                }
              >
                <input
                  id="cap-read"
                  type="range"
                  min={0}
                  max={100}
                  className="dfs-range"
                  value={inputs.readPercent}
                  onChange={(e) => updateCapacity({ readPercent: Number(e.target.value) })}
                />
              </Field>
            </div>

            <div className="p-4 flex flex-col gap-3.5">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Payload & storage
              </h2>

              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Avg request (KB)" htmlFor="cap-req-kb">
                  <Input
                    id="cap-req-kb"
                    type="number"
                    min={0.1}
                    max={100_000}
                    step={0.1}
                    className="font-mono-tabular"
                    value={inputs.avgRequestKb}
                    onChange={(e) =>
                      updateCapacity({
                        avgRequestKb: clampNumber(e.target.value, 0.1, 100_000, inputs.avgRequestKb),
                      })
                    }
                  />
                </Field>
                <Field label="Avg response (KB)" htmlFor="cap-res-kb">
                  <Input
                    id="cap-res-kb"
                    type="number"
                    min={0.1}
                    max={500_000}
                    step={0.5}
                    className="font-mono-tabular"
                    value={inputs.avgResponseKb}
                    onChange={(e) =>
                      updateCapacity({
                        avgResponseKb: clampNumber(
                          e.target.value,
                          0.1,
                          500_000,
                          inputs.avgResponseKb,
                        ),
                      })
                    }
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Write record (KB)" htmlFor="cap-write-kb">
                  <Input
                    id="cap-write-kb"
                    type="number"
                    min={0.05}
                    max={500_000}
                    step={0.1}
                    className="font-mono-tabular"
                    value={inputs.writeRecordKb}
                    onChange={(e) =>
                      updateCapacity({
                        writeRecordKb: clampNumber(
                          e.target.value,
                          0.05,
                          500_000,
                          inputs.writeRecordKb,
                        ),
                      })
                    }
                  />
                </Field>
                <Field label="Retention (years)" htmlFor="cap-retention">
                  <Input
                    id="cap-retention"
                    type="number"
                    min={0.25}
                    max={30}
                    step={0.5}
                    className="font-mono-tabular"
                    value={inputs.retentionYears}
                    onChange={(e) =>
                      updateCapacity({
                        retentionYears: clampNumber(
                          e.target.value,
                          0.25,
                          30,
                          inputs.retentionYears,
                        ),
                      })
                    }
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Replication (×)" htmlFor="cap-rep">
                  <Input
                    id="cap-rep"
                    type="number"
                    min={1}
                    max={10}
                    className="font-mono-tabular"
                    value={inputs.replicationFactor}
                    onChange={(e) =>
                      updateCapacity({
                        replicationFactor: Math.round(
                          clampNumber(e.target.value, 1, 10, inputs.replicationFactor),
                        ),
                      })
                    }
                  />
                </Field>
                <Field label="Compression" htmlFor="cap-comp">
                  <Input
                    id="cap-comp"
                    type="number"
                    min={0.1}
                    max={1}
                    step={0.05}
                    className="font-mono-tabular"
                    value={inputs.compressionRatio}
                    onChange={(e) =>
                      updateCapacity({
                        compressionRatio: clampNumber(
                          e.target.value,
                          0.1,
                          1,
                          inputs.compressionRatio,
                        ),
                      })
                    }
                  />
                </Field>
              </div>
            </div>

            <div className="p-4 flex flex-col gap-3.5">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Caching & SLA targets
              </h2>

              <Field
                label="Cache hit ratio"
                htmlFor="cap-hit"
                action={
                  <span className="font-mono-tabular text-[11px] text-[var(--text-primary)]">
                    {formatPercent(inputs.cacheHitPercent, 1)}
                  </span>
                }
              >
                <input
                  id="cap-hit"
                  type="range"
                  min={0}
                  max={99}
                  step={1}
                  className="dfs-range"
                  value={inputs.cacheHitPercent}
                  onChange={(e) => updateCapacity({ cacheHitPercent: Number(e.target.value) })}
                />
              </Field>

              <Field
                label="Hot working set"
                htmlFor="cap-ws"
                action={
                  <span className="font-mono-tabular text-[11px] text-[var(--text-primary)]">
                    {formatPercent(inputs.workingSetPercent, 0)}
                  </span>
                }
              >
                <input
                  id="cap-ws"
                  type="range"
                  min={1}
                  max={100}
                  className="dfs-range"
                  value={inputs.workingSetPercent}
                  onChange={(e) => updateCapacity({ workingSetPercent: Number(e.target.value) })}
                />
              </Field>

              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Target SLA (%)" htmlFor="cap-sla">
                  <select
                    id="cap-sla"
                    value={String(activeBlueprint.targetSla)}
                    onChange={(e) => updateBlueprintMeta({ targetSla: Number(e.target.value) })}
                    className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-sm font-mono-tabular text-[var(--text-primary)] hover-border focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="99.9">99.9%</option>
                    <option value="99.95">99.95%</option>
                    <option value="99.99">99.99%</option>
                    <option value="99.999">99.999%</option>
                  </select>
                </Field>
                <Field label="Target p95 (ms)" htmlFor="cap-p95">
                  <Input
                    id="cap-p95"
                    type="number"
                    min={1}
                    max={30_000}
                    className="font-mono-tabular"
                    value={activeBlueprint.targetP95Ms}
                    onChange={(e) =>
                      updateBlueprintMeta({
                        targetP95Ms: clampNumber(
                          e.target.value,
                          1,
                          30_000,
                          activeBlueprint.targetP95Ms,
                        ),
                      })
                    }
                  />
                </Field>
              </div>
            </div>
          </aside>

          {/* Right: Charts, formulas, diagnostics */}
          <div className="flex flex-col gap-6 min-w-0">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {/* Storage projection chart (zero mount animation per remove-animations rule) */}
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 min-w-0">
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Cumulative storage projection
                    </h2>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Raw vs replicated ({inputs.replicationFactor}×) across retention horizon
                    </p>
                  </div>
                </div>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={capacity.yearlyProjection} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                      <XAxis
                        dataKey="year"
                        tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                        axisLine={{ stroke: 'var(--border-subtle)' }}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(v) => formatStorageGb(Number(v))}
                        tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        width={68}
                      />
                      <Tooltip
                        formatter={(value: number, name: string) => [
                          formatStorageGb(value),
                          name === 'replicatedGb' ? 'Replicated' : 'Raw',
                        ]}
                        contentStyle={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-strong)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="replicatedGb"
                        stroke="var(--accent)"
                        fill="var(--accent-soft)"
                        strokeWidth={2}
                        isAnimationActive={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="rawGb"
                        stroke="var(--text-muted)"
                        fill="transparent"
                        strokeDasharray="4 3"
                        strokeWidth={1.5}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* Monthly cost breakdown chart */}
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 min-w-0">
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Estimated monthly cost breakdown
                    </h2>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Directional baseline from node replicas, storage, RAM, and egress
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)] shrink-0">
                    {formatCurrency(capacity.totalMonthlyCost)}/mo
                  </span>
                </div>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={costData} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                      <XAxis
                        type="number"
                        tickFormatter={(v) => formatCurrency(Number(v))}
                        tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                        axisLine={{ stroke: 'var(--border-subtle)' }}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        width={96}
                      />
                      <Tooltip
                        formatter={(value: number) => [formatCurrency(value), 'Monthly']}
                        contentStyle={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-strong)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <Bar
                        dataKey="usd"
                        fill="var(--accent)"
                        radius={[0, 4, 4, 0]}
                        barSize={22}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            {/* Transparent formulas table */}
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-baseline justify-between gap-2">
                <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                  Back-of-the-envelope derivation
                </h2>
                <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                  {formatNumber(capacity.totalDailyRequests)} total req/day
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-medium text-[var(--text-muted)]">
                      <th className="py-2 px-4 font-medium">Metric</th>
                      <th className="py-2 px-4 font-medium">Formula</th>
                      <th className="py-2 px-4 font-medium text-right">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-[13px]">
                    {capacity.formulas.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2.5 px-4 align-top min-w-[140px]">
                          <div className="font-medium text-[var(--text-primary)]">{row.label}</div>
                          <div className="text-[11px] text-[var(--text-muted)] mt-0.5 max-w-[34ch]">
                            {row.detail}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 align-top font-mono-tabular text-xs text-[var(--text-secondary)]">
                          {row.expression}
                        </td>
                        <td className="py-2.5 px-4 align-top text-right font-mono-tabular font-medium text-[var(--text-primary)] whitespace-nowrap">
                          {row.result}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Prioritized diagnostics linking back to topology */}
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                  Bottlenecks & risk diagnostics
                </h2>
                <Badge tone={analysis.findings.some((f) => f.severity === 'danger') ? 'danger' : analysis.findings.some((f) => f.severity === 'warn') ? 'warn' : 'ok'}>
                  {analysis.findings.length === 0 ? 'All clear' : `${analysis.findings.length} found`}
                </Badge>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {analysis.findings.length === 0 ? (
                  <div className="flex items-center gap-2.5 p-4 text-sm text-[var(--status-ok)]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>All components stay inside capacity headroom, latency budget, and SLA target.</span>
                  </div>
                ) : (
                  analysis.findings.map((finding) => (
                    <div
                      key={finding.id}
                      className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-4"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        {finding.severity === 'danger' ? (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-danger)]" />
                        ) : finding.severity === 'warn' ? (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warn)]" />
                        ) : (
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                        )}
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[var(--text-primary)]">
                            {finding.title}
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {finding.description}
                          </p>
                          <p className="mt-1 text-xs text-[var(--text-muted)]">
                            <span className="font-medium text-[var(--text-secondary)]">Fix:</span>{' '}
                            {finding.remediation}
                          </p>
                        </div>
                      </div>

                      {finding.nodeId ? (
                        <button
                          type="button"
                          onClick={() => focusNodeInTopology(finding.nodeId!)}
                          className={clsx(
                            'pressable inline-flex h-7 items-center gap-1 self-start shrink-0 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer hover-surface hover-border',
                          )}
                        >
                          <span>Inspect node</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        </button>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
