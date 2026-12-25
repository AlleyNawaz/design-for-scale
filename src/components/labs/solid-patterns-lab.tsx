import clsx from 'clsx';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type LabTab = 'solid' | 'patterns' | 'deps';

const SOLID_CASES = [
  {
    id: 's1',
    title: 'OrderService handles tax, Stripe SDK, and SMTP email',
    snippet: `class OrderService {\n  place(order) {\n    const tax = order.total * 0.08;\n    new Stripe().charge(order.total + tax);\n    new Smtp().send(order.email, 'Receipt');\n  }\n}`,
    answer: 'SRP & DIP',
    options: ['SRP & DIP', 'LSP only', 'ISP only', 'None (ideal)'],
    explanation: 'Three unrelated reasons to change sit in one class (SRP violation), and concrete Stripe/Smtp clients are constructed inside business logic instead of injected (DIP violation).',
  },
  {
    id: 's2',
    title: 'ReadOnlyStore throws inside save()',
    snippet: `class ReadOnlyRepo implements UserRepo {\n  find(id) { return cache.get(id); }\n  save() { throw new Error('Not supported'); }\n}`,
    answer: 'LSP & ISP',
    options: ['OCP only', 'LSP & ISP', 'SRP only', 'None (ideal)'],
    explanation: 'Callers accepting UserRepo expect save() to succeed (LSP breach), and the interface forces read-only consumers to implement unused write methods (ISP breach).',
  },
  {
    id: 's3',
    title: 'Adding every new payment provider edits one switch',
    snippet: `function pay(type, cents) {\n  if (type === 'card') return card(cents);\n  if (type === 'bank') return bank(cents);\n  // edited for every new regional provider\n}`,
    answer: 'OCP',
    options: ['OCP', 'LSP', 'ISP', 'None (ideal)'],
    explanation: 'Replacing the growing conditional with a Strategy map lets new providers be added cleanly without editing core checkout logic.',
  },
];

const PATTERNS = [
  { name: 'Factory Method', group: 'Creational (GoF)', intent: 'Select concrete type without caller coupling.', avoidWhen: 'Only one implementation exists and will never vary.' },
  { name: 'Builder', group: 'Creational (GoF)', intent: 'Assemble validated multi-field immutable objects.', avoidWhen: 'A plain 2-field object literal is already clear.' },
  { name: 'Adapter', group: 'Structural (GoF)', intent: 'Translate incompatible vendor API to domain port.', avoidWhen: 'You own both sides and can simplify directly.' },
  { name: 'Decorator', group: 'Structural (GoF)', intent: 'Stack retry, timing, or auth wrappers dynamically.', avoidWhen: 'Deep 6-layer stacks obscure debugging.' },
  { name: 'Proxy', group: 'Structural (GoF)', intent: 'Control access, cache, or lazy-load behind same contract.', avoidWhen: 'Unbounded cache Map lacks TTL or LRU eviction.' },
  { name: 'Strategy', group: 'Behavioral (GoF)', intent: 'Swap interchangeable algorithms at runtime.', avoidWhen: 'A tiny 2-branch function suffices.' },
  { name: 'State (FSM)', group: 'Behavioral (GoF)', intent: 'Make illegal lifecycle transitions impossible.', avoidWhen: 'Object has no distinct lifecycle states.' },
  { name: 'Observer', group: 'Behavioral (GoF)', intent: 'Broadcast domain events to decoupled listeners.', avoidWhen: 'Hidden circular listener cascades obscure control flow.' },
  { name: 'Repository', group: 'Application (non-GoF)', intent: 'Hide SQL persistence behind collection-style interface.', avoidWhen: 'Simple reporting query needs direct optimized SQL.' },
  { name: 'CQRS', group: 'Application (non-GoF)', intent: 'Separate read and write models for asymmetric scale.', avoidWhen: 'Basic CRUD app with modest traffic.' },
];

const DEP_EDGES = [
  { id: 'd1', from: 'HttpController (Adapter)', to: 'CompleteTaskUseCase (Core)', allowed: true, reason: 'Outer primary adapters are allowed to import inward into application use cases.' },
  { id: 'd2', from: 'OrderEntity (Domain)', to: 'ExpressRequest (Framework)', allowed: false, reason: 'Violation: inner domain entities must NEVER depend on web frameworks or HTTP types.' },
  { id: 'd3', from: 'PostgresTaskRepo (Adapter)', to: 'TaskPort (Core Interface)', allowed: true, reason: 'Secondary adapters depend inward by implementing core interfaces (DIP).' },
  { id: 'd4', from: 'orders/service', to: 'billing/internal/ledger', allowed: false, reason: 'Violation: Modular Monolith modules may only import another module public facade, never internal files.' },
  { id: 'd5', from: 'CheckoutUseCase (Core)', to: 'PaymentGatewayPort (Core)', allowed: true, reason: 'Core logic depends strictly on its own narrow port interface, keeping tests fast and offline.' },
];

export function SolidPatternsLab() {
  const [tab, setTab] = useState<LabTab>('solid');
  const [solidChoice, setSolidChoice] = useState<Record<string, string>>({});
  const [patternFilter, setPatternFilter] = useState<string>('All');
  const [depChoice, setDepChoice] = useState<Record<string, boolean>>({});

  const filteredPatterns = patternFilter === 'All'
    ? PATTERNS
    : PATTERNS.filter((p) => p.group.startsWith(patternFilter));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Software engineering tool tabs">
        {([
          ['solid', 'SOLID Evaluator'],
          ['patterns', 'Design Pattern Explorer'],
          ['deps', 'Dependency Rule Checker'],
        ] as Array<[LabTab, string]>).map(([id, label]) => (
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

      {tab === 'solid' ? (
        <div className="flex flex-col gap-4">
          {SOLID_CASES.map((c) => {
            const picked = solidChoice[c.id];
            const isCorrect = picked === c.answer;
            return (
              <div key={c.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{c.title}</h3>
                <pre className="mt-2 overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-[12px] text-[var(--text-primary)]">
                  {c.snippet}
                </pre>
                <div className="mt-3 flex flex-wrap gap-2">
                  {c.options.map((opt) => (
                    <Button
                      key={opt}
                      variant={picked === opt ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => setSolidChoice((prev) => ({ ...prev, [c.id]: opt }))}
                    >
                      {opt}
                    </Button>
                  ))}
                </div>
                {picked ? (
                  <div className={clsx(
                    'mt-3 flex items-start gap-2 rounded-[var(--radius-sm)] border p-3 text-xs',
                    isCorrect
                      ? 'border-[var(--status-ok)]/40 bg-[var(--status-ok)]/10 text-[var(--text-primary)]'
                      : 'border-[var(--status-err)]/40 bg-[var(--status-err)]/10 text-[var(--text-primary)]',
                  )}>
                    {isCorrect
                      ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]" />
                      : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-err)]" />}
                    <span>
                      <strong>{isCorrect ? 'Correct.' : `Not quite (expected ${c.answer}).`}</strong> {c.explanation}
                    </span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {tab === 'patterns' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Creational', 'Structural', 'Behavioral', 'Application'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setPatternFilter(f)}
                className={clsx(
                  'pressable rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs cursor-pointer',
                  patternFilter === f
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                  <th className="px-4 py-2.5 font-medium">Pattern</th>
                  <th className="px-4 py-2.5 font-medium">Category</th>
                  <th className="px-4 py-2.5 font-medium">Intent</th>
                  <th className="px-4 py-2.5 font-medium">Avoid When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredPatterns.map((p) => (
                  <tr key={p.name}>
                    <td className="px-4 py-2.5 font-semibold text-[var(--text-primary)]">{p.name}</td>
                    <td className="px-4 py-2.5"><Badge tone="neutral">{p.group}</Badge></td>
                    <td className="px-4 py-2.5 text-[var(--text-secondary)]">{p.intent}</td>
                    <td className="px-4 py-2.5 text-[var(--text-muted)]">{p.avoidWhen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === 'deps' ? (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Judge whether each import obeys Clean / Hexagonal and Modular Monolith dependency rules.
          </p>
          {DEP_EDGES.map((edge) => {
            const picked = depChoice[edge.id];
            const answered = typeof picked === 'boolean';
            const correct = picked === edge.allowed;
            return (
              <div key={edge.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="font-mono text-xs text-[var(--text-primary)]">
                    <span>{edge.from}</span>
                    <span className="mx-2 text-[var(--text-muted)]">imports -&gt;</span>
                    <span>{edge.to}</span>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" variant={picked === true ? 'primary' : 'secondary'} onClick={() => setDepChoice((p) => ({ ...p, [edge.id]: true }))}>Allow</Button>
                    <Button size="sm" variant={picked === false ? 'primary' : 'secondary'} onClick={() => setDepChoice((p) => ({ ...p, [edge.id]: false }))}>Block</Button>
                  </div>
                </div>
                {answered ? (
                  <p className={clsx('mt-2 text-xs', correct ? 'text-[var(--status-ok)]' : 'text-[var(--status-err)]')}>
                    <strong>{correct ? 'Correct.' : `Wrong (${edge.allowed ? 'should allow' : 'should block'}).`}</strong>{' '}
                    <span className="text-[var(--text-secondary)]">{edge.reason}</span>
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
