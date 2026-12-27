import clsx from 'clsx';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Copy,
  FileText,
  Flame,
  GitBranch,
  LayoutGrid,
  Plus,
  RotateCcw,
  Scale,
  SlidersHorizontal,
  Trash2,
  Activity,
} from 'lucide-react';
import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Menu } from '@base-ui/react/menu';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TopologyView } from '@/components/topology/topology-view';
import { CASE_STUDIES } from '@/data/curriculum/case-studies';
import { evaluateCaseStudy } from '@/domain/evaluator';
import { runArchitectureReview } from '@/domain/sd-validator';
import type { Blueprint } from '@/domain/schema';
import { useWorkbench, type WorkbenchView } from '@/state/workbench-store';
import { CaseStudyCatalog } from './case-study-catalog';

const CapacityView = lazy(() =>
  import('@/components/capacity/capacity-view').then((m) => ({ default: m.CapacityView })),
);
const TradeoffsView = lazy(() =>
  import('@/components/tradeoffs/tradeoffs-view').then((m) => ({ default: m.TradeoffsView })),
);
const SpecView = lazy(() =>
  import('@/components/spec/spec-view').then((m) => ({ default: m.SpecView })),
);
const SimulateView = lazy(() =>
  import('@/components/playground/simulate-view').then((m) => ({ default: m.SimulateView })),
);

const PLAYGROUND_TABS: Array<{ id: WorkbenchView; label: string; icon: typeof GitBranch }> = [
  { id: 'topology', label: 'Topology', icon: GitBranch },
  { id: 'capacity', label: 'Capacity', icon: SlidersHorizontal },
  { id: 'simulate', label: 'Simulate', icon: Activity },
  { id: 'tradeoffs', label: 'Trade-offs', icon: Scale },
  { id: 'spec', label: 'Spec', icon: FileText },
];

export function PlaygroundView({
  onOpenNewBlueprint,
  onOpenLesson,
  onOpenLab,
}: {
  onOpenNewBlueprint: () => void;
  onOpenLesson?: (lessonId: string) => void;
  onOpenLab?: (labId: string) => void;
}) {
  const {
    blueprints,
    activeBlueprint,
    activeView,
    setView,
    selectBlueprint,
    duplicateActiveBlueprint,
    deleteBlueprint,
    replaceActiveBlueprint,
    resetAll,
    analysis,
  } = useWorkbench();

  const [rubricOpen, setRubricOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [showCases, setShowCases] = useState(false);
  const [activeFault, setActiveFault] = useState<string | null>(null);
  const baselineRef = useRef<Blueprint | null>(null);

  const injectFault = (fault: 'spike' | 'db' | 'cache' | 'az') => {
    const source = baselineRef.current && baselineRef.current.id === activeBlueprint.id
      ? baselineRef.current
      : activeBlueprint;
    if (!baselineRef.current || baselineRef.current.id !== activeBlueprint.id) {
      baselineRef.current = structuredClone(activeBlueprint);
    }
    const next = structuredClone(source);
    if (fault === 'spike') {
      next.capacity.peakMultiplier = Math.min(100, Math.round(source.capacity.peakMultiplier * 4));
      setActiveFault('4× traffic spike');
      toast('Injected 4× peak traffic spike — inspect bottlenecks & capacity');
    } else if (fault === 'db') {
      next.nodes = next.nodes.map((n) =>
        n.kind === 'database' ? { ...n, replicas: 1, multiAz: false, availability: 0.96 } : n,
      );
      setActiveFault('Primary DB degraded');
      toast('Injected primary DB degradation (1 replica, single-AZ, 96% avail)');
    } else if (fault === 'cache') {
      next.capacity.cacheHitPercent = 0;
      next.nodes = next.nodes.map((n) =>
        n.kind === 'cache' ? { ...n, availability: 0.9, latencyMs: n.latencyMs + 120 } : n,
      );
      setActiveFault('Cache outage (0% hit)');
      toast('Injected cache outage — 0% hit rate hits origin DB directly');
    } else {
      next.nodes = next.nodes.map((n) => ({
        ...n,
        replicas: Math.max(1, Math.ceil(n.replicas * 0.5)),
        multiAz: false,
      }));
      setActiveFault('Single-AZ outage');
      toast('Injected AZ loss — surviving replicas halved, Multi-AZ disabled');
    }
    replaceActiveBlueprint(next);
  };

  const restoreBaseline = () => {
    if (baselineRef.current) {
      replaceActiveBlueprint(baselineRef.current);
      baselineRef.current = null;
    }
    setActiveFault(null);
    toast.success('Restored baseline architecture');
  };

  const matchedCaseStudy = useMemo(
    () =>
      CASE_STUDIES.find(
        (cs) =>
          cs.presetId === activeBlueprint.id ||
          activeBlueprint.name.toLowerCase().includes(cs.title.toLowerCase().split(' ')[0]),
      ) ?? null,
    [activeBlueprint.id, activeBlueprint.name],
  );

  const evaluation = useMemo(
    () =>
      matchedCaseStudy
        ? evaluateCaseStudy(matchedCaseStudy, activeBlueprint, analysis)
        : null,
    [matchedCaseStudy, activeBlueprint, analysis],
  );

  const dangerCount = analysis.findings.filter((f) => f.severity === 'danger').length;
  const archReview = useMemo(() => runArchitectureReview(activeBlueprint), [activeBlueprint]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Compact secondary toolbar for the Architecture Playground */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 md:px-4 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Menu.Root>
            <Menu.Trigger className="pressable flex h-7 max-w-[210px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer hover-border">
              <span className="truncate">{activeBlueprint.name}</span>
              <span className="text-[var(--text-muted)]">▾</span>
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner sideOffset={6} align="start" className="z-50">
                <Menu.Popup className="ui-popover w-[270px] p-1.5 outline-none">
                  <div className="px-2 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                    Scenarios & blueprints
                  </div>
                  <div className="max-h-[240px] overflow-y-auto overscroll-contain">
                    {blueprints.map((bp) => (
                      <Menu.Item
                        key={bp.id}
                        onClick={() => selectBlueprint(bp.id)}
                        className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-xs text-[var(--text-primary)] cursor-pointer outline-none data-[highlighted]:bg-[var(--bg-elevated)]"
                      >
                        <span className="truncate font-medium">{bp.name}</span>
                        {bp.id === activeBlueprint.id ? (
                          <span className="text-[10px] text-[var(--accent)]">Active</span>
                        ) : null}
                      </Menu.Item>
                    ))}
                  </div>
                  <div className="my-1.5 h-px bg-[var(--border-subtle)]" />
                  <Menu.Item
                    onClick={onOpenNewBlueprint}
                    className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs text-[var(--text-primary)] cursor-pointer outline-none data-[highlighted]:bg-[var(--bg-elevated)]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <span>New blueprint</span>
                  </Menu.Item>
                  <Menu.Item
                    onClick={duplicateActiveBlueprint}
                    className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs text-[var(--text-primary)] cursor-pointer outline-none data-[highlighted]:bg-[var(--bg-elevated)]"
                  >
                    <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <span>Duplicate current</span>
                  </Menu.Item>
                  {blueprints.length > 1 ? (
                    <Menu.Item
                      onClick={() => deleteBlueprint(activeBlueprint.id)}
                      className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs text-[var(--status-danger)] cursor-pointer outline-none data-[highlighted]:bg-[var(--status-danger-soft)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete current</span>
                    </Menu.Item>
                  ) : null}
                  <Menu.Item
                    onClick={resetAll}
                    className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs text-[var(--text-secondary)] cursor-pointer outline-none data-[highlighted]:bg-[var(--bg-elevated)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <span>Reset presets</span>
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>

          {evaluation ? (
            <button
              type="button"
              onClick={() => setRubricOpen((v) => !v)}
              className="cursor-pointer"
            >
              <Badge tone={evaluation.scorePct === 100 ? 'ok' : 'accent'} className="font-mono-tabular">
                Rubric {evaluation.passedCount}/{evaluation.totalCount}
              </Badge>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setReviewOpen((v) => !v)}
            className="cursor-pointer"
          >
            <Badge
              tone={archReview.scorePct >= 85 ? 'ok' : archReview.scorePct >= 65 ? 'accent' : 'warn'}
              className="font-mono-tabular"
            >
              Review {archReview.scorePct}%
            </Badge>
          </button>

          {dangerCount > 0 ? (
            <Badge tone="danger" className="hidden sm:inline-flex font-mono-tabular">
              <AlertTriangle className="h-3 w-3" />
              {dangerCount} {dangerCount === 1 ? 'risk' : 'risks'}
            </Badge>
          ) : null}
        </div>

        <nav aria-label="Playground tools" className="flex items-center gap-0.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5">
          <button
            type="button"
            role="tab"
            aria-selected={showCases}
            onClick={() => setShowCases(true)}
            className={clsx(
              'pressable flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer',
              showCases
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                : 'text-[var(--text-secondary)] hover-text',
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">40 Cases</span>
          </button>
          {PLAYGROUND_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = !showCases && activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setShowCases(false);
                  setView(tab.id);
                }}
                className={clsx(
                  'pressable flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer',
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                    : 'text-[var(--text-secondary)] hover-text',
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Expandable scenario evaluation rubric bar */}
      {rubricOpen && evaluation && matchedCaseStudy ? (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 shrink-0">
          <div className="mx-auto max-w-[1200px] flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Scenario rubric — {matchedCaseStudy.title} ({evaluation.scorePct}%)
              </span>
              <Button variant="ghost" size="sm" className="h-6 text-[11px]" onClick={() => setRubricOpen(false)}>
                Hide
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
              {evaluation.items.map((item) => (
                <div
                  key={item.id}
                  className={clsx(
                    'flex items-start gap-2 rounded-[var(--radius-sm)] border p-2 text-[11px]',
                    item.passed
                      ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]',
                  )}
                >
                  {item.passed ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-ok)]" />
                  ) : (
                    <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  )}
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--text-primary)]">{item.label}</div>
                    <div className="text-[var(--text-muted)] mt-0.5">{item.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Deterministic rule-based architecture review panel */}
      {reviewOpen ? (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 shrink-0 max-h-[260px] overflow-y-auto">
          <div className="mx-auto max-w-[1200px] flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Architecture Review: {activeBlueprint.name} ({archReview.scorePct}% rule-based score)
              </span>
              <Button variant="ghost" size="sm" className="h-6 text-[11px]" onClick={() => setReviewOpen(false)}>
                Hide
              </Button>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">{archReview.summary} {archReview.disclaimer}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {archReview.findings.map((item) => (
                <div
                  key={item.id}
                  className={clsx(
                    'rounded-[var(--radius-sm)] border p-2 text-[11px] space-y-0.5',
                    item.severity === 'critical'
                      ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)]'
                      : item.severity === 'pass'
                        ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]',
                  )}
                >
                  <div className="flex items-center justify-between gap-1 font-medium text-[var(--text-primary)]">
                    <span>{item.dimension}</span>
                    <span className="text-[10px] uppercase">{item.severity}</span>
                  </div>
                  <div className="font-medium text-[var(--text-primary)]">{item.title}</div>
                  <div className="text-[var(--text-muted)]">{item.suggestion}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Failure scenario injectors bar (Break It → Fix It) */}
      {!showCases && activeView === 'topology' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 md:px-4 text-xs shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 font-medium text-[var(--text-muted)] mr-1">
              <Flame className="h-3.5 w-3.5 text-[var(--status-warn)]" />
              <span>Break it:</span>
            </span>
            <button
              type="button"
              onClick={() => injectFault('spike')}
              className="pressable h-6 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] cursor-pointer hover-border"
            >
              4× Traffic Spike
            </button>
            <button
              type="button"
              onClick={() => injectFault('db')}
              className="pressable h-6 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] cursor-pointer hover-border"
            >
              Degrade Primary DB
            </button>
            <button
              type="button"
              onClick={() => injectFault('cache')}
              className="pressable h-6 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] cursor-pointer hover-border"
            >
              Cache Outage
            </button>
            <button
              type="button"
              onClick={() => injectFault('az')}
              className="pressable h-6 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--text-secondary)] cursor-pointer hover-border"
            >
              Single-AZ Loss
            </button>
          </div>
          {activeFault ? (
            <div className="flex items-center gap-2">
              <Badge tone="danger" className="text-[10.5px]">{activeFault}</Badge>
              <Button variant="secondary" size="sm" className="h-6 px-2 text-[11px]" onClick={restoreBaseline}>
                <RotateCcw className="h-3 w-3" />
                <span>Restore</span>
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Workbench body */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {showCases ? (
          <CaseStudyCatalog
            onLoadPreset={(presetId) => {
              selectBlueprint(presetId);
              setView('topology');
              setShowCases(false);
            }}
          />
        ) : activeView === 'topology' ? (
          <TopologyView />
        ) : activeView === 'capacity' ? (
          <Suspense fallback={<div className="p-6 text-xs text-[var(--text-muted)]">Loading Capacity Estimator…</div>}>
            <CapacityView />
          </Suspense>
        ) : activeView === 'simulate' ? (
          <Suspense fallback={<div className="p-6 text-xs text-[var(--text-muted)]">Loading simulation workbench…</div>}>
            <SimulateView onOpenLesson={onOpenLesson} onOpenLab={onOpenLab} />
          </Suspense>
        ) : activeView === 'tradeoffs' ? (
          <Suspense fallback={<div className="p-6 text-xs text-[var(--text-muted)]">Loading Trade-offs Matrix…</div>}>
            <TradeoffsView />
          </Suspense>
        ) : (
          <Suspense fallback={<div className="p-6 text-xs text-[var(--text-muted)]">Loading Architecture Spec…</div>}>
            <SpecView />
          </Suspense>
        )}
      </div>
    </div>
  );
}
