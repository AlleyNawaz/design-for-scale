import clsx from 'clsx';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  Link2,
  Trash2,
  X,
} from 'lucide-react';
import { NodeIcon } from '@/components/shell/node-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { NODE_CATALOG } from '@/domain/catalog';
import {
  formatCount,
  formatLatency,
  formatPercent,
  formatRps,
  formatSlaPercent,
} from '@/domain/format';
import type { Protocol } from '@/domain/schema';
import { COMPONENT_LIBRARY_BY_TYPE, defaultComponentType } from '@/domain/workbench/component-library';
import { configFieldsFor, mergeConfig } from '@/domain/workbench/config';
import { validateConnection } from '@/domain/workbench/connections';
import { toast } from 'sonner';
import { useWorkbench } from '@/state/workbench-store';

const PROTOCOLS: Protocol[] = ['HTTP', 'HTTPS', 'gRPC', 'SQL', 'TCP', 'AMQP', 'STREAM', 'WebSocket', 'S3'];

export function TopologyInspectorContent({
  onClose,
  onStartConnect,
}: {
  onClose?: () => void;
  onStartConnect?: (nodeId: string) => void;
}) {
  const {
    activeBlueprint,
    selectedNodeId,
    selectedEdgeId,
    analysis,
    selectNode,
    selectEdge,
    updateNode,
    deleteNode,
    updateEdge,
    deleteEdge,
    updateBlueprintMeta,
  } = useWorkbench();

  const selectedNode = selectedNodeId
    ? activeBlueprint.nodes.find((n) => n.id === selectedNodeId)
    : undefined;
  const selectedEdge = selectedEdgeId
    ? activeBlueprint.edges.find((e) => e.id === selectedEdgeId)
    : undefined;

  if (selectedNode) {
    const metrics = analysis.nodeMetrics[selectedNode.id];
    const spec = NODE_CATALOG[selectedNode.kind];
    const utilPct = (metrics?.utilization ?? 0) * 100;

    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
              <NodeIcon kind={selectedNode.kind} className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate" title={selectedNode.label}>
                {selectedNode.label}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {spec.name} · {spec.category}
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0"
            onClick={() => {
              selectNode(null);
              onClose?.();
            }}
            aria-label="Close inspector"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Live load summary */}
        {selectedNode.kind !== 'client' && metrics ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[var(--text-secondary)]">Peak utilization</span>
              <span
                className={clsx(
                  'font-mono-tabular font-medium',
                  metrics.status === 'danger' && 'text-[var(--status-danger)]',
                  metrics.status === 'warn' && 'text-[var(--status-warn)]',
                  metrics.status === 'ok' && 'text-[var(--status-ok)]',
                )}
              >
                {formatPercent(utilPct, 0)}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <div
                className={clsx(
                  'h-full rounded-full transition-[width] duration-200',
                  metrics.status === 'danger' && 'bg-[var(--status-danger)]',
                  metrics.status === 'warn' && 'bg-[var(--status-warn)]',
                  metrics.status === 'ok' && 'bg-[var(--status-ok)]',
                )}
                style={{ width: `${Math.min(100, Math.max(2, utilPct))}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-[var(--text-muted)]">
              <span>{formatRps(metrics.loadRps)} load</span>
              <span>{formatRps(metrics.effectiveCapacityRps)} max</span>
            </div>
            {(metrics.isSpof || metrics.isOrphan || metrics.onCriticalPath) ? (
              <div className="mt-2.5 flex flex-wrap gap-1">
                {metrics.isSpof ? <Badge tone="danger">SPOF</Badge> : null}
                {metrics.isOrphan ? <Badge tone="warn">Unreachable</Badge> : null}
                {metrics.onCriticalPath ? <Badge tone="accent">Critical path</Badge> : null}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-3">
          <Field label="Label" htmlFor="node-label">
            <Input
              id="node-label"
              value={selectedNode.label}
              maxLength={80}
              onChange={(e) => updateNode(selectedNode.id, { label: e.target.value })}
            />
          </Field>

          <Field label="Subtitle" htmlFor="node-subtitle">
            <Input
              id="node-subtitle"
              placeholder="e.g. Stateless Go cluster"
              value={selectedNode.subtitle ?? ''}
              maxLength={100}
              onChange={(e) => updateNode(selectedNode.id, { subtitle: e.target.value })}
            />
          </Field>

          {selectedNode.kind !== 'client' ? (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Replicas" htmlFor="node-replicas">
                  <Input
                    id="node-replicas"
                    type="number"
                    min={1}
                    max={500}
                    className="font-mono-tabular"
                    value={selectedNode.replicas}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(500, Number(e.target.value) || 1));
                      updateNode(selectedNode.id, { replicas: Math.round(val) });
                    }}
                  />
                </Field>
                <Field label="Latency (ms)" htmlFor="node-latency">
                  <Input
                    id="node-latency"
                    type="number"
                    min={0}
                    max={60000}
                    step={0.5}
                    className="font-mono-tabular"
                    value={selectedNode.latencyMs}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(60000, Number(e.target.value) || 0));
                      updateNode(selectedNode.id, { latencyMs: val });
                    }}
                  />
                </Field>
              </div>

              <Field label="Max RPS per replica" htmlFor="node-rps">
                <Input
                  id="node-rps"
                  type="number"
                  min={1}
                  max={10000000}
                  step={100}
                  className="font-mono-tabular"
                  value={selectedNode.maxRpsPerReplica}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(10_000_000, Number(e.target.value) || 1));
                    updateNode(selectedNode.id, { maxRpsPerReplica: val });
                  }}
                />
              </Field>

              <Field label="Single-node availability" htmlFor="node-avail">
                <select
                  id="node-avail"
                  value={String(selectedNode.availability)}
                  onChange={(e) =>
                    updateNode(selectedNode.id, { availability: Number(e.target.value) })
                  }
                  className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm font-mono-tabular text-[var(--text-primary)] hover-border focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="0.999">99.9% (Three nines)</option>
                  <option value="0.9995">99.95% (Standard HA)</option>
                  <option value="0.9999">99.99% (Four nines)</option>
                  <option value="0.99999">99.999% (Five nines)</option>
                  <option value="0.9985">99.85% (Single-tier)</option>
                </select>
              </Field>

              <label className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 cursor-pointer">
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  Multi-AZ deployment
                </span>
                <input
                  type="checkbox"
                  checked={selectedNode.multiAz}
                  onChange={(e) => updateNode(selectedNode.id, { multiAz: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)] cursor-pointer"
                />
              </label>
            </>
          ) : null}

          {configFieldsFor(selectedNode).map((field) => {
            const value = mergeConfig(selectedNode, {})[field.key];
            return (
              <Field key={field.key} label={field.label} htmlFor={`cfg-${field.key}`} hint={field.effect}>
                {field.kind === 'boolean' ? (
                  <input
                    id={`cfg-${field.key}`}
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) =>
                      updateNode(selectedNode.id, {
                        config: mergeConfig(selectedNode, { [field.key]: e.target.checked }),
                      })
                    }
                  />
                ) : field.kind === 'select' ? (
                  <select
                    id={`cfg-${field.key}`}
                    value={String(value ?? '')}
                    onChange={(e) =>
                      updateNode(selectedNode.id, {
                        config: mergeConfig(selectedNode, { [field.key]: e.target.value }),
                      })
                    }
                    className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm"
                  >
                    {(field.options ?? []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id={`cfg-${field.key}`}
                    type="number"
                    min={field.min}
                    max={field.max}
                    value={typeof value === 'number' ? value : ''}
                    onChange={(e) =>
                      updateNode(selectedNode.id, {
                        config: mergeConfig(selectedNode, { [field.key]: Number(e.target.value) }),
                      })
                    }
                  />
                )}
              </Field>
            );
          })}

          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            {(COMPONENT_LIBRARY_BY_TYPE[selectedNode.componentType ?? defaultComponentType(selectedNode.kind)]).description}
          </p>

          <Field label="Group" htmlFor="node-group" hint="Groups organize components. They do not change simulation routing.">
            <Input
              id="node-group"
              value={selectedNode.groupId ?? ''}
              maxLength={64}
              placeholder="e.g. edge, data, async"
              onChange={(e) => {
                const groupId = e.target.value.trim();
                updateNode(selectedNode.id, { groupId: groupId || undefined });
                if (groupId) {
                  const groups = activeBlueprint.groups ?? [];
                  if (!groups.some((group) => group.id === groupId)) {
                    updateBlueprintMeta({ groups: [...groups, { id: groupId, name: groupId }] });
                  }
                }
              }}
            />
          </Field>

          <Field label="Architecture notes" htmlFor="node-notes">
            <Textarea
              id="node-notes"
              rows={3}
              maxLength={1000}
              placeholder="Sharding key, failover policy, eviction strategy…"
              value={selectedNode.notes ?? ''}
              onChange={(e) => updateNode(selectedNode.id, { notes: e.target.value })}
            />
          </Field>
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
          {onStartConnect ? (
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => onStartConnect(selectedNode.id)}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Connect</span>
            </Button>
          ) : null}
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              deleteNode(selectedNode.id);
              onClose?.();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove</span>
          </Button>
        </div>
      </div>
    );
  }

  if (selectedEdge) {
    const source = activeBlueprint.nodes.find((n) => n.id === selectedEdge.sourceId);
    const target = activeBlueprint.nodes.find((n) => n.id === selectedEdge.targetId);
    const load = analysis.edgeLoads[selectedEdge.id] ?? 0;

    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-[var(--text-primary)]">
              Connection
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <span className="truncate max-w-[100px]">{source?.label ?? '—'}</span>
              <ArrowRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
              <span className="truncate max-w-[100px]">{target?.label ?? '—'}</span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0"
            onClick={() => {
              selectEdge(null);
              onClose?.();
            }}
            aria-label="Close inspector"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)]">Estimated peak flow</span>
          <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
            {formatRps(load)}
          </span>
        </div>

        <Field label="Label" htmlFor="edge-label">
          <Input
            id="edge-label"
            placeholder="e.g. cache miss, write tx"
            value={selectedEdge.label ?? ''}
            maxLength={60}
            onChange={(e) => updateEdge(selectedEdge.id, { label: e.target.value })}
          />
        </Field>

        <Field label="Protocol" htmlFor="edge-protocol">
          <select
            id="edge-protocol"
            value={selectedEdge.protocol}
            onChange={(e) => {
              const protocol = e.target.value as Protocol;
              const check = validateConnection(source, target, protocol);
              if (!check.ok) {
                toast.error(check.reason ?? 'That protocol is not valid for this connection.');
                return;
              }
              updateEdge(selectedEdge.id, { protocol, sync: check.sync });
            }}
            className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm font-mono-tabular text-[var(--text-primary)] hover-border focus:border-[var(--accent)] focus:outline-none"
          >
            {PROTOCOLS.map((proto) => (
              <option key={proto} value={proto}>
                {proto}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Timeout (ms)" htmlFor="edge-timeout" hint="A hop that exceeds this timeout fails or retries.">
          <Input
            id="edge-timeout"
            type="number"
            min={0}
            max={120000}
            value={selectedEdge.timeoutMs ?? 2000}
            onChange={(e) => updateEdge(selectedEdge.id, { timeoutMs: Number(e.target.value) || 0 })}
          />
        </Field>

        <Field label="Retry limit" htmlFor="edge-retries" hint="Retries help transient faults and add load during an outage.">
          <Input
            id="edge-retries"
            type="number"
            min={0}
            max={8}
            value={selectedEdge.retries ?? 0}
            onChange={(e) => updateEdge(selectedEdge.id, { retries: Math.max(0, Math.min(8, Number(e.target.value) || 0)) })}
          />
        </Field>

        <Field
          label="Traffic share"
          htmlFor="edge-share"
          action={
            <span className="font-mono-tabular text-xs text-[var(--text-primary)]">
              {Math.round(selectedEdge.trafficShare * 100)}%
            </span>
          }
        >
          <input
            id="edge-share"
            type="range"
            min={5}
            max={100}
            step={5}
            className="dfs-range"
            value={Math.round(selectedEdge.trafficShare * 100)}
            onChange={(e) =>
              updateEdge(selectedEdge.id, { trafficShare: Number(e.target.value) / 100 })
            }
          />
        </Field>

        <label className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 cursor-pointer">
          <div>
            <div className="text-xs font-medium text-[var(--text-primary)]">Synchronous call</div>
            <div className="text-[11px] text-[var(--text-muted)]">
              Counts toward critical-path latency and SLA
            </div>
          </div>
          <input
            type="checkbox"
            checked={selectedEdge.sync}
            onChange={(e) => updateEdge(selectedEdge.id, { sync: e.target.checked })}
            className="h-4 w-4 accent-[var(--accent)] cursor-pointer shrink-0"
          />
        </label>

        <div className="pt-3 border-t border-[var(--border-subtle)]">
          <Button
            variant="danger"
            size="sm"
            className="w-full"
            onClick={() => {
              deleteEdge(selectedEdge.id);
              onClose?.();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove connection</span>
          </Button>
        </div>
      </div>
    );
  }

  // Default overview & live diagnostics
  return (
    <div className="flex flex-col gap-4">
      <div className="pb-3 border-b border-[var(--border-subtle)]">
        <div className="text-[13px] font-semibold text-[var(--text-primary)]">
          Topology health
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
          Select any node or connection to edit capacity, replicas, latency, or routing.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
          <div className="text-[11px] text-[var(--text-muted)]">Critical path</div>
          <div className="mt-0.5 font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
            {formatLatency(analysis.criticalPathLatencyMs)}
          </div>
        </div>
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
          <div className="text-[11px] text-[var(--text-muted)]">Availability</div>
          <div
            className={clsx(
              'mt-0.5 font-mono-tabular text-sm font-semibold',
              analysis.compositeAvailabilityPct >= activeBlueprint.targetSla
                ? 'text-[var(--status-ok)]'
                : 'text-[var(--status-danger)]',
            )}
          >
            {formatSlaPercent(analysis.compositeAvailabilityPct)}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span>{formatCount(activeBlueprint.nodes.length, 'component')}</span>
        <span>{formatCount(activeBlueprint.edges.length, 'connection')}</span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-xs font-medium text-[var(--text-secondary)]">
          Diagnostics ({analysis.findings.length})
        </div>
        {analysis.findings.length === 0 ? (
          <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-3 text-xs text-[var(--status-ok)]">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>No bottlenecks or single points of failure detected.</span>
          </div>
        ) : (
          analysis.findings.map((finding) => (
            <button
              key={finding.id}
              type="button"
              disabled={!finding.nodeId}
              onClick={() => finding.nodeId && selectNode(finding.nodeId)}
              className={clsx(
                'pressable flex w-full items-start gap-2 rounded-[var(--radius-md)] border p-2.5 text-left',
                finding.nodeId ? 'cursor-pointer hover-border' : 'cursor-default',
                finding.severity === 'danger' &&
                  'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)]',
                finding.severity === 'warn' &&
                  'border-[var(--status-warn-border)] bg-[var(--status-warn-soft)]',
                finding.severity === 'info' &&
                  'border-[var(--border-subtle)] bg-[var(--bg-canvas)]',
              )}
            >
              {finding.severity === 'danger' ? (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-danger)]" />
              ) : finding.severity === 'warn' ? (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warn)]" />
              ) : (
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-medium text-[var(--text-primary)]">
                  {finding.title}
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
                  {finding.remediation}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
