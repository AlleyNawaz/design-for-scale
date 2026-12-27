import { Drawer } from '@base-ui/react/drawer';
import clsx from 'clsx';
import {
  Link2,
  Maximize2,
  Minus,
  PanelRightOpen,
  Plus,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { NodeIcon } from '@/components/shell/node-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatLatency, formatPercent, formatRpsShort } from '@/domain/format';
import { useWorkbench } from '@/state/workbench-store';
import { AddNodePopover } from './add-node-popover';
import { TopologyInspectorContent } from './topology-inspector';

const NODE_WIDTH = 188;
const NODE_HEIGHT = 82;
const GRID_SIZE = 20;

function snap(value: number) {
  return Math.round(value / GRID_SIZE) * GRID_SIZE;
}

export function TopologyView() {
  const {
    activeBlueprint,
    selectedNodeId,
    selectedEdgeId,
    analysis,
    selectNode,
    selectEdge,
    moveNode,
    addEdge,
    addNodeFromCatalog,
    deleteNode,
  } = useWorkbench();

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 20, y: 20 });
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [listView, setListView] = useState(false);

  const worldRef = useRef<HTMLDivElement>(null);
  const panStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const dragNodeRef = useRef<{
    nodeId: string;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    el: HTMLDivElement;
    moved: boolean;
  } | null>(null);

  // Cancel connect mode on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && connectSourceId) {
        setConnectSourceId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [connectSourceId]);

  const openInspectorIfMobile = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    }
  }, []);

  const handleResetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 20, y: 20 });
  }, []);

  // Canvas background pan (direct transform write during drag — zero React re-renders per frame)
  const onCanvasPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.canvasBg) return;
    if (connectSourceId) {
      setConnectSourceId(null);
      return;
    }
    selectNode(null);
    selectEdge(null);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    panStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const onCanvasPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const panState = panStateRef.current;
    if (!panState || panState.pointerId !== e.pointerId || !worldRef.current) return;
    const nextX = panState.originX + (e.clientX - panState.startX);
    const nextY = panState.originY + (e.clientY - panState.startY);
    worldRef.current.style.transform = `translate3d(${nextX}px, ${nextY}px, 0) scale(${zoom})`;
  };

  const onCanvasPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const panState = panStateRef.current;
    if (!panState || panState.pointerId !== e.pointerId) return;
    const nextX = panState.originX + (e.clientX - panState.startX);
    const nextY = panState.originY + (e.clientY - panState.startY);
    panStateRef.current = null;
    setPan({ x: nextX, y: nextY });
  };

  // Node drag handlers (1:1 tracking, no transitions while dragging)
  const onNodePointerDown = (e: ReactPointerEvent<HTMLDivElement>, nodeId: string, x: number, y: number) => {
    e.stopPropagation();

    if (connectSourceId) {
      if (connectSourceId !== nodeId) {
        addEdge(connectSourceId, nodeId);
      }
      setConnectSourceId(null);
      return;
    }

    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragNodeRef.current = {
      nodeId,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: x,
      originY: y,
      el: e.currentTarget,
      moved: false,
    };
    e.currentTarget.dataset.dragging = 'true';
  };

  const onNodePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragNodeRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = (e.clientX - drag.startX) / zoom;
    const dy = (e.clientY - drag.startY) / zoom;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;
    const nextX = drag.originX + dx;
    const nextY = drag.originY + dy;
    drag.el.style.transform = `translate3d(${nextX}px, ${nextY}px, 0)`;
  };

  const onNodePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragNodeRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    delete drag.el.dataset.dragging;
    const dx = (e.clientX - drag.startX) / zoom;
    const dy = (e.clientY - drag.startY) / zoom;
    dragNodeRef.current = null;

    if (drag.moved) {
      moveNode(drag.nodeId, snap(drag.originX + dx), snap(drag.originY + dy));
    } else {
      selectNode(drag.nodeId);
      openInspectorIfMobile();
    }
  };

  const criticalSet = new Set(analysis.criticalPathNodeIds);
  const nodeMap = new Map(activeBlueprint.nodes.map((n) => [n.id, n]));

  return (
    <div className="relative flex min-h-0 flex-1 overflow-hidden">
      {/* Main interactive canvas */}
      <div
        className="canvas-grid relative min-w-0 flex-1 overflow-hidden select-none touch-none"
        onPointerDown={onCanvasPointerDown}
        onPointerMove={onCanvasPointerMove}
        onPointerUp={onCanvasPointerUp}
        onPointerCancel={onCanvasPointerUp}
        data-canvas-bg="true"
        role="region"
        aria-label="Architecture topology canvas"
      >
        {/* Floating compact canvas toolbar */}
        <div
          className="absolute left-3 top-3 z-20 flex flex-wrap items-center gap-1.5"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <AddNodePopover />

          <Button
            variant={connectSourceId ? 'primary' : 'secondary'}
            size="sm"
            className="h-8"
            onClick={() => {
              if (connectSourceId) {
                setConnectSourceId(null);
              } else if (selectedNodeId) {
                setConnectSourceId(selectedNodeId);
              } else if (activeBlueprint.nodes[0]) {
                setConnectSourceId(activeBlueprint.nodes[0].id);
              }
            }}
            disabled={activeBlueprint.nodes.length < 2}
          >
            {connectSourceId ? (
              <>
                <X className="h-3.5 w-3.5" />
                <span>Cancel connect</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Connect</span>
              </>
            )}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="h-8"
            onClick={() => setListView((value) => !value)}
          >
            {listView ? 'Canvas' : 'List'}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="h-8 lg:hidden"
            onClick={() => setMobileSheetOpen(true)}
            aria-label="Open inspector"
          >
            <PanelRightOpen className="h-3.5 w-3.5" />
            <span>Inspect</span>
          </Button>
        </div>

        {/* Connect-mode status banner */}
        {connectSourceId ? (
          <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent)] shadow-[var(--shadow-xs)] whitespace-nowrap">
            Click a target component to connect (Esc to cancel)
          </div>
        ) : null}

        {/* Zoom controls */}
        <div
          className="absolute bottom-3 left-3 z-20 flex items-center gap-0.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 shadow-[var(--shadow-xs)]"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))}
            aria-label="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-[44px] text-center font-mono-tabular text-[11px] font-medium text-[var(--text-secondary)]">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
            aria-label="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
          <div className="mx-0.5 h-4 w-px bg-[var(--border-subtle)]" />
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleResetView}
            aria-label="Reset view"
            title="Reset zoom and pan"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Empty state */}
        {activeBlueprint.nodes.length === 0 ? (
          <div
            className="absolute inset-0 flex items-center justify-center p-6"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="max-w-sm rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--shadow-xs)]">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                No components yet
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                Add a client entry node, application tier, cache, or database to model load propagation and detect bottlenecks.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button variant="primary" size="sm" onClick={() => addNodeFromCatalog('client', { x: 80, y: 180 })}>
                  Add Client Apps
                </Button>
                <Button variant="secondary" size="sm" onClick={() => addNodeFromCatalog('service', { x: 340, y: 180 })}>
                  Add Service
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* World layer: SVG edges + HTML draggable nodes */
          <div
            ref={worldRef}
            className="absolute left-0 top-0 origin-top-left"
            style={{
              width: 1800,
              height: 1100,
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
            data-canvas-bg="true"
          >
            <svg
              width={1800}
              height={1100}
              className="pointer-events-none absolute inset-0 overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="arrow-default"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--border-strong)" />
                </marker>
                <marker
                  id="arrow-accent"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--accent)" />
                </marker>
              </defs>

              {activeBlueprint.edges.map((edge) => {
                const source = nodeMap.get(edge.sourceId);
                const target = nodeMap.get(edge.targetId);
                if (!source || !target) return null;

                const sx = source.x + NODE_WIDTH;
                const sy = source.y + NODE_HEIGHT / 2;
                const tx = target.x;
                const ty = target.y + NODE_HEIGHT / 2;

                const dx = Math.max(50, Math.abs(tx - sx) * 0.45);
                const path = `M ${sx} ${sy} C ${sx + dx} ${sy}, ${tx - dx} ${ty}, ${tx} ${ty}`;

                const isSelected = selectedEdgeId === edge.id;
                const isCritical =
                  edge.sync && criticalSet.has(source.id) && criticalSet.has(target.id);

                return (
                  <path
                    key={edge.id}
                    d={path}
                    fill="none"
                    stroke={isSelected || isCritical ? 'var(--accent)' : 'var(--border-strong)'}
                    strokeWidth={isSelected ? 2.2 : isCritical ? 1.8 : 1.4}
                    strokeDasharray={edge.sync ? undefined : '5 4'}
                    markerEnd={isSelected || isCritical ? 'url(#arrow-accent)' : 'url(#arrow-default)'}
                  />
                );
              })}
            </svg>

            {/* Clickable edge midpoint load pills */}
            {activeBlueprint.edges.map((edge) => {
              const source = nodeMap.get(edge.sourceId);
              const target = nodeMap.get(edge.targetId);
              if (!source || !target) return null;

              const mx = (source.x + NODE_WIDTH + target.x) / 2;
              const my = (source.y + target.y + NODE_HEIGHT) / 2;
              const isSelected = selectedEdgeId === edge.id;
              const load = analysis.edgeLoads[edge.id] ?? 0;

              return (
                <button
                  key={`pill-${edge.id}`}
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    selectEdge(edge.id);
                    openInspectorIfMobile();
                  }}
                  style={{
                    transform: `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`,
                  }}
                  className={clsx(
                    'pressable absolute left-0 top-0 z-10 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-mono-tabular whitespace-nowrap cursor-pointer',
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
                  )}
                  title={`${edge.protocol}${edge.label ? ` · ${edge.label}` : ''} · ${edge.sync ? 'Sync' : 'Async'}`}
                >
                  <span>{edge.label || edge.protocol}</span>
                  <span className="text-[var(--text-muted)]">{formatRpsShort(load)}</span>
                </button>
              );
            })}

            {/* Draggable node cards */}
            {activeBlueprint.nodes.map((node) => {
              const metrics = analysis.nodeMetrics[node.id];
              const isSelected = selectedNodeId === node.id;
              const isConnectSource = connectSourceId === node.id;
              const utilPct = (metrics?.utilization ?? 0) * 100;

              return (
                <div
                  key={node.id}
                  onPointerDown={(e) => onNodePointerDown(e, node.id, node.x, node.y)}
                  onPointerMove={onNodePointerMove}
                  onPointerUp={onNodePointerUp}
                  onPointerCancel={onNodePointerUp}
                  style={{
                    width: NODE_WIDTH,
                    height: NODE_HEIGHT,
                    transform: `translate3d(${node.x}px, ${node.y}px, 0)`,
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.label}, ${metrics ? `${formatPercent(utilPct, 0)} utilized` : ''}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectNode(node.id);
                      openInspectorIfMobile();
                    }
                    if (e.key === 'Delete' || e.key === 'Backspace') {
                      e.preventDefault();
                      deleteNode(node.id);
                    }
                    const step = e.shiftKey ? 40 : 20;
                    if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      moveNode(node.id, node.x - step, node.y);
                    }
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      moveNode(node.id, node.x + step, node.y);
                    }
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      moveNode(node.id, node.x, node.y - step);
                    }
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      moveNode(node.id, node.x, node.y + step);
                    }
                  }}
                  className={clsx(
                    'drag-handle absolute left-0 top-0 z-10 flex flex-col justify-between rounded-[var(--radius-md)] border bg-[var(--bg-surface)] p-2.5 shadow-[var(--shadow-xs)] cursor-grab active:cursor-grabbing outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                    isSelected || isConnectSource
                      ? 'border-[var(--accent)] ring-2 ring-[var(--accent-soft)]'
                      : metrics?.status === 'danger'
                        ? 'border-[var(--status-danger-border)]'
                        : metrics?.status === 'warn'
                          ? 'border-[var(--status-warn-border)]'
                          : 'border-[var(--border-subtle)] hover-border',
                  )}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <div
                      className={clsx(
                        'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border',
                        metrics?.status === 'danger'
                          ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                          : metrics?.status === 'warn'
                            ? 'border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                      )}
                    >
                      <NodeIcon kind={node.kind} className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className="truncate text-[12px] font-semibold leading-tight text-[var(--text-primary)]"
                        title={node.label}
                      >
                        {node.label}
                      </div>
                      <div
                        className="truncate text-[10px] leading-tight text-[var(--text-muted)] mt-0.5"
                        title={node.subtitle}
                      >
                        {node.subtitle || `${node.replicas}× · ${formatLatency(node.latencyMs)}`}
                      </div>
                    </div>
                  </div>

                  {node.kind === 'client' ? (
                    <div className="flex items-center justify-between text-[10px] font-mono-tabular text-[var(--text-muted)]">
                      <span>Ingress</span>
                      <span>{formatRpsShort(metrics?.loadRps ?? 0)}</span>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[10px] font-mono-tabular">
                        <span className="text-[var(--text-muted)]">
                          {node.replicas}× · {formatRpsShort(metrics?.loadRps ?? 0)}
                        </span>
                        {metrics?.isSpof ? (
                          <span className="font-medium text-[var(--status-danger)]">SPOF</span>
                        ) : (
                          <span
                            className={clsx(
                              metrics?.status === 'danger' && 'text-[var(--status-danger)] font-medium',
                              metrics?.status === 'warn' && 'text-[var(--status-warn)] font-medium',
                              metrics?.status === 'ok' && 'text-[var(--text-secondary)]',
                            )}
                          >
                            {formatPercent(utilPct, 0)}
                          </span>
                        )}
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                        <div
                          className={clsx(
                            'h-full rounded-full',
                            metrics?.status === 'danger' && 'bg-[var(--status-danger)]',
                            metrics?.status === 'warn' && 'bg-[var(--status-warn)]',
                            metrics?.status === 'ok' && 'bg-[var(--accent)]',
                          )}
                          style={{ width: `${Math.min(100, Math.max(3, utilPct))}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Quick-connect indicator badge when active */}
                  {isConnectSource ? (
                    <Badge tone="accent" className="absolute -top-2.5 right-2 px-1.5 py-0 text-[10px]">
                      Source
                    </Badge>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {listView ? (
        <div className="absolute inset-x-3 top-14 bottom-3 z-30 overflow-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 lg:right-[340px]">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Architecture list</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Select a component, connect it, or remove it without dragging.
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {activeBlueprint.nodes.map((node) => (
              <li key={node.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-2 text-xs">
                <button type="button" className="font-medium cursor-pointer" onClick={() => selectNode(node.id)}>
                  {node.label}
                </button>
                <span className="text-[var(--text-muted)]">{node.kind}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (selectedNodeId && selectedNodeId !== node.id) addEdge(selectedNodeId, node.id);
                    else selectNode(node.id);
                  }}
                >
                  {selectedNodeId && selectedNodeId !== node.id ? 'Connect selected here' : 'Select'}
                </Button>
                <Button variant="danger" size="sm" onClick={() => deleteNode(node.id)}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
          <h3 className="mt-4 text-xs font-semibold">Connections</h3>
          <ul className="mt-2 flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
            {activeBlueprint.edges.map((edge) => {
              const source = nodeMap.get(edge.sourceId);
              const target = nodeMap.get(edge.targetId);
              return (
                <li key={edge.id}>
                  <button type="button" className="cursor-pointer" onClick={() => selectEdge(edge.id)}>
                    {source?.label ?? edge.sourceId} to {target?.label ?? edge.targetId} ({edge.protocol})
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {/* Desktop right-hand docked inspector rail */}
      <aside
        aria-label="Component inspector"
        className="hidden lg:flex w-[320px] shrink-0 flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      >
        <div className="scroll-pane flex-1 p-4">
          <TopologyInspectorContent
            onStartConnect={(nodeId) => setConnectSourceId(nodeId)}
          />
        </div>
      </aside>

      {/* Mobile / Tablet swipeable bottom sheet inspector */}
      <Drawer.Root open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
        <Drawer.Portal>
          <Drawer.Backdrop className="ui-backdrop fixed inset-0 z-50 lg:hidden" />
          <Drawer.Popup className="ui-drawer-popup fixed inset-x-0 bottom-0 z-50 flex max-h-[82dvh] flex-col lg:hidden outline-none">
            <div className="flex justify-center py-2.5 shrink-0">
              <div className="h-1 w-9 rounded-full bg-[var(--border-strong)]" />
            </div>
            <div className="scroll-pane flex-1 px-4 pb-2" data-base-ui-swipe-ignore>
              <TopologyInspectorContent
                onClose={() => setMobileSheetOpen(false)}
                onStartConnect={(nodeId) => {
                  setConnectSourceId(nodeId);
                  setMobileSheetOpen(false);
                }}
              />
            </div>
          </Drawer.Popup>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}
