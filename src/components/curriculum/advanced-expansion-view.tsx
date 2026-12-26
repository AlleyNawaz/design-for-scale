import clsx from 'clsx';
import { Compass, FlaskConical, Layers, Network, Rocket, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  ADVANCED_PROJECTS_30,
  EMERGING_TECH_25,
  INDUSTRY_DOMAINS_6,
  KNOWLEDGE_GRAPH_NODES,
  RESEARCH_TRACKS_12,
  SPECIALIZATIONS_20,
} from '@/data/advanced-expansion';

type AeTab = 'specializations' | 'emerging' | 'industries' | 'research' | 'projects' | 'graph';

export function AdvancedExpansionView({
  onOpenLesson,
}: {
  onOpenLesson: (lessonId: string) => void;
}) {
  const [tab, setTab] = useState<AeTab>('specializations');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(KNOWLEDGE_GRAPH_NODES[0].id);

  const activeNode =
    KNOWLEDGE_GRAPH_NODES.find((n) => n.id === selectedNodeId) ?? KNOWLEDGE_GRAPH_NODES[0];

  const maturityTone = (m: string) => {
    if (m === 'Established' || m === 'Production Adoption') return 'accent' as const;
    if (m === 'Emerging') return 'warn' as const;
    return 'neutral' as const;
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
          Advanced Engineering Specializations, Emerging Tech &amp; Research Lab (Step 25)
        </h2>
        <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
          20 advanced specializations, 25 emerging technologies (maturity-classified), 6 industry domains, 12 analytical research tracks, 30 advanced projects, and an 18-node curriculum knowledge graph. All local simulations are honestly labeled.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Advanced expansion tabs">
        {([
          ['specializations', 'Specializations (20)', Layers],
          ['emerging', 'Emerging Tech (25)', Sparkles],
          ['industries', 'Industries (6)', Compass],
          ['research', 'Research Lab (12)', FlaskConical],
          ['projects', 'Projects (30)', Rocket],
          ['graph', 'Knowledge Graph (18)', Network],
        ] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={clsx(
              'pressable h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer inline-flex items-center gap-1.5',
              tab === id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'specializations' ? (
        <div className="grid gap-3 md:grid-cols-2">
          {SPECIALIZATIONS_20.map((sp) => (
            <div key={sp.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">{sp.title}</span>
                <Badge tone="neutral">{sp.category}</Badge>
              </div>
              <p className="mt-1.5 text-[12px] text-[var(--text-secondary)]">{sp.summary}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {sp.topics.map((t) => (
                  <span key={t} className="rounded bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">{t}</span>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-[var(--text-muted)]">Lab: {sp.practicalLab} · Reuses: {sp.pairedAsset}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'emerging' ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {EMERGING_TECH_25.map((et) => (
            <div key={et.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">{et.number}. {et.name}</span>
                <Badge tone={maturityTone(et.maturity)}>{et.maturity}</Badge>
              </div>
              <p className="mt-1.5 text-[12px] text-[var(--text-secondary)]">{et.howItWorks}</p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">Limits: {et.limitations}</p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">Security: {et.securityNote} (as of {et.researchDate})</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'industries' ? (
        <div className="grid gap-3 md:grid-cols-2">
          {INDUSTRY_DOMAINS_6.map((ind) => (
            <div key={ind.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">{ind.title}</h3>
              <p className="mt-1 text-[12px] text-[var(--text-secondary)]">{ind.caseStudySummary}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {ind.coreChallenges.map((c) => (
                  <span key={c} className="rounded bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">{c}</span>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-[var(--text-muted)]">{ind.safetyOrComplianceNote}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'research' ? (
        <div className="grid gap-3 md:grid-cols-2">
          {RESEARCH_TRACKS_12.map((rt) => (
            <div key={rt.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">{rt.number}. {rt.title}</span>
                <Badge tone="warn">Simulated</Badge>
              </div>
              <p className="mt-1.5 text-[12px] text-[var(--text-primary)]"><strong>Q:</strong> {rt.question}</p>
              <p className="mt-1 text-[12px] text-[var(--text-secondary)]"><strong>Hypothesis:</strong> {rt.hypothesis}</p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">Limits: {rt.limitations}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'projects' ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ADVANCED_PROJECTS_30.map((p) => (
            <div key={p.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">{p.number}. {p.title}</span>
                <Badge tone="neutral">{p.domain}</Badge>
              </div>
              <p className="mt-1.5 text-[12px] text-[var(--text-secondary)]">{p.coreArchitecture}</p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">Failure case: {p.failureScenario}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'graph' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 flex flex-wrap gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            {KNOWLEDGE_GRAPH_NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedNodeId(n.id)}
                className={clsx(
                  'pressable rounded-[var(--radius-sm)] border px-3 py-2 text-xs font-medium cursor-pointer',
                  selectedNodeId === n.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]',
                )}
              >
                {n.label}
              </button>
            ))}
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">{activeNode.label}</h3>
            <Badge tone="accent" className="mt-1">{activeNode.kind}</Badge>
            <p className="mt-3 text-[12px] text-[var(--text-secondary)]">
              <strong>Prerequisites:</strong>{' '}
              {activeNode.dependsOn.length > 0
                ? activeNode.dependsOn
                    .map((id) => KNOWLEDGE_GRAPH_NODES.find((x) => x.id === id)?.label ?? id)
                    .join(', ')
                : 'None (entry point)'}
            </p>
            <p className="mt-2 text-[12px] text-[var(--text-secondary)]">
              <strong>Unlocks:</strong>{' '}
              {activeNode.unlocks.length > 0
                ? activeNode.unlocks
                    .map((id) => KNOWLEDGE_GRAPH_NODES.find((x) => x.id === id)?.label ?? id)
                    .join(', ')
                : 'Capstone / Terminal specialization'}
            </p>
            {activeNode.targetId.startsWith('LES-') ? (
              <button
                type="button"
                onClick={() => onOpenLesson(activeNode.targetId)}
                className="mt-3 text-[12px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Open linked lesson {activeNode.targetId}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
