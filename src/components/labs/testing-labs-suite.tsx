import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TESTING_LAB_SPECS } from '@/data/testing/labs';
import type { TestingLabSpec } from '@/data/testing/types';
import {
  boundaryValues,
  checkContractCompatibility,
  checkHttpStatusExpectation,
  computeFlakyRate,
  computeMutationScore,
  defectEscapeRate,
  equivalencePartitionAge,
  evaluateDecisionTable,
  evaluateQualityGate,
  latencyPercentiles,
  modelLoadRps,
  recommendTestStrategy,
  riskPriorityScore,
  testPyramidMix,
  transitionOrderState,
  wcagContrastRatio,
} from '@/domain/testing-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

function TestingLabBody({ spec }: { spec: TestingLabSpec }) {
  const [unitPct, setUnitPct] = useState(70);
  const [age, setAge] = useState(18);
  const [isMember, setIsMember] = useState(true);
  const [cartTotal, setCartTotal] = useState(120);
  const [orderState, setOrderState] = useState<'draft' | 'paid' | 'shipped' | 'cancelled'>('draft');
  const [orderEvent, setOrderEvent] = useState<'pay' | 'ship' | 'cancel'>('pay');
  const [survived, setSurvived] = useState(2);
  const [hasPrice, setHasPrice] = useState(true);
  const [users, setUsers] = useState(100);
  const [flakyRuns, setFlakyRuns] = useState(1);
  const [riskImp, setRiskImp] = useState(4);
  const [contrastLight, setContrastLight] = useState(false);
  const [statusActual, setStatusActual] = useState(201);
  const [critVuln, setCritVuln] = useState(0);
  const [regulated, setRegulated] = useState(false);
  const [aiMode, setAiMode] = useState(true);

  const n = spec.number;
  if (n === 3) {
    const p = testPyramidMix(unitPct, 20, Math.max(0, 80 - unitPct));
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[70, 40, 15].map((v) => <Button key={v} size="sm" variant={unitPct === v ? 'primary' : 'secondary'} onClick={() => setUnitPct(v)}>Unit {v}% / E2E {Math.max(0, 80 - v)}%</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Shape: <strong>{p.shape}</strong> | {p.feedbackSpeed}</div>
      </div>
    );
  }
  if (n === 4 || n === 55) {
    const s = recommendTestStrategy({ regulated, distributedEvents: true, aiProbabilistic: aiMode });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={regulated ? 'primary' : 'secondary'} onClick={() => setRegulated((v) => !v)}>Regulated: {regulated ? 'YES' : 'NO'}</Button>
          <Button size="sm" variant={aiMode ? 'primary' : 'secondary'} onClick={() => setAiMode((v) => !v)}>AI features: {aiMode ? 'YES' : 'NO'}</Button>
        </div>
        <div role="status" aria-live="polite">{s.layers.join(' + ')}</div>
      </div>
    );
  }
  if (n === 6) {
    const r = riskPriorityScore(4, riskImp);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[2, 3, 4, 5].map((i) => <Button key={i} size="sm" variant={riskImp === i ? 'primary' : 'secondary'} onClick={() => setRiskImp(i)}>Impact={i}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Likelihood 4 x Impact {riskImp} = {r.score} ({r.tier.toUpperCase()})</div>
      </div>
    );
  }
  if (n === 8 || n === 9) {
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">{[-1, 17, 18, 35, 65, 130].map((v) => <Button key={v} size="sm" variant={age === v ? 'primary' : 'secondary'} onClick={() => setAge(v)}>age={v}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Partition: {equivalencePartitionAge(age)} | Boundaries(18,65): [{boundaryValues(18, 65).join(', ')}]</div>
      </div>
    );
  }
  if (n === 10) {
    const d = evaluateDecisionTable(isMember, cartTotal);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={isMember ? 'primary' : 'secondary'} onClick={() => setIsMember((v) => !v)}>Member: {isMember ? 'YES' : 'NO'}</Button>
          {[40, 120].map((t) => <Button key={t} size="sm" variant={cartTotal === t ? 'primary' : 'secondary'} onClick={() => setCartTotal(t)}>Cart=${t}</Button>)}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Discount={d.discountPct}% | Free shipping={String(d.freeShipping)}</div>
      </div>
    );
  }
  if (n === 11) {
    const res = transitionOrderState(orderState, orderEvent);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {(['draft', 'paid', 'shipped'] as const).map((s) => <Button key={s} size="sm" variant={orderState === s ? 'primary' : 'secondary'} onClick={() => setOrderState(s)}>{s}</Button>)}
          {(['pay', 'ship', 'cancel'] as const).map((e) => <Button key={e} size="sm" variant={orderEvent === e ? 'primary' : 'secondary'} onClick={() => setOrderEvent(e)}>event:{e}</Button>)}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">{orderState} + {orderEvent} -&gt; {res.next} (valid: {String(res.valid)})</div>
      </div>
    );
  }
  if (n === 19 || n === 20) {
    const h = checkHttpStatusExpectation(statusActual, 201);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[201, 400, 403, 500].map((c) => <Button key={c} size="sm" variant={statusActual === c ? 'primary' : 'secondary'} onClick={() => setStatusActual(c)}>{c}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Actual={statusActual} ({h.category}) | Matches expected 201: {String(h.ok)}</div>
      </div>
    );
  }
  if (n === 25) {
    const c = checkContractCompatibility(hasPrice ? ['id', 'title', 'price'] : ['id', 'title'], ['id', 'price']);
    return (
      <div className="space-y-2">
        <Button size="sm" variant={hasPrice ? 'primary' : 'secondary'} onClick={() => setHasPrice((v) => !v)}>Provider sends `price`: {hasPrice ? 'YES' : 'NO'}</Button>
        <div role="status" aria-live="polite" className="font-mono-tabular">Compatible: {String(c.compatible)} | Missing: [{c.missingFields.join(', ')}]</div>
      </div>
    );
  }
  if (n === 27 || n === 28) {
    const m = computeMutationScore(20 - survived, survived);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[1, 2, 8].map((s) => <Button key={s} size="sm" variant={survived === s ? 'primary' : 'secondary'} onClick={() => setSurvived(s)}>Survived={s}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Mutation Score={m.mutationScorePct}% ({20 - survived} killed, {survived} survived)</div>
      </div>
    );
  }
  if (n === 33 || n === 34) {
    const w = modelLoadRps(users, 200, 1.8);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[50, 100, 500].map((u) => <Button key={u} size="sm" variant={users === u ? 'primary' : 'secondary'} onClick={() => setUsers(u)}>{u} VUs</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Cycle={w.cycleSec}s | Estimated Throughput={w.rps} RPS</div>
      </div>
    );
  }
  if (n === 35) {
    return <div role="status" aria-live="polite" className="font-mono-tabular">{JSON.stringify(latencyPercentiles([12, 18, 22, 30, 45, 50, 62, 88, 190, 420]))} ms</div>;
  }
  if (n === 40) {
    const f = computeFlakyRate(flakyRuns, 100);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[0, 1, 4].map((v) => <Button key={v} size="sm" variant={flakyRuns === v ? 'primary' : 'secondary'} onClick={() => setFlakyRuns(v)}>flaky={v}/100</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Flaky Rate={f.flakyPct}% | Action: {f.action} | Sample escape rate: {defectEscapeRate(3, 40)}%</div>
      </div>
    );
  }
  if (n === 46) {
    const c = wcagContrastRatio(contrastLight ? [175, 175, 175] : [18, 24, 38], [255, 255, 255]);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={!contrastLight ? 'primary' : 'secondary'} onClick={() => setContrastLight(false)}>Dark Ink (#121826)</Button>
          <Button size="sm" variant={contrastLight ? 'primary' : 'secondary'} onClick={() => setContrastLight(true)}>Low Contrast (#afafaf)</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Ratio={c.ratio}:1 | AA(4.5): {String(c.passesAA)} | AAA(7.0): {String(c.passesAAA)}</div>
      </div>
    );
  }
  if (n === 53) {
    const g = evaluateQualityGate({ unitPassPct: 100, branchCoveragePct: 82, mutationScorePct: 72, criticalVulns: critVuln, p95Ms: 185 });
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[0, 1].map((v) => <Button key={v} size="sm" variant={critVuln === v ? 'primary' : 'secondary'} onClick={() => setCritVuln(v)}>Critical vulns={v}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Gate passed: {String(g.passed)} | Blockers: [{g.blockers.join(', ') || 'none'}]</div>
      </div>
    );
  }
  return <div role="status" aria-live="polite" className="font-mono-tabular">{spec.expectedOutcome}</div>;
}

export function TestingLabsSuite({ onOpenLesson }: { onOpenLesson?: (lessonId: string) => void }) {
  const [groupFilter, setGroupFilter] = useState<'All' | TestingLabSpec['group']>('All');
  const [selectedId, setSelectedId] = useState(TESTING_LAB_SPECS[0].id);
  const visible = groupFilter === 'All' ? TESTING_LAB_SPECS : TESTING_LAB_SPECS.filter((l) => l.group === groupFilter);
  const spec = visible.find((l) => l.id === selectedId) ?? visible[0];

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter testing labs by group">
        {(['All', 'Foundations', 'Automation', 'Advanced', 'Performance', 'Specialized'] as const).map((g) => (
          <Button key={g} size="sm" variant={groupFilter === g ? 'primary' : 'secondary'} onClick={() => setGroupFilter(g)}>
            {g}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 max-h-[168px] overflow-y-auto pr-1" role="tablist" aria-label="Software testing interactive labs">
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
            {lab.number}. {lab.title.replace(' Simulator', '').replace(' Calculator', '').replace(' Explorer', '').replace(' Lab', '')}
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
          <TestingLabBody spec={spec} />
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          <strong>Expected:</strong> {spec.expectedOutcome} | <strong>Common mistake:</strong> {spec.commonMistake}
        </p>
        {onOpenLesson ? (
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-053')}>LES-053 (Testing Pyramid &amp; CI)</Button>
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-116')}>LES-116 (OWASP Security)</Button>
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-126')}>LES-126 (ML Eval)</Button>
          </div>
        ) : null}
      </div>

      <DsLabGuide
        objective={spec.objective}
        caveat={`Safe authorized local simulation on synthetic data (zero external load or live targets). ${spec.explanation}`}
        experiments={spec.instructions}
        exercises={spec.exercises}
      />
    </div>
  );
}
