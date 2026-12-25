import { ArrowLeft, ArrowRight, CheckCircle2, LayoutGrid } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CodeBlock } from '@/components/ui/code-block';
import type { DeepCaseStudy } from '@/data/case-studies-deep';
import { useLearning } from '@/state/learning-store';

export function CaseStudyReader({
  study,
  onBack,
  onLoadPreset,
}: {
  study: DeepCaseStudy;
  onBack: () => void;
  onLoadPreset?: (presetId: string) => void;
}) {
  const { completedCaseStudies, toggleCaseStudyDone } = useLearning();
  const catalogKey = `case-${study.catalogNumber}`;
  const isDone =
    completedCaseStudies.includes(study.id) || completedCaseStudies.includes(catalogKey);

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[880px] flex-col gap-7 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="pressable inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer hover-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to 40 case studies</span>
          </button>
          <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
            Case #{study.catalogNumber} · Deep Engineering Design
          </span>
        </div>

        <header className="border-b border-[var(--border-subtle)] pb-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">Deep case study</Badge>
            <Badge tone="neutral" className="capitalize">{study.difficulty}</Badge>
            <span className="text-xs text-[var(--text-muted)]">{study.domain}</span>
          </div>
          <h1 className="text-[24px] md:text-[30px] font-semibold tracking-[-0.025em] leading-tight text-[var(--text-primary)]">
            {study.title}
          </h1>
          <p className="text-[14.5px] leading-relaxed text-[var(--text-secondary)]">{study.summary}</p>
          <p className="text-[11px] text-[var(--text-muted)]">{study.sourceNote}</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {study.presetId && onLoadPreset ? (
              <Button variant="primary" size="sm" onClick={() => onLoadPreset(study.presetId!)}>
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Open interactive canvas</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : null}
            <Button variant="secondary" size="sm" onClick={() => toggleCaseStudyDone(study.id)}>
              <CheckCircle2 className={isDone ? 'h-3.5 w-3.5 text-[var(--status-ok)]' : 'h-3.5 w-3.5'} />
              <span>{isDone ? 'Completed' : 'Mark studied'}</span>
            </Button>
          </div>
        </header>

        {/* Requirements */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Functional requirements</h2>
            <ul className="mt-2 list-disc pl-5 text-xs leading-relaxed text-[var(--text-secondary)] flex flex-col gap-1">
              {study.functionalRequirements.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Non-functional requirements</h2>
            <ul className="mt-2 list-disc pl-5 text-xs leading-relaxed text-[var(--text-secondary)] flex flex-col gap-1">
              {study.nonFunctionalRequirements.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        </section>

        {/* Capacity Estimation */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            Capacity estimation math
          </h2>
          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                  <th className="py-2 px-3 font-medium">Metric</th>
                  <th className="py-2 px-3 font-medium">Formula</th>
                  <th className="py-2 px-3 font-medium">Estimate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {study.capacityMath.map((row) => (
                  <tr key={row.label}>
                    <td className="py-2 px-3 font-medium text-[var(--text-primary)]">{row.label}</td>
                    <td className="py-2 px-3 font-mono-tabular text-[var(--text-secondary)]">{row.formula}</td>
                    <td className="py-2 px-3 font-mono-tabular font-semibold text-[var(--accent)]">{row.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Architecture Flow */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            High-level architecture flow
          </h2>
          <div className="canvas-grid flex flex-wrap items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
            {study.architectureFlow.map((node, idx) => (
              <div key={node} className="flex items-center gap-2">
                <span className="rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]">
                  {node}
                </span>
                {idx < study.architectureFlow.length - 1 ? (
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" />
                ) : null}
              </div>
            ))}
          </div>
        </section>

        {/* API Design & Data Model */}
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            API design &amp; data model
          </h2>
          <div className="flex flex-col gap-1.5">
            {study.apiDesign.map((ep) => (
              <div key={`${ep.method}-${ep.path}`} className="flex flex-col sm:flex-row sm:items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                <span className="font-mono-tabular font-semibold text-[var(--accent-secondary)] w-20 shrink-0">{ep.method}</span>
                <code className="font-mono-tabular font-medium text-[var(--text-primary)] shrink-0 sm:min-w-[240px]">{ep.path}</code>
                <span className="text-[var(--text-secondary)]">{ep.purpose}</span>
              </div>
            ))}
          </div>
          <CodeBlock title="Core schema / storage design" language="sql" code={study.dataModel} />
        </section>

        {/* Read & Write Paths */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Read path</h2>
            <ol className="mt-2 list-decimal pl-5 text-xs leading-relaxed text-[var(--text-secondary)] flex flex-col gap-1.5">
              {study.readPath.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Write path</h2>
            <ol className="mt-2 list-decimal pl-5 text-xs leading-relaxed text-[var(--text-secondary)] flex flex-col gap-1.5">
              {study.writePath.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </div>
        </section>

        {/* Caching & Scaling */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Caching strategy</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{study.cachingStrategy}</p>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Replication &amp; sharding</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{study.replicationAndSharding}</p>
          </div>
        </section>

        {/* Failure Handling */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            Failure modes &amp; recovery
          </h2>
          <div className="flex flex-col gap-2">
            {study.failureRecovery.map((f, i) => (
              <div key={i} className="rounded-[var(--radius-md)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-xs">
                <div className="font-semibold text-[var(--text-primary)]">{f.failure}</div>
                <p className="mt-1 text-[var(--text-secondary)]">{f.mitigation}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Trade-offs */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            Key trade-offs &amp; ADRs
          </h2>
          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                  <th className="py-2 px-3 font-medium">Decision</th>
                  <th className="py-2 px-3 font-medium">Chosen</th>
                  <th className="py-2 px-3 font-medium">Rejected</th>
                  <th className="py-2 px-3 font-medium">Why</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {study.tradeoffs.map((t) => (
                  <tr key={t.decision}>
                    <td className="py-2 px-3 font-medium text-[var(--text-primary)]">{t.decision}</td>
                    <td className="py-2 px-3 text-[var(--status-ok)] font-medium">{t.chosen}</td>
                    <td className="py-2 px-3 text-[var(--text-muted)]">{t.rejected}</td>
                    <td className="py-2 px-3 text-[var(--text-secondary)]">{t.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Security & Observability */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Security &amp; abuse prevention</h2>
            <ul className="mt-2 list-disc pl-5 text-xs leading-relaxed text-[var(--text-secondary)] flex flex-col gap-1">
              {study.securityConsiderations.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Observability signals</h2>
            <ul className="mt-2 list-disc pl-5 text-xs leading-relaxed text-[var(--text-secondary)] flex flex-col gap-1">
              {study.observabilitySignals.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
        </section>

        {/* Interview follow-ups */}
        <section className="rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
          <h2 className="text-sm font-semibold text-[var(--accent)]">Interview follow-up questions</h2>
          <ul className="mt-2 list-disc pl-5 text-xs leading-relaxed text-[var(--text-primary)] flex flex-col gap-1">
            {study.followUpQuestions.map((q, i) => <li key={i}>{q}</li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
