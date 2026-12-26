import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SRE_LAB_SPECS, type SreLabSpec } from '@/data/sre/labs';
import {
  backoffRangeMs,
  calculateAvailabilityBudget,
  classifyIncidentSeverity,
  combineParallelAvailability,
  combineSerialAvailability,
  computeRequestSli,
  estimateSeriesCardinality,
  evaluateBurnRateAlerts,
  evaluateCapacityHeadroom,
  evaluateDrPlan,
  evaluateErrorBudget,
  evaluateMultiRegionFailover,
  evaluateSloVsSla,
  evaluateToilAndRotation,
  fanOutSlowProbabilityPct,
  retryAmplificationFactor,
  scoreAlertHealth,
  scorePrrReadiness,
  stepCircuitBreaker,
  traceHasBrokenContext,
  validateChaosExperiment,
  validatePostmortem,
  type BreakerState,
} from '@/domain/sre-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

function SreLabBody({ spec }: { spec: SreLabSpec }) {
  const [sloPct, setSloPct] = useState(99.9);
  const [goodEvents, setGoodEvents] = useState(9990);
  const [depA, setDepA] = useState(99.9);
  const [obsPct, setObsPct] = useState(99.85);
  const [badEvents, setBadEvents] = useState(6);
  const [burnMode, setBurnMode] = useState<'fast' | 'blip' | 'slow'>('fast');
  const [obsView, setObsView] = useState<'RED' | 'USE'>('RED');
  const [dropCtx, setDropCtx] = useState(false);
  const [highCard, setHighCard] = useState(false);
  const [wakeups, setWakeups] = useState(4);
  const [impactPct, setImpactPct] = useState(30);
  const [dataLoss, setDataLoss] = useState(false);
  const [icStep, setIcStep] = useState(0);
  const [pm, setPm] = useState({ hasUtcTimeline: true, hasImpactSummary: true, hasContributingFactors: true, blamesIndividual: true, hasOwnedActionItems: true });
  const [cb, setCb] = useState<{ state: BreakerState; failures: number }>({ state: 'CLOSED', failures: 0 });
  const [attempt, setAttempt] = useState(2);
  const [hops, setHops] = useState(3);
  const [chaos, setChaos] = useState({ hasHypothesis: true, steadyStateMetricDefined: true, blastRadiusBounded: true, hasRollbackAbortCondition: false });
  const [load, setLoad] = useState(78);
  const [fanOut, setFanOut] = useState(50);
  const [dr, setDr] = useState({ backupIntervalMin: 30, rpoTargetMin: 60, testedRestoreMin: 45, rtoTargetMin: 60, restoreEverTested: false });
  const [drStep, setDrStep] = useState(0);
  const [engineers, setEngineers] = useState(4);
  const [toilHrs, setToilHrs] = useState(24);
  const [prr, setPrr] = useState({ slos: true, alerts: true, runbook: false, backupsTested: false, rollbackTested: true });
  const [healthyRegions, setHealthyRegions] = useState(2);
  const [activeActive, setActiveActive] = useState(true);

  if (spec.id === 'sre-lab-01') {
    const res = calculateAvailabilityBudget(sloPct, 30);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[99.0, 99.5, 99.9, 99.95, 99.99].map((v) => <Button key={v} size="sm" variant={sloPct === v ? 'primary' : 'secondary'} onClick={() => setSloPct(v)}>{v}%</Button>)}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">30-day allowed downtime: <strong>{res.allowedMinutes} min</strong> ({res.allowedSeconds} s)</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-02') {
    const sli = computeRequestSli(goodEvents, 10000);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[9950, 9990, 9999].map((g) => <Button key={g} size="sm" variant={goodEvents === g ? 'primary' : 'secondary'} onClick={() => setGoodEvents(g)}>{g}/10,000 good</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">SLI: {sli.sliPct}% | Bad events: {sli.badEvents}</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-03' || spec.id === 'sre-lab-23') {
    const serial = combineSerialAvailability([depA, 99.9]);
    const parallel = combineParallelAvailability([depA, 99.0]);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[99.0, 99.5, 99.9].map((d) => <Button key={d} size="sm" variant={depA === d ? 'primary' : 'secondary'} onClick={() => setDepA(d)}>Dep A: {d}%</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Serial (A &amp; 99.9%): {serial}% | Parallel (A || 99.0%): {parallel}%</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-04') {
    const res = evaluateSloVsSla(obsPct, 99.9, 99.5);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[99.95, 99.85, 99.4].map((o) => <Button key={o} size="sm" variant={obsPct === o ? 'primary' : 'secondary'} onClick={() => setObsPct(o)}>Observed: {o}%</Button>)}</div>
        <div role="status" aria-live="polite"><Badge tone={res.slaMet ? (res.sloMet ? 'ok' : 'warn') : 'danger'}>{res.action}</Badge></div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-05' || spec.id === 'sre-lab-06') {
    const eb = evaluateErrorBudget(99.9, 10000, badEvents);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setBadEvents((b) => Math.min(20, b + 3))}>Inject +3 bad events</Button>
          <Button size="sm" variant="secondary" onClick={() => setBadEvents(0)}>Reset window</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Allowed: {eb.allowedBadEvents} | Bad: {badEvents} | Consumed: {eb.consumedPct}% | Remaining: {eb.remainingPct}% {eb.exhausted ? '(EXHAUSTED)' : ''}</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-07') {
    const input = burnMode === 'fast'
      ? { sloPct: 99.9, errRate1h: 0.015, errRate5m: 0.015, errRate6h: 0.002, errRate30m: 0.002, errRate3d: 0.001, errRate6hSlow: 0.001 }
      : burnMode === 'blip'
        ? { sloPct: 99.9, errRate1h: 0.02, errRate5m: 0, errRate6h: 0.001, errRate30m: 0, errRate3d: 0.0005, errRate6hSlow: 0 }
        : { sloPct: 99.9, errRate1h: 0.0012, errRate5m: 0.0012, errRate6h: 0.0012, errRate30m: 0.0012, errRate3d: 0.0012, errRate6hSlow: 0.0012 };
    const res = evaluateBurnRateAlerts(input);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={burnMode === 'fast' ? 'danger' : 'secondary'} onClick={() => setBurnMode('fast')}>Sustained 15x Outage</Button>
          <Button size="sm" variant={burnMode === 'blip' ? 'primary' : 'secondary'} onClick={() => setBurnMode('blip')}>Resolved Spike (5m=0)</Button>
          <Button size="sm" variant={burnMode === 'slow' ? 'primary' : 'secondary'} onClick={() => setBurnMode('slow')}>Slow 1.2x Leak</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.severity === 'PAGE' ? 'danger' : res.severity === 'TICKET' ? 'warn' : 'ok'}>{res.severity}</Badge> Rule: {res.triggeredRule} | 1h burn: {res.fastBurn1h}x</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-08') {
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={obsView === 'RED' ? 'primary' : 'secondary'} onClick={() => setObsView('RED')}>RED (Services)</Button>
          <Button size="sm" variant={obsView === 'USE' ? 'primary' : 'secondary'} onClick={() => setObsView('USE')}>USE (Resources)</Button>
        </div>
        <div role="status" aria-live="polite">{obsView === 'RED' ? 'Rate (req/s), Errors (failed %), Duration (p50/p95/p99 latency).' : 'Utilization (% busy), Saturation (queue depth/wait), Errors (hardware/IO faults).'}</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-09' || spec.id === 'sre-lab-10') {
    const res = traceHasBrokenContext([{ traceId: 't-42', spanId: 'root', parentId: null }, { traceId: 't-42', spanId: 'db', parentId: dropCtx ? 'lost' : 'root' }]);
    return (
      <div className="space-y-2">
        <Button size="sm" variant={dropCtx ? 'danger' : 'primary'} onClick={() => setDropCtx((v) => !v)}>traceparent header: {dropCtx ? 'DROPPED' : 'PROPAGATED'}</Button>
        <div role="status" aria-live="polite" className="font-mono-tabular">Healthy tree: {String(res.healthy)} | Orphan spans: {res.orphanSpans.join(', ') || 'none'}</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-11') {
    const res = estimateSeriesCardinality(highCard ? [4, 20, 5, 5000] : [4, 20, 5]);
    return (
      <div className="space-y-2">
        <Button size="sm" variant={highCard ? 'danger' : 'secondary'} onClick={() => setHighCard((v) => !v)}>Include user_id label (5000): {String(highCard)}</Button>
        <div role="status" aria-live="polite" className="font-mono-tabular">Active series: {res.totalSeries.toLocaleString()} | Risk: <strong>{res.risk}</strong></div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-12') {
    const res = scoreAlertHealth(25, wakeups <= 1 ? 22 : 5, wakeups);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[0, 1, 4].map((w) => <Button key={w} size="sm" variant={wakeups === w ? 'primary' : 'secondary'} onClick={() => setWakeups(w)}>Wakeups/night: {w}</Button>)}</div>
        <div role="status" aria-live="polite">Actionable precision: {res.precisionPct}% | Noise alerts: {res.noiseCount} | Fatigue risk: <strong>{res.fatigueRisk}</strong></div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-13') {
    const sev = classifyIncidentSeverity(impactPct, dataLoss, false);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[0.5, 8, 30].map((p) => <Button key={p} size="sm" variant={impactPct === p ? 'primary' : 'secondary'} onClick={() => setImpactPct(p)}>Impact: {p}%</Button>)}
          <Button size="sm" variant={dataLoss ? 'danger' : 'secondary'} onClick={() => setDataLoss((v) => !v)}>Data loss risk: {String(dataLoss)}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={sev === 'SEV-1' ? 'danger' : sev === 'SEV-2' ? 'warn' : 'neutral'}>{sev}</Badge></div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-14' || spec.id === 'sre-lab-15' || spec.id === 'sre-lab-25') {
    const steps = spec.id === 'sre-lab-25'
      ? ['1. IAM/KMS keys', '2. VPC & DNS', '3. Primary DB restore & verify', '4. Queues', '5. Stateless APIs', '6. Gradual traffic shift']
      : ['1. Declare incident & assign IC', '2. Assign Ops Lead & Comms Lead', '3. Contain impact & verify metrics', '4. Recover & close with postmortem'];
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">{steps.map((s, i) => <Button key={s} size="sm" variant={icStep === i ? 'primary' : 'secondary'} onClick={() => setIcStep(i)}>{s}</Button>)}</div>
        <div role="status" aria-live="polite">Active step: <strong>{steps[icStep % steps.length]}</strong></div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-16') {
    const res = validatePostmortem(pm);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={pm.blamesIndividual ? 'danger' : 'primary'} onClick={() => setPm((p) => ({ ...p, blamesIndividual: !p.blamesIndividual }))}>Blames individual: {String(pm.blamesIndividual)}</Button>
          <Button size="sm" variant={pm.hasOwnedActionItems ? 'primary' : 'secondary'} onClick={() => setPm((p) => ({ ...p, hasOwnedActionItems: !p.hasOwnedActionItems }))}>Owned actions: {String(pm.hasOwnedActionItems)}</Button>
        </div>
        <div role="status" aria-live="polite">{res.ready ? 'Blameless postmortem READY' : res.issues.join(' ')}</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-17') {
    const act = (ev: 'success' | 'failure' | 'cooldown_elapsed') => {
      const r = stepCircuitBreaker(cb.state, cb.failures, ev, 3);
      setCb({ state: r.nextState, failures: r.failures });
    };
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="danger" onClick={() => act('failure')}>Record failure</Button>
          <Button size="sm" variant="secondary" onClick={() => act('cooldown_elapsed')}>Cooldown elapsed</Button>
          <Button size="sm" variant="primary" onClick={() => act('success')}>Record success</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">State: <strong>{cb.state}</strong> | Consecutive failures: {cb.failures}</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-18' || spec.id === 'sre-lab-19') {
    const b = backoffRangeMs(attempt, 100, 5000);
    const amp = retryAmplificationFactor(3, hops);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setAttempt((a) => (a + 1) % 7)}>Attempt: {attempt}</Button>
          <Button size="sm" variant="secondary" onClick={() => setHops((h) => h >= 4 ? 1 : h + 1)}>Retry layers: {hops}</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Full Jitter: [{b.fullJitterMinMs}, {b.fullJitterMaxMs}] ms | 3-retry amplification ({hops} layers): {amp}x</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-20') {
    const res = validateChaosExperiment(chaos);
    return (
      <div className="space-y-2">
        <Button size="sm" variant={chaos.hasRollbackAbortCondition ? 'primary' : 'danger'} onClick={() => setChaos((c) => ({ ...c, hasRollbackAbortCondition: !c.hasRollbackAbortCondition }))}>Auto-abort rollback: {String(chaos.hasRollbackAbortCondition)}</Button>
        <div role="status" aria-live="polite">{res.safeToRun ? 'Experiment safety gates PASSED' : res.missing.join(' ')}</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-21') {
    const res = evaluateCapacityHeadroom(load, 100, 70);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[55, 70, 78, 92].map((l) => <Button key={l} size="sm" variant={load === l ? 'primary' : 'secondary'} onClick={() => setLoad(l)}>Load: {l}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Util: {res.utilizationPct}% | Safe limit: {res.safeLimit} | Needs scaling: <strong>{String(res.needsScaling)}</strong></div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-22') {
    const pct = fanOutSlowProbabilityPct(1, fanOut);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[1, 10, 50, 100].map((k) => <Button key={k} size="sm" variant={fanOut === k ? 'primary' : 'secondary'} onClick={() => setFanOut(k)}>k={k} calls</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">With 1% single-call tail latency, P(user request slow) = <strong>{pct}%</strong></div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-24') {
    const res = evaluateDrPlan(dr);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={dr.restoreEverTested ? 'primary' : 'danger'} onClick={() => setDr((d) => ({ ...d, restoreEverTested: !d.restoreEverTested }))}>Restore tested: {String(dr.restoreEverTested)}</Button>
          <Button size="sm" variant="secondary" onClick={() => setDr((d) => ({ ...d, backupIntervalMin: d.backupIntervalMin === 30 ? 90 : 30 }))}>Backup interval: {dr.backupIntervalMin}m</Button>
        </div>
        <div role="status" aria-live="polite">{res.compliant ? 'DR Plan VERIFIED' : res.issues.join(' ')}</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-26' || spec.id === 'sre-lab-27') {
    const res = evaluateToilAndRotation(engineers, toilHrs, 40);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setEngineers((e) => e >= 8 ? 3 : e + 2)}>Engineers: {engineers}</Button>
          <Button size="sm" variant="secondary" onClick={() => setToilHrs((t) => t >= 24 ? 12 : t + 6)}>Toil hrs/wk: {toilHrs}</Button>
        </div>
        <div role="status" aria-live="polite">Sustainable rotation: {String(res.sustainableRotation)} | Toil: {res.toilPct}% (above 50% cap: {String(res.aboveHalfCap)})</div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-28') {
    const res = scorePrrReadiness(prr);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(prr) as Array<keyof typeof prr>).map((k) => (
            <Button key={k} size="sm" variant={prr[k] ? 'primary' : 'secondary'} onClick={() => setPrr((p) => ({ ...p, [k]: !p[k] }))}>{k}: {prr[k] ? 'OK' : 'NO'}</Button>
          ))}
        </div>
        <div role="status" aria-live="polite">PRR: {res.passed}/{res.total} ({res.pct}%) | Launch approved: <strong>{String(res.launchApproved)}</strong></div>
      </div>
    );
  }
  if (spec.id === 'sre-lab-29') {
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={drStep === 0 ? 'primary' : 'secondary'} onClick={() => setDrStep(0)}>Async Replica Lag</Button>
          <Button size="sm" variant={drStep === 1 ? 'primary' : 'secondary'} onClick={() => setDrStep(1)}>Sync Standby</Button>
        </div>
        <div role="status" aria-live="polite">{drStep === 0 ? 'Fast writes, small RPO > 0 window if primary dies before shipping WAL.' : 'RPO ~ 0, higher write latency and cross-AZ coupling; still fence old primary.'}</div>
      </div>
    );
  }

  const mr = evaluateMultiRegionFailover(healthyRegions, 3, activeActive);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {[1, 2, 3].map((r) => <Button key={r} size="sm" variant={healthyRegions === r ? 'primary' : 'secondary'} onClick={() => setHealthyRegions(r)}>Healthy Regions: {r}/3</Button>)}
        <Button size="sm" variant="secondary" onClick={() => setActiveActive((v) => !v)}>Mode: {mr.mode}</Button>
      </div>
      <div role="status" aria-live="polite"><Badge tone={mr.hasQuorum ? 'ok' : 'danger'}>{mr.status}</Badge> (Quorum {mr.quorum}/3)</div>
    </div>
  );
}

export function SreLabsSuite({ onOpenLesson }: { onOpenLesson?: (lessonId: string) => void }) {
  const [selectedId, setSelectedId] = useState(SRE_LAB_SPECS[0].id);
  const spec = SRE_LAB_SPECS.find((l) => l.id === selectedId) ?? SRE_LAB_SPECS[0];

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="SRE interactive laboratories">
        {SRE_LAB_SPECS.map((lab) => (
          <button
            key={lab.id}
            type="button"
            role="tab"
            aria-selected={lab.id === spec.id}
            onClick={() => setSelectedId(lab.id)}
            className={`rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
              lab.id === spec.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {lab.number}. {lab.title.replace(' Simulator', '').replace(' Laboratory', '').replace(' Calculator', '')}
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
            <Badge tone="neutral">{spec.courseId}</Badge>
            <Badge tone="accent" className="capitalize">{spec.difficulty}</Badge>
          </div>
        </div>
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <SreLabBody spec={spec} />
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          <strong>Expected outcome:</strong> {spec.expectedOutcome} | <strong>Challenge:</strong> {spec.challenge}
        </p>
        {onOpenLesson ? (
          <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-110')}>Open paired core lesson (LES-110)</Button>
        ) : null}
      </div>

      <DsLabGuide
        objective={spec.objective}
        caveat={`Educational simulation on synthetic sample data (no live production monitoring connected). ${spec.explanation}`}
        experiments={spec.instructions}
        exercises={[...spec.exercises, { q: 'Assessment criteria', solution: spec.assessmentCriteria.join('; ') }]}
      />
    </div>
  );
}
