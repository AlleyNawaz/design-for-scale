import clsx from 'clsx';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Info,
  Upload,
} from 'lucide-react';
import { useMemo, useRef, useState, type DragEvent } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import {
  formatBandwidthMbps,
  formatCount,
  formatCurrency,
  formatLatency,
  formatPercent,
  formatRps,
  formatShortDate,
  formatSlaPercent,
  formatStorageGb,
} from '@/domain/format';
import { BlueprintSchema, WorkspaceExportSchema } from '@/domain/schema';
import { exportMermaid, exportSvg, importBlueprintJson } from '@/domain/workbench/export';
import { computeDecisionWinner, generateMarkdownSpec } from '@/domain/spec-export';
import { useWorkbench } from '@/state/workbench-store';

function toSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'architecture-spec'
  );
}

function triggerDownload(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function SpecView() {
  const {
    activeBlueprint,
    capacity,
    analysis,
    updateBlueprintMeta,
    importBlueprint,
  } = useWorkbench();

  const [mode, setMode] = useState<'preview' | 'markdown'>('preview');
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const markdown = useMemo(
    () => generateMarkdownSpec(activeBlueprint, capacity, analysis),
    [activeBlueprint, capacity, analysis],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      toast.success('Markdown spec copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Clipboard unavailable — switch to Markdown view to copy manually.');
    }
  };

  const handleDownloadMd = () => {
    triggerDownload(markdown, `${toSlug(activeBlueprint.name)}.md`, 'text/markdown;charset=utf-8');
    toast.success('Downloaded Markdown spec');
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        blueprint: activeBlueprint,
      },
      null,
      2,
    );
    triggerDownload(
      payload,
      `${toSlug(activeBlueprint.name)}.blueprint.json`,
      'application/json;charset=utf-8',
    );
    toast.success('Exported blueprint JSON');
  };

  const processImportText = (raw: string) => {
    setImportError('');
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch {
      setImportError('File is not valid JSON. Choose a .blueprint.json exported by Design for Scale.');
      return;
    }

    const imported = importBlueprintJson(raw);
    if (imported.ok) {
      importBlueprint(imported.blueprint);
      return;
    }

    const wrapped = WorkspaceExportSchema.safeParse(parsedJson);
    if (wrapped.success) {
      importBlueprint(wrapped.data.blueprint);
      return;
    }

    const direct = BlueprintSchema.safeParse(parsedJson);
    if (direct.success) {
      importBlueprint(direct.data);
      return;
    }

    const firstIssue = wrapped.error.issues[0] ?? direct.error.issues[0];
    setImportError(
      firstIssue
        ? `Invalid blueprint schema at "${firstIssue.path.join('.') || 'root'}": ${firstIssue.message}.`
        : 'File does not match the blueprint schema.',
    );
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 2_000_000) {
      setImportError('Blueprint JSON files must be smaller than 2 MB.');
      return;
    }
    const text = await file.text();
    processImportText(text);
  };

  const onDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    await handleFileSelected(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-6 p-4 md:p-6">
        {/* Header & export actions */}
        <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-[var(--border-subtle)] pb-4">
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-tight">
              Architecture specification
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[66ch]">
              Reviewable engineering RFC generated live from your topology, capacity math, diagnostics, and decision records.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={clsx(
                  'pressable h-7 rounded-[5px] px-2.5 text-xs font-medium cursor-pointer',
                  mode === 'preview'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                    : 'text-[var(--text-secondary)] hover-text',
                )}
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => setMode('markdown')}
                className={clsx(
                  'pressable h-7 rounded-[5px] px-2.5 text-xs font-medium cursor-pointer',
                  mode === 'markdown'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                    : 'text-[var(--text-secondary)] hover-text',
                )}
              >
                Markdown
              </button>
            </div>

            {/* Fixed min-width prevents button resize jitter when switching Copy -> Copied */}
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopy}
              className="min-w-[122px]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--status-ok)]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Markdown</span>
                </>
              )}
            </Button>

            <Button variant="primary" size="sm" onClick={handleDownloadMd}>
              <Download className="h-3.5 w-3.5" />
              <span>Export .md</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                triggerDownload(exportMermaid(activeBlueprint), `${toSlug(activeBlueprint.name)}.mmd`, 'text/plain;charset=utf-8');
                toast.success('Exported Mermaid');
              }}
            >
              Mermaid
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                triggerDownload(exportSvg(activeBlueprint), `${toSlug(activeBlueprint.name)}.svg`, 'image/svg+xml;charset=utf-8');
                toast.success('Exported SVG');
              }}
            >
              SVG
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
          {/* Spec document surface */}
          <div className="min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {mode === 'markdown' ? (
              <pre className="overflow-x-auto p-5 text-[12.5px] leading-relaxed font-mono-tabular text-[var(--text-primary)] whitespace-pre-wrap break-words">
                {markdown}
              </pre>
            ) : (
              <article className="p-5 md:p-8 flex flex-col gap-7">
                <div className="border-b border-[var(--border-subtle)] pb-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span>{activeBlueprint.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span>Updated {formatShortDate(activeBlueprint.updatedAt)}</span>
                  </div>
                  <h2 className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-snug break-words">
                    {activeBlueprint.name}
                  </h2>
                  {activeBlueprint.summary ? (
                    <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                      {activeBlueprint.summary}
                    </p>
                  ) : null}

                  <dl className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <dt className="text-[var(--text-muted)]">Target SLA</dt>
                      <dd className="mt-0.5 font-mono-tabular font-semibold text-[var(--text-primary)]">
                        {formatSlaPercent(activeBlueprint.targetSla)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Target p95</dt>
                      <dd className="mt-0.5 font-mono-tabular font-semibold text-[var(--text-primary)]">
                        {formatLatency(activeBlueprint.targetP95Ms)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Critical path</dt>
                      <dd className="mt-0.5 font-mono-tabular font-semibold text-[var(--text-primary)]">
                        {formatLatency(analysis.criticalPathLatencyMs)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Est. cost</dt>
                      <dd className="mt-0.5 font-mono-tabular font-semibold text-[var(--text-primary)]">
                        {formatCurrency(capacity.totalMonthlyCost)}/mo
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Section 1 */}
                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                    1. Capacity estimates
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                          <th className="py-2 pr-4 font-medium">Metric</th>
                          <th className="py-2 pr-4 font-medium">Estimate</th>
                          <th className="py-2 font-medium">Basis</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        <tr>
                          <td className="py-2 pr-4 text-[var(--text-primary)]">Daily active users</td>
                          <td className="py-2 pr-4 font-mono-tabular whitespace-nowrap">
                            {formatCount(activeBlueprint.capacity.dau, 'user')}
                          </td>
                          <td className="py-2 text-xs text-[var(--text-muted)]">
                            {activeBlueprint.capacity.requestsPerUserPerDay} req/user/day
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-4 text-[var(--text-primary)]">Peak throughput</td>
                          <td className="py-2 pr-4 font-mono-tabular whitespace-nowrap">
                            {formatRps(capacity.peakRps)}
                          </td>
                          <td className="py-2 text-xs text-[var(--text-muted)]">
                            {activeBlueprint.capacity.peakMultiplier}× spike over {formatRps(capacity.avgRps)} avg
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-4 text-[var(--text-primary)]">Origin read load</td>
                          <td className="py-2 pr-4 font-mono-tabular whitespace-nowrap">
                            {formatRps(capacity.originReadRps)}
                          </td>
                          <td className="py-2 text-xs text-[var(--text-muted)]">
                            After {formatPercent(activeBlueprint.capacity.cacheHitPercent)} cache hit ratio
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-4 text-[var(--text-primary)]">Peak bandwidth</td>
                          <td className="py-2 pr-4 font-mono-tabular whitespace-nowrap">
                            {formatBandwidthMbps(capacity.ingressMbps)} / {formatBandwidthMbps(capacity.egressMbps)}
                          </td>
                          <td className="py-2 text-xs text-[var(--text-muted)]">
                            Ingress / egress at peak
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-4 text-[var(--text-primary)]">
                            {activeBlueprint.capacity.retentionYears}-year storage
                          </td>
                          <td className="py-2 pr-4 font-mono-tabular whitespace-nowrap">
                            {formatStorageGb(capacity.totalStorageGb)}
                          </td>
                          <td className="py-2 text-xs text-[var(--text-muted)]">
                            {activeBlueprint.capacity.replicationFactor}× replication · {formatStorageGb(capacity.cacheRamGb)} cache RAM
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Section 2 */}
                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                    2. Component inventory
                  </h3>
                  {activeBlueprint.nodes.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      No components added to the topology yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[13px]">
                        <thead>
                          <tr className="border-b border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                            <th className="py-2 pr-4 font-medium">Component</th>
                            <th className="py-2 px-3 font-medium text-right">Replicas</th>
                            <th className="py-2 px-3 font-medium text-center">Multi-AZ</th>
                            <th className="py-2 px-3 font-medium text-right">Peak Load</th>
                            <th className="py-2 pl-3 font-medium text-right">Utilization</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]">
                          {activeBlueprint.nodes.map((node) => {
                            const m = analysis.nodeMetrics[node.id];
                            return (
                              <tr key={node.id}>
                                <td className="py-2 pr-4 max-w-[260px] truncate" title={node.label}>
                                  {node.label}
                                </td>
                                <td className="py-2 px-3 text-right font-mono-tabular">
                                  {node.replicas}
                                </td>
                                <td className="py-2 px-3 text-center text-xs text-[var(--text-secondary)]">
                                  {node.multiAz ? 'Yes' : 'No'}
                                </td>
                                <td className="py-2 px-3 text-right font-mono-tabular whitespace-nowrap">
                                  {formatRps(m?.loadRps ?? 0)}
                                </td>
                                <td
                                  className={clsx(
                                    'py-2 pl-3 text-right font-mono-tabular whitespace-nowrap',
                                    m?.status === 'danger' && 'text-[var(--status-danger)] font-medium',
                                    m?.status === 'warn' && 'text-[var(--status-warn)] font-medium',
                                  )}
                                >
                                  {node.kind === 'client' ? '—' : formatPercent((m?.utilization ?? 0) * 100, 0)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                {/* Section 3 */}
                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                    3. Bottlenecks & risks
                  </h3>
                  {analysis.findings.length === 0 ? (
                    <div className="flex items-center gap-2 text-xs text-[var(--status-ok)]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>No bottlenecks, single points of failure, or SLA breaches detected.</span>
                    </div>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {analysis.findings.map((f) => (
                        <li key={f.id} className="flex items-start gap-2 text-xs leading-relaxed">
                          {f.severity === 'danger' ? (
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-danger)]" />
                          ) : f.severity === 'warn' ? (
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warn)]" />
                          ) : (
                            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                          )}
                          <span className="text-[var(--text-secondary)]">
                            <strong className="font-medium text-[var(--text-primary)]">{f.title}:</strong>{' '}
                            {f.description}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Section 4 */}
                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                    4. Architecture decision records
                  </h3>
                  {activeBlueprint.decisions.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">No ADRs recorded yet.</p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {activeBlueprint.decisions.map((d) => {
                        const leader = computeDecisionWinner(d)[0];
                        return (
                          <div
                            key={d.id}
                            className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[13px] font-medium text-[var(--text-primary)]">
                                {d.title}
                              </span>
                              <Badge tone={d.status === 'accepted' ? 'ok' : d.status === 'proposed' ? 'accent' : 'neutral'}>
                                {d.status}
                              </Badge>
                            </div>
                            {d.decision ? (
                              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                                {d.decision}
                              </p>
                            ) : null}
                            {leader ? (
                              <p className="mt-1.5 font-mono-tabular text-[11px] text-[var(--text-muted)]">
                                Top-scored option: {leader.option.label} ({leader.score}/{leader.maxScore})
                              </p>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </article>
            )}
          </div>

          {/* Right sidebar: Metadata editor & JSON import/export */}
          <aside className="flex flex-col gap-4">
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Blueprint metadata
              </h2>
              <Field label="Name" htmlFor="spec-bp-name">
                <Input
                  id="spec-bp-name"
                  value={activeBlueprint.name}
                  maxLength={100}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (next.trim().length > 0) updateBlueprintMeta({ name: next });
                  }}
                />
              </Field>
              <Field label="Domain" htmlFor="spec-bp-domain">
                <Input
                  id="spec-bp-domain"
                  value={activeBlueprint.domain}
                  maxLength={60}
                  onChange={(e) => updateBlueprintMeta({ domain: e.target.value })}
                />
              </Field>
              <Field label="Summary" htmlFor="spec-bp-summary">
                <Textarea
                  id="spec-bp-summary"
                  rows={3}
                  maxLength={400}
                  value={activeBlueprint.summary}
                  onChange={(e) => updateBlueprintMeta({ summary: e.target.value })}
                />
              </Field>
            </section>

            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
              <h2 className="text-xs font-semibold text-[var(--text-primary)]">
                Backup & portability
              </h2>
              <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                Export the complete blueprint as versioned JSON to share with teammates or commit alongside your RFC.
              </p>

              <Button variant="secondary" size="sm" onClick={handleExportJson} className="w-full">
                <Download className="h-3.5 w-3.5" />
                <span>Download .blueprint.json</span>
              </Button>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={onDrop}
                className={clsx(
                  'rounded-[var(--radius-sm)] border border-dashed p-3.5 text-center transition-colors duration-150',
                  dragActive
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-canvas)]',
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  aria-label="Import blueprint JSON file"
                  onChange={(e) => {
                    void handleFileSelected(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <Upload className="mx-auto h-4 w-4 text-[var(--text-muted)]" />
                <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
                  Drop a JSON blueprint here or
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-1 h-7 text-xs text-[var(--accent)]"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Browse file
                </Button>
              </div>

              {importError ? (
                <p className="text-xs text-[var(--status-danger)]" role="alert">
                  {importError}
                </p>
              ) : null}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
