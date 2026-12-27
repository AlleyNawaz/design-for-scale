import clsx from 'clsx';
import {
  CheckCircle2,
  Plus,
  Scale,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { formatShortDate } from '@/domain/format';
import type { DecisionStatus, TradeoffDecision } from '@/domain/schema';
import { computeDecisionWinner } from '@/domain/spec-export';
import { useWorkbench } from '@/state/workbench-store';

const STATUS_TONE: Record<DecisionStatus, BadgeTone> = {
  accepted: 'ok',
  proposed: 'accent',
  superseded: 'neutral',
};

const STATUS_LABEL: Record<DecisionStatus, string> = {
  accepted: 'Accepted',
  proposed: 'Proposed',
  superseded: 'Superseded',
};

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
}

function createStarterDecision(template?: 'db' | 'blank'): TradeoffDecision {
  if (template === 'db') {
    return {
      id: makeId('adr'),
      title: 'Primary database scaling strategy',
      status: 'proposed',
      context:
        'Write throughput and storage volume are approaching the headroom of a single vertical primary instance.',
      decision: '',
      consequences: '',
      updatedAt: new Date().toISOString(),
      criteria: [
        { id: makeId('c'), label: 'Strong consistency', weight: 5 },
        { id: makeId('c'), label: 'Horizontal write scale', weight: 4 },
        { id: makeId('c'), label: 'Operational simplicity', weight: 3 },
      ],
      options: [],
    };
  }
  const c1 = makeId('c');
  const c2 = makeId('c');
  return {
    id: makeId('adr'),
    title: 'Untitled decision',
    status: 'proposed',
    context: '',
    decision: '',
    consequences: '',
    updatedAt: new Date().toISOString(),
    criteria: [
      { id: c1, label: 'Performance', weight: 4 },
      { id: c2, label: 'Simplicity', weight: 4 },
    ],
    options: [
      {
        id: makeId('o'),
        label: 'Option A',
        summary: 'Primary candidate approach.',
        scores: { [c1]: 4, [c2]: 3 },
      },
      {
        id: makeId('o'),
        label: 'Option B',
        summary: 'Alternative trade-off.',
        scores: { [c1]: 3, [c2]: 5 },
      },
    ],
  };
}

export function TradeoffsView() {
  const { activeBlueprint, addDecision, updateDecision, deleteDecision } = useWorkbench();
  const [selectedId, setSelectedId] = useState<string | null>(
    activeBlueprint.decisions[0]?.id ?? null,
  );
  const [newCriterion, setNewCriterion] = useState('');
  const [newOption, setNewOption] = useState('');

  const decisions = activeBlueprint.decisions;
  const activeDecision =
    decisions.find((d) => d.id === selectedId) ?? decisions[0] ?? null;

  const handleCreate = (kind: 'blank' | 'db') => {
    const decision = createStarterDecision(kind);
    if (kind === 'db') {
      const [c1, c2, c3] = decision.criteria;
      decision.options = [
        {
          id: makeId('o'),
          label: 'Read replicas + vertical scale',
          summary: 'Lowest complexity while writes stay below ~15k RPS.',
          scores: { [c1.id]: 5, [c2.id]: 2, [c3.id]: 5 },
        },
        {
          id: makeId('o'),
          label: 'Application-sharded Postgres',
          summary: 'Linear write scaling with cross-shard query trade-offs.',
          scores: { [c1.id]: 4, [c2.id]: 5, [c3.id]: 2 },
        },
      ];
    }
    addDecision(decision);
    setSelectedId(decision.id);
  };

  const handleAddCriterion = () => {
    if (!activeDecision || !newCriterion.trim()) return;
    const id = makeId('c');
    updateDecision(activeDecision.id, {
      criteria: [...activeDecision.criteria, { id, label: newCriterion.trim(), weight: 3 }],
      options: activeDecision.options.map((opt) => ({
        ...opt,
        scores: { ...opt.scores, [id]: 3 },
      })),
    });
    setNewCriterion('');
  };

  const handleRemoveCriterion = (criterionId: string) => {
    if (!activeDecision || activeDecision.criteria.length <= 1) return;
    updateDecision(activeDecision.id, {
      criteria: activeDecision.criteria.filter((c) => c.id !== criterionId),
    });
  };

  const handleAddOption = () => {
    if (!activeDecision || !newOption.trim()) return;
    const scores: Record<string, number> = {};
    for (const c of activeDecision.criteria) scores[c.id] = 3;
    updateDecision(activeDecision.id, {
      options: [
        ...activeDecision.options,
        { id: makeId('o'), label: newOption.trim(), summary: '', scores },
      ],
    });
    setNewOption('');
  };

  const handleRemoveOption = (optionId: string) => {
    if (!activeDecision) return;
    updateDecision(activeDecision.id, {
      options: activeDecision.options.filter((o) => o.id !== optionId),
    });
  };

  const handleScoreChange = (optionId: string, criterionId: string, value: number) => {
    if (!activeDecision) return;
    updateDecision(activeDecision.id, {
      options: activeDecision.options.map((opt) =>
        opt.id === optionId
          ? { ...opt, scores: { ...opt.scores, [criterionId]: value } }
          : opt,
      ),
    });
  };

  const ranked = activeDecision ? computeDecisionWinner(activeDecision) : [];
  const topOptionId = ranked[0]?.option.id;

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-subtle)] pb-4">
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-tight">
              Trade-offs & ADRs
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[68ch]">
              Capture Architecture Decision Records with weighted criteria so trade-offs stay explicit and export directly into the engineering spec.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => handleCreate('blank')}>
            <Plus className="h-3.5 w-3.5" />
            <span>New ADR</span>
          </Button>
        </header>

        {decisions.length === 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]">
              <Scale className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              No decision records yet
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
              Document key architectural choices — consistency vs latency, build vs buy, sharding strategy — and score options transparently.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button variant="primary" size="sm" onClick={() => handleCreate('db')}>
                Start with DB scaling matrix
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleCreate('blank')}>
                Blank ADR
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-6 items-start">
            {/* ADR list */}
            <aside
              aria-label="Architecture decision records"
              className="flex flex-col gap-1.5"
            >
              {decisions.map((decision) => {
                const isSelected = activeDecision?.id === decision.id;
                const leader = computeDecisionWinner(decision)[0];
                return (
                  <button
                    key={decision.id}
                    type="button"
                    onClick={() => setSelectedId(decision.id)}
                    className={clsx(
                      'pressable flex w-full flex-col gap-1.5 rounded-[var(--radius-md)] border p-3 text-left cursor-pointer',
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover-border',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[13px] font-medium leading-snug text-[var(--text-primary)] line-clamp-2">
                        {decision.title}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={STATUS_TONE[decision.status]}>
                        {STATUS_LABEL[decision.status]}
                      </Badge>
                      {leader ? (
                        <span className="truncate font-mono-tabular text-[11px] text-[var(--text-muted)]">
                          {leader.score}/{leader.maxScore}
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Active ADR detail & matrix */}
            {activeDecision ? (
              <div className="flex flex-col gap-5 min-w-0">
                <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 md:p-5 flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <label htmlFor="adr-title" className="sr-only">
                        Decision title
                      </label>
                      <Input
                        id="adr-title"
                        value={activeDecision.title}
                        maxLength={120}
                        onChange={(e) =>
                          updateDecision(activeDecision.id, { title: e.target.value })
                        }
                        className="h-10 text-base font-semibold tracking-[-0.015em]"
                      />
                      <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                        Updated {formatShortDate(activeDecision.updatedAt)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <label htmlFor="adr-status" className="sr-only">
                        Decision status
                      </label>
                      <select
                        id="adr-status"
                        value={activeDecision.status}
                        onChange={(e) =>
                          updateDecision(activeDecision.id, {
                            status: e.target.value as DecisionStatus,
                          })
                        }
                        className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)] hover-border focus:border-[var(--accent)] focus:outline-none"
                      >
                        <option value="proposed">Proposed</option>
                        <option value="accepted">Accepted</option>
                        <option value="superseded">Superseded</option>
                      </select>

                      <Button
                        variant="danger"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => deleteDecision(activeDecision.id)}
                        aria-label="Delete ADR"
                        title="Delete ADR"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Written ADR sections */}
                  <div className="grid grid-cols-1 gap-3.5">
                    <Field label="Context" htmlFor="adr-context">
                      <Textarea
                        id="adr-context"
                        rows={2}
                        maxLength={1200}
                        placeholder="What problem or constraint forces this decision?"
                        value={activeDecision.context}
                        onChange={(e) =>
                          updateDecision(activeDecision.id, { context: e.target.value })
                        }
                      />
                    </Field>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <Field label="Decision" htmlFor="adr-decision">
                        <Textarea
                          id="adr-decision"
                          rows={2}
                          maxLength={1200}
                          placeholder="Which approach are we committing to?"
                          value={activeDecision.decision}
                          onChange={(e) =>
                            updateDecision(activeDecision.id, { decision: e.target.value })
                          }
                        />
                      </Field>
                      <Field label="Consequences" htmlFor="adr-consequences">
                        <Textarea
                          id="adr-consequences"
                          rows={2}
                          maxLength={1200}
                          placeholder="What becomes easier, harder, or more expensive?"
                          value={activeDecision.consequences}
                          onChange={(e) =>
                            updateDecision(activeDecision.id, { consequences: e.target.value })
                          }
                        />
                      </Field>
                    </div>
                    <Field label="Problem" htmlFor="adr-problem">
                      <Textarea
                        id="adr-problem"
                        rows={2}
                        maxLength={1200}
                        value={activeDecision.problem ?? ''}
                        onChange={(e) => updateDecision(activeDecision.id, { problem: e.target.value })}
                      />
                    </Field>
                    <Field label="Requirements" htmlFor="adr-requirements">
                      <Textarea
                        id="adr-requirements"
                        rows={2}
                        maxLength={1200}
                        value={activeDecision.requirements ?? ''}
                        onChange={(e) => updateDecision(activeDecision.id, { requirements: e.target.value })}
                      />
                    </Field>
                    <Field label="Constraints" htmlFor="adr-constraints">
                      <Textarea
                        id="adr-constraints"
                        rows={2}
                        maxLength={1200}
                        value={activeDecision.constraints ?? ''}
                        onChange={(e) => updateDecision(activeDecision.id, { constraints: e.target.value })}
                      />
                    </Field>
                    <Field label="Considered options" htmlFor="adr-options">
                      <Textarea
                        id="adr-options"
                        rows={2}
                        maxLength={1200}
                        value={activeDecision.consideredOptions ?? ''}
                        onChange={(e) => updateDecision(activeDecision.id, { consideredOptions: e.target.value })}
                      />
                    </Field>
                    <Field label="Risks" htmlFor="adr-risks">
                      <Textarea
                        id="adr-risks"
                        rows={2}
                        maxLength={1200}
                        value={activeDecision.risks ?? ''}
                        onChange={(e) => updateDecision(activeDecision.id, { risks: e.target.value })}
                      />
                    </Field>
                    <Field label="Reversal conditions" htmlFor="adr-reversal">
                      <Textarea
                        id="adr-reversal"
                        rows={2}
                        maxLength={1200}
                        value={activeDecision.reversalConditions ?? ''}
                        onChange={(e) => updateDecision(activeDecision.id, { reversalConditions: e.target.value })}
                      />
                    </Field>
                  </div>
                </section>

                {/* Weighted scoring matrix */}
                <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                  <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
                        Weighted decision matrix
                      </h2>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Criteria weights (1–5) multiply each option score (1–5) to compute the recommended option.
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] text-[var(--text-muted)]">
                          <th className="py-2.5 px-4 font-medium min-w-[200px]">Option</th>
                          {activeDecision.criteria.map((criterion) => (
                            <th key={criterion.id} className="py-2.5 px-3 font-medium min-w-[126px]">
                              <div className="flex items-center justify-between gap-1">
                                <span className="truncate text-[var(--text-secondary)]" title={criterion.label}>
                                  {criterion.label}
                                </span>
                                {activeDecision.criteria.length > 1 ? (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveCriterion(criterion.id)}
                                    className="text-[var(--text-muted)] hover-text cursor-pointer"
                                    aria-label={`Remove ${criterion.label}`}
                                  >
                                    ×
                                  </button>
                                ) : null}
                              </div>
                              <div className="mt-1 flex items-center gap-1.5 font-mono-tabular">
                                <span>w:</span>
                                <input
                                  type="number"
                                  min={1}
                                  max={5}
                                  aria-label={`Weight for ${criterion.label}`}
                                  value={criterion.weight}
                                  onChange={(e) => {
                                    const w = Math.max(1, Math.min(5, Number(e.target.value) || 1));
                                    updateDecision(activeDecision.id, {
                                      criteria: activeDecision.criteria.map((c) =>
                                        c.id === criterion.id ? { ...c, weight: w } : c,
                                      ),
                                    });
                                  }}
                                  className="h-6 w-11 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 text-[11px] text-[var(--text-primary)]"
                                />
                              </div>
                            </th>
                          ))}
                          <th className="py-2.5 px-4 font-medium text-right min-w-[116px]">Score</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {activeDecision.options.map((option) => {
                          const entry = ranked.find((r) => r.option.id === option.id);
                          const isWinner = option.id === topOptionId && ranked.length > 1;
                          return (
                            <tr
                              key={option.id}
                              className={clsx(isWinner && 'bg-[var(--accent-soft)]/50')}
                            >
                              <td className="py-3 px-4 align-top">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                                        {option.label}
                                      </span>
                                      {isWinner ? (
                                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-label="Leading option" />
                                      ) : null}
                                    </div>
                                    {option.summary ? (
                                      <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-muted)] line-clamp-2">
                                        {option.summary}
                                      </p>
                                    ) : null}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveOption(option.id)}
                                    className="text-xs text-[var(--text-muted)] hover-text cursor-pointer shrink-0"
                                    aria-label={`Remove ${option.label}`}
                                  >
                                    ×
                                  </button>
                                </div>
                              </td>

                              {activeDecision.criteria.map((criterion) => {
                                const score = option.scores[criterion.id] ?? 3;
                                return (
                                  <td key={criterion.id} className="py-3 px-3 align-top">
                                    <div className="flex items-center gap-1" role="group" aria-label={`${option.label} ${criterion.label} score`}>
                                      {[1, 2, 3, 4, 5].map((n) => (
                                        <button
                                          key={n}
                                          type="button"
                                          onClick={() => handleScoreChange(option.id, criterion.id, n)}
                                          className={clsx(
                                            'pressable h-6 w-6 rounded-[4px] border text-[11px] font-mono-tabular cursor-pointer',
                                            n === score
                                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] font-medium'
                                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
                                          )}
                                        >
                                          {n}
                                        </button>
                                      ))}
                                    </div>
                                  </td>
                                );
                              })}

                              <td className="py-3 px-4 align-top text-right">
                                <div className="font-mono-tabular text-[13px] font-semibold text-[var(--text-primary)]">
                                  {entry?.score ?? 0}/{entry?.maxScore ?? 0}
                                </div>
                                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                                  <div
                                    className={clsx(
                                      'h-full rounded-full transition-[width] duration-150',
                                      isWinner ? 'bg-[var(--accent)]' : 'bg-[var(--text-muted)]',
                                    )}
                                    style={{ width: `${Math.round(entry?.pct ?? 0)}%` }}
                                  />
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Inline add criterion / option controls */}
                  <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 flex flex-col sm:flex-row gap-2.5">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAddOption();
                      }}
                      className="flex flex-1 gap-1.5"
                    >
                      <Input
                        placeholder="Add option (e.g. Managed DynamoDB)"
                        value={newOption}
                        maxLength={80}
                        className="h-8 text-xs"
                        onChange={(e) => setNewOption(e.target.value)}
                      />
                      <Button type="submit" variant="secondary" size="sm" disabled={!newOption.trim()}>
                        Add option
                      </Button>
                    </form>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAddCriterion();
                      }}
                      className="flex flex-1 gap-1.5"
                    >
                      <Input
                        placeholder="Add criterion (e.g. Cold start)"
                        value={newCriterion}
                        maxLength={60}
                        className="h-8 text-xs"
                        onChange={(e) => setNewCriterion(e.target.value)}
                      />
                      <Button type="submit" variant="secondary" size="sm" disabled={!newCriterion.trim()}>
                        Add criterion
                      </Button>
                    </form>
                  </div>
                </section>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
