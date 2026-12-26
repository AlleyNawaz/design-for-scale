import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EA_LAB_SPECS } from '@/data/enterprise-arch/labs';
import type { EaLabSpec } from '@/data/enterprise-arch/types';
import {
  checkFitnessRules,
  classifyContextMapRelation,
  computeInstabilityMetric,
  detectDistributedMonolithRisk,
  evaluateAtamPoint,
  evaluateMonolithVsMicroservices,
  evaluateMultiTenancy,
  generateAdrMarkdown,
  scoreTechDebtItem,
  simulateStranglerFig,
  validateQualityScenario,
} from '@/domain/enterprise-arch-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

function EaLabBody({ spec }: { spec: EaLabSpec }) {
  const [teamCount, setTeamCount] = useState(3);
  const [strongOps, setStrongOps] = useState(false);
  const [acid, setAcid] = useState(true);
  const [tenancy, setTenancy] = useState<'silo' | 'pool' | 'bridge'>('bridge');
  const [rel, setRel] = useState<'ACL' | 'OHS' | 'SharedKernel' | 'Conformist' | 'PublishedLanguage'>('ACL');
  const [sharedDb, setSharedDb] = useState(true);
  const [syncDeploys, setSyncDeploys] = useState(false);
  const [ca, setCa] = useState(8);
  const [ce, setCe] = useState(2);
  const [violateDomain, setViolateDomain] = useState(true);
  const [strangler, setStrangler] = useState({ catalog: true, search: true, billing: false, ledger: false });
  const [effort, setEffort] = useState(2);
  const [multiAttr, setMultiAttr] = useState(true);
  const [adrTitle, setAdrTitle] = useState('Adopt Modular Monolith First');

  const n = spec.number;
  if (n === 6) {
    const r = classifyContextMapRelation(rel);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">{(['ACL', 'OHS', 'PublishedLanguage', 'Conformist', 'SharedKernel'] as const).map((k) => <Button key={k} size="sm" variant={rel === k ? 'primary' : 'secondary'} onClick={() => setRel(k)}>{k}</Button>)}</div>
        <div role="status" aria-live="polite">Coupling: <strong>{r.coupling}</strong> | {r.note}</div>
      </div>
    );
  }
  if (n === 9 || n === 10) {
    const res = evaluateMonolithVsMicroservices({ teamCount, needsIndependentDeploy: teamCount >= 6, strongOpsMaturity: strongOps, tightAcidTransactions: acid });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[2, 4, 8].map((t) => <Button key={t} size="sm" variant={teamCount === t ? 'primary' : 'secondary'} onClick={() => setTeamCount(t)}>{t} teams</Button>)}
          <Button size="sm" variant={strongOps ? 'primary' : 'secondary'} onClick={() => setStrongOps((v) => !v)}>High ops maturity: {strongOps ? 'YES' : 'NO'}</Button>
          <Button size="sm" variant={acid ? 'primary' : 'secondary'} onClick={() => setAcid((v) => !v)}>Tight ACID: {acid ? 'YES' : 'NO'}</Button>
        </div>
        <div role="status" aria-live="polite"><strong>{res.recommendation}</strong> (score {res.score}) | {res.tradeoffs.join(' ')}</div>
      </div>
    );
  }
  if (n === 11 || n === 12) {
    const d = detectDistributedMonolithRisk({ sharedDatabase: sharedDb, synchronizedDeploys: syncDeploys, longSyncCallChains: false });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={sharedDb ? 'primary' : 'secondary'} onClick={() => setSharedDb((v) => !v)}>Shared DB: {sharedDb ? 'YES' : 'NO'}</Button>
          <Button size="sm" variant={syncDeploys ? 'primary' : 'secondary'} onClick={() => setSyncDeploys((v) => !v)}>Lockstep deploys: {syncDeploys ? 'YES' : 'NO'}</Button>
        </div>
        <div role="status" aria-live="polite">Distributed monolith risk: <strong>{d.riskLevel.toUpperCase()}</strong> | {d.signals.join('; ') || 'Clean independent boundaries'}</div>
      </div>
    );
  }
  if (n === 13) {
    const m = computeInstabilityMetric(ca, ce);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => { setCa(8); setCe(2); }}>Stable Core (Ca=8, Ce=2)</Button>
          <Button size="sm" variant="secondary" onClick={() => { setCa(1); setCe(9); }}>Edge Adapter (Ca=1, Ce=9)</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Instability I = {m.instability} ({m.classification})</div>
      </div>
    );
  }
  if (n === 18 || n === 19) {
    const t = evaluateMultiTenancy(tenancy);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{(['silo', 'pool', 'bridge'] as const).map((m) => <Button key={m} size="sm" variant={tenancy === m ? 'primary' : 'secondary'} onClick={() => setTenancy(m)}>{m.toUpperCase()}</Button>)}</div>
        <div role="status" aria-live="polite"><strong>Isolation:</strong> {t.isolation} | <strong>Cost:</strong> {t.costEfficiency} | <strong>Best for:</strong> {t.bestFor}</div>
      </div>
    );
  }
  if (n === 26) {
    const md = generateAdrMarkdown({
      id: 'ADR-NEW',
      title: adrTitle,
      status: 'Proposed',
      context: 'Scaling engineering squads with shared billing invariants.',
      decision: 'Keep modular core with explicit interfaces and extract only isolated hot paths.',
      options: ['Modular Monolith', 'Microservices'],
      consequences: 'Low ops burden now; clean extraction seam later.',
    });
    return (
      <div className="space-y-2">
        <input aria-label="ADR Title" value={adrTitle} onChange={(e) => setAdrTitle(e.target.value)} className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs" />
        <pre role="status" aria-live="polite" className="overflow-x-auto whitespace-pre-wrap rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 font-mono-tabular text-[11px]">{md}</pre>
      </div>
    );
  }
  if (n === 28) {
    const q = validateQualityScenario({ stimulus: 'AZ outage', environment: 'Peak load', response: 'Failover', measure: '<60s RTO' });
    return <div role="status" aria-live="polite" className="font-mono-tabular">Scenario valid: {String(q.valid)} | Missing: [{q.missing.join(', ') || 'none'}]</div>;
  }
  if (n === 29) {
    return (
      <div className="space-y-2">
        <Button size="sm" variant={multiAttr ? 'primary' : 'secondary'} onClick={() => setMultiAttr((v) => !v)}>Affects 2+ quality attributes: {multiAttr ? 'YES' : 'NO'}</Button>
        <div role="status" aria-live="polite">ATAM Classification: <strong>{evaluateAtamPoint(multiAttr, true)}</strong></div>
      </div>
    );
  }
  if (n === 30) {
    const v = checkFitnessRules(
      violateDomain ? [['domain', 'infrastructure'], ['app', 'domain']] : [['app', 'domain'], ['infrastructure', 'domain']],
      [{ from: 'domain', to: 'infrastructure', reason: 'Keep domain layer pure without DB imports' }],
    );
    return (
      <div className="space-y-2">
        <Button size="sm" variant={violateDomain ? 'primary' : 'secondary'} onClick={() => setViolateDomain((x) => !x)}>{violateDomain ? 'Inject forbidden domain->infra import' : 'Clean inward dependencies'}</Button>
        <div role="status" aria-live="polite">Fitness Violations: <strong>{v.length}</strong> {v[0] ? `(${v[0].from} -> ${v[0].to}: ${v[0].reason})` : '(CI Green)'}</div>
      </div>
    );
  }
  if (n === 32) {
    const s = scoreTechDebtItem(8, 6, effort);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[1, 2, 5, 10].map((w) => <Button key={w} size="sm" variant={effort === w ? 'primary' : 'secondary'} onClick={() => setEffort(w)}>effort={w}w</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">WSJF={s.wsjfScore} | Priority: <strong>{s.priority.toUpperCase()}</strong></div>
      </div>
    );
  }
  if (n === 34) {
    const sf = simulateStranglerFig([
      { name: 'catalog', migrated: strangler.catalog, trafficWeight: 30 },
      { name: 'search', migrated: strangler.search, trafficWeight: 20 },
      { name: 'billing', migrated: strangler.billing, trafficWeight: 30 },
      { name: 'ledger', migrated: strangler.ledger, trafficWeight: 20 },
    ]);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {(['catalog', 'search', 'billing', 'ledger'] as const).map((k) => (
            <Button key={k} size="sm" variant={strangler[k] ? 'primary' : 'secondary'} onClick={() => setStrangler((p) => ({ ...p, [k]: !p[k] }))}>
              {k}: {strangler[k] ? 'Modern' : 'Legacy'}
            </Button>
          ))}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Migrated: <strong>{sf.migratedPct}%</strong> | Legacy left: [{sf.legacyRemaining.join(', ') || 'none'}]</div>
      </div>
    );
  }
  return <div role="status" aria-live="polite">{spec.expectedOutcome}</div>;
}

export function EnterpriseArchLabsSuite({ onOpenLesson }: { onOpenLesson?: (lessonId: string) => void }) {
  const [groupFilter, setGroupFilter] = useState<'All' | EaLabSpec['group']>('All');
  const [selectedId, setSelectedId] = useState(EA_LAB_SPECS[0].id);
  const visible = groupFilter === 'All' ? EA_LAB_SPECS : EA_LAB_SPECS.filter((l) => l.group === groupFilter);
  const spec = visible.find((l) => l.id === selectedId) ?? visible[0];

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter enterprise architecture labs">
        {(['All', 'Foundations & DDD', 'Styles & Integration', 'Tenancy & Platforms', 'Governance & Modernization'] as const).map((g) => (
          <Button key={g} size="sm" variant={groupFilter === g ? 'primary' : 'secondary'} onClick={() => setGroupFilter(g)}>
            {g}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 max-h-[168px] overflow-y-auto pr-1" role="tablist" aria-label="Enterprise architecture interactive labs">
        {visible.map((lab) => (
          <button
            key={lab.id}
            type="button"
            role="tab"
            aria-selected={lab.id === spec.id}
            onClick={() => setSelectedId(lab.id)}
            className={`rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] font-medium cursor-pointer ${
              lab.id === spec.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {lab.number}. {lab.title.replace(' Simulator', '').replace(' Workbench', '').replace(' Explorer', '').replace(' Lab', '')}
          </button>
        ))}
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{spec.number}. {spec.title}</h3>
            <p className="mt-0.5 text-[var(--text-secondary)]">{spec.scenario}</p>
          </div>
          <div className="flex gap-1.5">
            <Badge tone="neutral">{spec.group}</Badge>
            <Badge tone="accent">{spec.courseId}</Badge>
          </div>
        </div>
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <EaLabBody spec={spec} />
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          <strong>Expected:</strong> {spec.expectedOutcome} | <strong>Common mistake:</strong> {spec.commonMistake}
        </p>
        {onOpenLesson ? (
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-131')}>LES-131 (Clean/Hex/DDD)</Button>
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-132')}>LES-132 (Strangler Fig)</Button>
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-158')}>LES-158 (RFCs &amp; ADRs)</Button>
          </div>
        ) : null}
      </div>

      <DsLabGuide
        objective={spec.objective}
        caveat={`Deterministic educational simulation on synthetic organizational scenarios (zero cloud spend). ${spec.explanation}`}
        experiments={spec.instructions}
        exercises={spec.exercises}
      />
    </div>
  );
}
