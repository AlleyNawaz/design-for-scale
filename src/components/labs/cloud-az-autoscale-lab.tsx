import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { computeAutoscale, parallelAzAvailability } from '@/domain/cloud-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function CloudAzAutoscaleLab() {
  const [zones, setZones] = useState(3);
  const [failedZones, setFailedZones] = useState(0);
  const [cpuPct, setCpuPct] = useState(65);
  const [currentPods, setCurrentPods] = useState(3);
  const [targetCpu] = useState(50);

  const healthyZones = Math.max(0, zones - failedZones);
  const desiredPods = healthyZones === 0 ? 0 : computeAutoscale(currentPods, cpuPct, targetCpu, 2, 10);
  const azAvail = (parallelAzAvailability(0.995, zones) * 100).toFixed(4);

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => { setZones((z) => (z === 3 ? 1 : z + 1)); setFailedZones(0); }}>
          AZs deployed: {zones}
        </Button>
        <Button size="sm" variant="danger" onClick={() => setFailedZones((f) => (f >= zones ? 0 : f + 1))}>
          Fail AZ ({failedZones}/{zones} down)
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setCurrentPods((p) => (p >= 6 ? 2 : p + 1))}>
          Current pods: {currentPods}
        </Button>
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-[var(--text-muted)]">Simulated CPU Usage ({cpuPct}% | target {targetCpu}%)</span>
        <input type="range" min={10} max={100} value={cpuPct} onChange={(e) => setCpuPct(Number(e.target.value))} />
      </label>

      <div role="status" aria-live="polite" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Service State</div>
          <Badge className="mt-1" tone={healthyZones === 0 ? 'danger' : 'ok'}>
            {healthyZones === 0 ? 'OUTAGE (0 healthy AZs)' : `Healthy (${healthyZones}/${zones} AZs)`}
          </Badge>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Simulated Theoretical Multi-AZ</div>
          <div className="mt-1 font-mono-tabular font-semibold">{azAvail}% (at 99.5%/AZ)</div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Autoscale / K8s HPA Target</div>
          <div className="mt-1 font-mono-tabular font-semibold">{desiredPods} pods (min 2, max 10)</div>
        </div>
      </div>

      <DsLabGuide
        objective="Model AZ failover resilience, health-check LB draining, and CPU-target autoscaling caps (min/max)."
        caveat="Simulated values only; autoscaling is NEVER instant because image pulls and readiness warmups take tens of seconds."
        experiments={[
          'Set AZs=1 and fail 1 AZ -> OUTAGE immediately; compare with AZs=3 failing 1 AZ.',
          'Push CPU to 100% and verify autoscaling clamps at max=10 pods.',
        ]}
        exercises={[
          { q: 'Does autoscaling handle instant 10x flash spikes safely?', solution: 'No. Cold boots and image pulls lag spikes; pre-warm or shed load safely.' },
          { q: 'Difference between Region and Availability Zone?', solution: 'AZs are isolated data centers inside one Region; Regions are separate geographic metro areas.' },
          { q: 'Why does Kubernetes alone not give high availability?', solution: 'If all Pods sit inside one AZ or depend on one single-AZ DB, losing that AZ causes downtime.' },
        ]}
      />
    </div>
  );
}
