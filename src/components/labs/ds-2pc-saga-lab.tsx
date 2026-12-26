import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { runSaga, runTwoPc, type SagaStep } from '@/domain/ds-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function DsTwoPcSagaLab() {
  const [tab, setTab] = useState<'2pc' | 'saga'>('2pc');
  const [voteDb, setVoteDb] = useState<'YES' | 'NO'>('YES');
  const [voteLedger, setVoteLedger] = useState<'YES' | 'NO'>('YES');
  const [coordCrash, setCoordCrash] = useState(false);

  const [sagaMode, setSagaMode] = useState<'orchestration' | 'choreography'>('orchestration');
  const [failStep, setFailStep] = useState<SagaStep | 'none'>('payment');

  const twoPc = runTwoPc({ orders_db: voteDb, ledger_db: voteLedger }, coordCrash);
  const saga = runSaga(sagaMode, failStep === 'none' ? null : failStep);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="2PC and Saga modes">
        {([
          ['2pc', 'Two-Phase Commit (2PC)'],
          ['saga', 'Saga Workflow'],
        ] as const).map(([id, label]) => (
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
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === '2pc' ? (
        <div className="flex flex-col gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => setVoteDb((v) => (v === 'YES' ? 'NO' : 'YES'))}>
              orders_db vote: {voteDb}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setVoteLedger((v) => (v === 'YES' ? 'NO' : 'YES'))}>
              ledger_db vote: {voteLedger}
            </Button>
            <Button size="sm" variant={coordCrash ? 'primary' : 'secondary'} onClick={() => setCoordCrash((c) => !c)}>
              Coordinator crash after PREPARE: {coordCrash ? 'ON' : 'OFF'}
            </Button>
          </div>
          <div role="status" aria-live="polite" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-primary)]">Outcome</span>
              <Badge tone={twoPc.phase === 'committed' ? 'ok' : twoPc.phase === 'blocked_in_doubt' ? 'danger' : 'warn'}>
                {twoPc.phase}
              </Badge>
            </div>
            <p className="mt-1.5 text-[var(--text-secondary)]">{twoPc.note}</p>
            <div className="mt-2.5 flex flex-wrap gap-2 font-mono-tabular">
              {Object.entries(twoPc.participantStates).map(([k, v]) => (
                <span key={k} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1">
                  {k}: {v}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant={sagaMode === 'orchestration' ? 'primary' : 'secondary'} onClick={() => setSagaMode('orchestration')}>
              Orchestration
            </Button>
            <Button size="sm" variant={sagaMode === 'choreography' ? 'primary' : 'secondary'} onClick={() => setSagaMode('choreography')}>
              Choreography
            </Button>
            <span className="text-[var(--text-muted)] ml-1">Fail at:</span>
            {(['none', 'inventory', 'payment', 'shipping'] as const).map((s) => (
              <Button key={s} size="sm" variant={failStep === s ? 'primary' : 'ghost'} onClick={() => setFailStep(s)}>
                {s}
              </Button>
            ))}
          </div>
          <div role="status" aria-live="polite" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--text-primary)]">Saga ({saga.mode})</span>
              <Badge tone={saga.status === 'completed' ? 'ok' : 'warn'}>{saga.status}</Badge>
            </div>
            <div className="mt-2 font-mono-tabular text-[var(--text-secondary)]">
              Executed: {saga.executed.join(' -> ') || 'none'}
            </div>
            {saga.failedAt ? (
              <div className="mt-1 font-mono-tabular text-[var(--status-warn)]">
                Failed at: {saga.failedAt} | Compensated (reverse): {saga.compensated.join(' -> ') || 'none'}
              </div>
            ) : null}
          </div>
        </div>
      )}

      <DsLabGuide
        objective="Compare blocking Two-Phase Commit (2PC) locks against non-blocking Saga compensating transactions."
        caveat="Sagas provide eventual consistency via business compensations, NOT automatic ACID isolation across independent services (intermediate states remain visible)."
        experiments={[
          'Set both 2PC votes to YES, then enable Coordinator crash after PREPARE to observe IN_DOUBT lock blocking.',
          'Switch to Saga, fail at shipping, and trace the reverse compensation order: payment -> inventory -> order.',
        ]}
        exercises={[
          { q: 'Why do microservices usually avoid synchronous 2PC?', solution: 'A crashed coordinator leaves participant locks held indefinitely across network boundaries.' },
          { q: 'Why must Saga compensations be idempotent?', solution: 'Retries after ambiguous timeouts may execute the same refund or stock release twice.' },
          { q: 'Orchestration vs choreography trade-off?', solution: 'Orchestration centralizes workflow visibility/testing; choreography reduces central coupling but spreads state across listeners.' },
        ]}
      />
    </div>
  );
}
