import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { computeDora } from '@/domain/devops-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function SupplyChainDoraLab() {
  const [signed, setSigned] = useState(true);
  const [reachableCve, setReachableCve] = useState(false);
  const [deploys, setDeploys] = useState(20);
  const [failed, setFailed] = useState(2);

  const admit = signed && !reachableCve;
  const dora = computeDora({
    deploys,
    failedDeploys: failed,
    weeks: 4,
    leadTimeHrs: [2, 6, 12],
    restoreMinutes: [15, 45],
  });

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">Supply Chain &amp; SBOM Admission Gate</span>
          <Badge tone={admit ? 'ok' : 'danger'}>{admit ? 'ADMITTED TO CLUSTER' : 'BLOCKED AT ADMISSION'}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={signed ? 'primary' : 'danger'} onClick={() => setSigned((v) => !v)}>
            Cosign Signature: {signed ? 'VERIFIED' : 'MISSING'}
          </Button>
          <Button size="sm" variant={reachableCve ? 'danger' : 'secondary'} onClick={() => setReachableCve((v) => !v)}>
            Reachable High CVE: {reachableCve ? 'PRESENT' : 'NONE'}
          </Button>
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">DORA Metrics Calculator (4-week window)</div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setDeploys((d) => (d >= 40 ? 10 : d + 10))}>Deploys: {deploys}</Button>
          <Button size="sm" variant="secondary" onClick={() => setFailed((f) => (f >= 6 ? 0 : f + 1))}>Failed deploys: {failed}</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular text-[var(--text-primary)]">
          Freq: {dora.deploysPerWeek}/wk | Lead Time: {dora.medianLeadTimeHrs}h | CFR: {dora.changeFailureRatePct}% | MTTR: {dora.mttrMinutes}m
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">{dora.note}</p>
      </div>

      <DsLabGuide
        objective="Enforce artifact provenance at deploy admission and calculate team-level DORA metrics accurately."
        caveat="DORA metrics measure system delivery health, NOT individual engineer performance."
        experiments={[
          'Remove Cosign signature or inject a Reachable High CVE to see admission block deployment.',
          'Increase failed deploys and watch Change Failure Rate climb.',
        ]}
        exercises={[
          { q: 'Why should DORA metrics never score individual developers?', solution: 'Gaming metrics encourages tiny unsafe splits or hiding failures instead of improving team flow.' },
          { q: 'What problem does SLSA provenance solve?', solution: 'Proves an artifact was built by the trusted CI pipeline from the reviewed commit without tampering.' },
          { q: 'Why check CVE reachability alongside CVSS?', solution: 'Prevents stalling releases over unused dev-only dependencies while prioritizing real exposed attack paths.' },
        ]}
      />
    </div>
  );
}
