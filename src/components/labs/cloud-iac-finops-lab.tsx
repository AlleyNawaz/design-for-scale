import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { diffIacState, estimateSampleCloudCost } from '@/domain/cloud-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function CloudIacFinopsLab() {
  const [instances, setInstances] = useState(2);
  const [storageGb, setStorageGb] = useState(200);
  const [egressGb, setEgressGb] = useState(100);
  const [lambdaM, setLambdaM] = useState(2);
  const [driftFixed, setDriftFixed] = useState(false);

  const actual: Record<string, string> = driftFixed
    ? { api_size: 'medium', db_public: 'false', az_count: '3' }
    : { api_size: 'xlarge', db_public: 'true', az_count: '3' };
  const desired: Record<string, string> = { api_size: 'medium', db_public: 'false', az_count: '3' };
  const changes = diffIacState(desired, actual);

  const cost = estimateSampleCloudCost({
    instances,
    instanceHourlySampleUsd: 0.08,
    storageGb,
    storagePerGbSampleUsd: 0.023,
    egressGb,
    egressPerGbSampleUsd: 0.09,
    lambdaMillions: lambdaM,
    lambdaPerMillionSampleUsd: 0.2,
    monthlyUsers: 5000,
  });

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">IaC Drift &amp; Plan Simulator (Terraform Model)</span>
          <Button size="sm" variant={driftFixed ? 'secondary' : 'primary'} onClick={() => setDriftFixed((v) => !v)}>
            {driftFixed ? 'Inject manual console drift' : 'Apply plan to reconcile drift'}
          </Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular text-[var(--text-secondary)]">
          {changes.length === 0 ? (
            <Badge tone="ok">No changes. Infrastructure matches desired state.</Badge>
          ) : (
            changes.map((c) => (
              <div key={c.key}>~ {c.key}: {c.before} -&gt; {c.after} ({c.op})</div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">Sample-Rate FinOps &amp; Serverless Estimator</span>
          <Badge tone="warn">SAMPLE rates only (NOT live quotes)</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="flex flex-col gap-1">
            <span>Instances ({instances} x $0.08/hr)</span>
            <input type="range" min={0} max={10} value={instances} onChange={(e) => setInstances(Number(e.target.value))} />
          </label>
          <label className="flex flex-col gap-1">
            <span>Storage ({storageGb} GB x $0.023)</span>
            <input type="range" min={0} max={2000} step={100} value={storageGb} onChange={(e) => setStorageGb(Number(e.target.value))} />
          </label>
          <label className="flex flex-col gap-1">
            <span>Egress ({egressGb} GB x $0.09)</span>
            <input type="range" min={0} max={2000} step={100} value={egressGb} onChange={(e) => setEgressGb(Number(e.target.value))} />
          </label>
          <label className="flex flex-col gap-1">
            <span>FaaS ({lambdaM}M req x $0.20)</span>
            <input type="range" min={0} max={50} value={lambdaM} onChange={(e) => setLambdaM(Number(e.target.value))} />
          </label>
        </div>
        <div className="font-mono-tabular text-[var(--text-primary)]">
          Compute: ${cost.computeUsd} | Storage: ${cost.storageUsd} | Egress: ${cost.egressUsd} | Serverless: ${cost.serverlessUsd} | <strong>Total: ${cost.totalUsd}/mo (${cost.costPerUserUsd}/user for 5k MAU)</strong>
        </div>
      </div>

      <DsLabGuide
        objective="Preview IaC drift plans safely before applying and model full FinOps costs including egress, storage, and serverless."
        caveat="All USD rates ($0.08/hr, $0.023/GB, $0.09/GB, $0.20/M) are illustrative editable sample values only, NOT live cloud provider pricing."
        experiments={[
          'Reconcile manual console drift (api_size xlarge -> medium, db_public true -> false).',
          'Raise Egress to 2,000 GB and compare egress fees against compute costs.',
        ]}
        exercises={[
          { q: 'Why does headline compute pricing mislead cloud budgets?', solution: 'Internet egress, NAT Gateways, managed DB IOPS, and observability logs often dominate bills.' },
          { q: 'Does IaC prevent destructive mistakes automatically?', solution: 'No! Always inspect destroy/replace lines in plan output and enable deletion protection.' },
          { q: 'When is Serverless pricier than containers?', solution: 'Steady high-CPU 24/7 traffic often runs cheaper on reserved VMs/containers than per-ms FaaS billing.' },
        ]}
      />
    </div>
  );
}
