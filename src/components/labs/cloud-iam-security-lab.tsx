import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { evaluateIam, type IamStatement } from '@/domain/cloud-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function CloudIamSecurityLab() {
  const [broadAdmin, setBroadAdmin] = useState(true);
  const [explicitDeny, setExplicitDeny] = useState(false);
  const [action, setAction] = useState('s3:DeleteBucket');

  const statements: IamStatement[] = broadAdmin
    ? [
        { effect: 'Allow', actions: ['*'], resource: '*' },
        ...(explicitDeny ? [{ effect: 'Deny' as const, actions: ['s3:DeleteBucket'], resource: 'arn:aws:s3:::prod-data' }] : []),
      ]
    : [
        { effect: 'Allow', actions: ['s3:GetObject'], resource: 'arn:aws:s3:::prod-data/*' },
        ...(explicitDeny ? [{ effect: 'Deny' as const, actions: ['s3:DeleteBucket'], resource: 'arn:aws:s3:::prod-data' }] : []),
      ];

  const targetRes = action === 's3:GetObject' ? 'arn:aws:s3:::prod-data/report.csv' : 'arn:aws:s3:::prod-data';
  const res = evaluateIam(statements, action, targetRes);

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={broadAdmin ? 'danger' : 'primary'} onClick={() => setBroadAdmin((v) => !v)}>
          Policy: {broadAdmin ? 'Wildcard *:* (Unsafe)' : 'Least Privilege (s3:GetObject)'}
        </Button>
        <Button size="sm" variant={explicitDeny ? 'primary' : 'secondary'} onClick={() => setExplicitDeny((v) => !v)}>
          Explicit Deny DeleteBucket: {explicitDeny ? 'ON' : 'OFF'}
        </Button>
        {['s3:GetObject', 's3:DeleteBucket', 'iam:CreateUser'].map((a) => (
          <Button key={a} size="sm" variant={action === a ? 'primary' : 'ghost'} onClick={() => setAction(a)}>{a}</Button>
        ))}
      </div>

      <div role="status" aria-live="polite" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">Decision for <code>{action}</code>:</span>
          <Badge tone={res.decision === 'ALLOW' && action !== 's3:GetObject' ? 'danger' : res.decision === 'ALLOW' ? 'ok' : 'warn'}>
            {res.decision}
          </Badge>
        </div>
        {res.excessiveWarnings.length > 0 ? (
          <p className="mt-2 text-[var(--status-danger)]">{res.excessiveWarnings[0]}</p>
        ) : (
          <p className="mt-2 text-[var(--text-secondary)]">Scoped least-privilege policy passes wildcard check.</p>
        )}
      </div>

      <DsLabGuide
        objective="Test IAM evaluation precedence (Explicit Deny > Allow > Implicit Deny) and fix overly broad wildcard attack surface."
        caveat="Safe educational simulation only; zero real cloud credentials or exploitation."
        experiments={[
          'Keep Wildcard *:* ON and test iam:CreateUser -> ALLOW (excessive permission warning).',
          'Enable Explicit Deny DeleteBucket and confirm Explicit Deny overrides Allow *:*!',
          'Switch to Least Privilege and verify only s3:GetObject succeeds.',
        ]}
        exercises={[
          { q: 'What wins if a policy has both Allow *:* and Deny s3:DeleteBucket?', solution: 'Explicit Deny always overrides Allow.' },
          { q: 'Why prefer IAM Roles/Workload Identity over static keys?', solution: 'Short-lived rotated credentials limit leaked key blast radius drastically.' },
          { q: 'What is default behavior when no statement matches?', solution: 'Implicit Deny.' },
        ]}
      />
    </div>
  );
}
