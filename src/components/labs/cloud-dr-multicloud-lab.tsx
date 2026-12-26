import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DsLabGuide } from './ds-lab-guide';

const DR_MODES = {
  backup: { rpo: '24 hrs', rto: '6 to 12 hrs', cost: 'Low', note: 'Restore backups into standby region after outage.' },
  pilot: { rpo: 'Minutes', rto: '30 to 60 min', cost: 'Medium', note: 'Core DB replicates live; scale compute only on failover.' },
  active: { rpo: 'Near 0', rto: 'Seconds', cost: 'High (2x+)', note: 'Both regions serve live traffic continuously.' },
} as const;

const MULTI_CLOUD = [
  { layer: 'Object Storage', aws: 'S3', azure: 'Blob Storage', gcp: 'Cloud Storage' },
  { layer: 'Managed K8s', aws: 'EKS', azure: 'AKS', gcp: 'GKE' },
  { layer: 'Serverless Containers', aws: 'ECS Fargate', azure: 'Container Apps', gcp: 'Cloud Run' },
  { layer: 'IAM / Identity', aws: 'AWS IAM', azure: 'Entra ID / RBAC', gcp: 'Cloud IAM' },
  { layer: 'IaC (Native)', aws: 'CloudFormation / CDK', azure: 'Bicep / ARM', gcp: 'Terraform / Config Connector' },
];

export function CloudDrMulticloudLab() {
  const [dr, setDr] = useState<keyof typeof DR_MODES>('pilot');
  const [hasPrivateDb, setHasPrivateDb] = useState(true);
  const [hasMultiAz, setHasMultiAz] = useState(true);

  const archOk = hasPrivateDb && hasMultiAz;

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Architecture Tier Check &amp; DR Strategy</div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={hasPrivateDb ? 'primary' : 'danger'} onClick={() => setHasPrivateDb((v) => !v)}>
            DB in Private Subnet: {hasPrivateDb ? 'YES' : 'NO (Public Risk)'}
          </Button>
          <Button size="sm" variant={hasMultiAz ? 'primary' : 'secondary'} onClick={() => setHasMultiAz((v) => !v)}>
            Multi-AZ Spread: {hasMultiAz ? 'YES' : 'NO (SPOF)'}
          </Button>
          <Badge tone={archOk ? 'ok' : 'warn'}>{archOk ? 'Baseline Checks PASS' : 'Fix Architecture Gaps'}</Badge>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {([['backup', 'Backup & Restore'], ['pilot', 'Pilot Light / Warm'], ['active', 'Active-Active']] as const).map(([k, lbl]) => (
            <Button key={k} size="sm" variant={dr === k ? 'primary' : 'ghost'} onClick={() => setDr(k)}>{lbl}</Button>
          ))}
        </div>
        <div role="status" aria-live="polite" className="text-[var(--text-secondary)]">
          RPO: <strong>{DR_MODES[dr].rpo}</strong> | RTO: <strong>{DR_MODES[dr].rto}</strong> | Cost: <strong>{DR_MODES[dr].cost}</strong> | {DR_MODES[dr].note}
        </div>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <table className="w-full min-w-[480px] text-left text-xs">
          <thead className="bg-[var(--bg-elevated)] text-[var(--text-primary)]">
            <tr>
              <th className="p-2.5">Capability</th>
              <th className="p-2.5">AWS</th>
              <th className="p-2.5">Azure</th>
              <th className="p-2.5">Google Cloud</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
            {MULTI_CLOUD.map((row) => (
              <tr key={row.layer}>
                <td className="p-2.5 font-medium text-[var(--text-primary)]">{row.layer}</td>
                <td className="p-2.5">{row.aws}</td>
                <td className="p-2.5">{row.azure}</td>
                <td className="p-2.5">{row.gcp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DsLabGuide
        objective="Compare DR RPO/RTO trade-offs, validate core architecture hygiene, and map equivalent concepts across AWS, Azure, and GCP."
        caveat="Similarly named provider services differ in consistency, pricing, networking, and operational ergonomics."
        experiments={[
          'Toggle DB Private Subnet OFF to verify baseline check catches public DB risk.',
          'Compare Backup & Restore vs Active-Active RPO/RTO and cost profiles.',
        ]}
        exercises={[
          { q: 'Does multi-region automatically provide disaster recovery?', solution: 'No! Untested failover DNS, expired secrets, and async replication lag break real recovery.' },
          { q: 'Is multi-cloud always cheaper or safer?', solution: 'No. Operating two cloud control planes doubles IAM, networking, and tooling complexity.' },
          { q: 'What are the 6 Rs of migration?', solution: 'Rehost, Replatform, Refactor, Repurchase, Retire, Retain.' },
        ]}
      />
    </div>
  );
}
