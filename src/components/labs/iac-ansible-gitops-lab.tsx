import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { runAnsiblePlaybook } from '@/domain/devops-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function IacAnsibleGitopsLab() {
  const [serverState, setServerState] = useState<Record<string, string>>({});
  const [lastChanged, setLastChanged] = useState<number | null>(null);
  const [runs, setRuns] = useState(0);
  const [deployMode, setDeployMode] = useState<'rolling' | 'blue-green' | 'canary'>('canary');
  const [manualDrift, setManualDrift] = useState(false);

  const desired = { nginx: 'installed', ufw: 'enabled', ssh_root_login: 'disabled' };

  const runPlaybook = () => {
    const res = runAnsiblePlaybook(serverState, desired);
    setServerState(res.nextState);
    setLastChanged(res.changedCount);
    setRuns((r) => r + 1);
  };

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">Ansible Idempotency Simulator</span>
          <Badge tone={lastChanged === 0 ? 'ok' : lastChanged === null ? 'neutral' : 'warn'}>
            {lastChanged === null ? 'Not run yet' : `Run #${runs}: changed=${lastChanged}`}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="primary" onClick={runPlaybook}>Run Playbook</Button>
          <Button size="sm" variant="ghost" onClick={() => { setServerState({}); setLastChanged(null); setRuns(0); }}>Reset Host</Button>
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Deployment Strategy &amp; GitOps Reconciliation</div>
        <div className="flex flex-wrap gap-2">
          {(['rolling', 'blue-green', 'canary'] as const).map((m) => (
            <Button key={m} size="sm" variant={deployMode === m ? 'primary' : 'secondary'} onClick={() => setDeployMode(m)}>{m}</Button>
          ))}
          <Button size="sm" variant={manualDrift ? 'danger' : 'secondary'} onClick={() => setManualDrift((v) => !v)}>
            {manualDrift ? 'Manual kubectl edit active (GitOps will revert!)' : 'Simulate manual hotfix drift'}
          </Button>
        </div>
        <p role="status" aria-live="polite" className="text-[var(--text-secondary)]">
          {deployMode === 'rolling' && 'Rolling: replaces pods gradually; modest cost, mixed v1/v2 running briefly.'}
          {deployMode === 'blue-green' && 'Blue-Green: instant 0->100% LB cutover; 2x compute during switch.'}
          {deployMode === 'canary' && 'Canary: 1% -> 5% -> 25% -> 100% gated by real SLO error/p99 checks.'}
        </p>
      </div>

      <DsLabGuide
        objective="Confirm Ansible idempotency across repeated runs and understand why GitOps controllers revert manual hotfixes."
        caveat="Local simulation; Terraform provisions cloud infrastructure declaratively while Ansible configures OS/software state."
        experiments={[
          'Click Run Playbook twice: Run #1 reports changed=3, Run #2 reports changed=0 (idempotent!).',
          'Toggle manual hotfix drift to see why out-of-band console edits get overwritten by ArgoCD/Flux.',
        ]}
        exercises={[
          { q: 'Why did a GitOps controller undo a manual hotfix during an incident?', solution: 'Its reconciliation loop enforces Git as the single source of truth; commit the hotfix via PR or temporarily pause auto-sync.' },
          { q: 'Terraform vs Ansible core role?', solution: 'Terraform manages declarative cloud resource lifecycles with state; Ansible handles repeatable host configuration.' },
          { q: 'Terraform vs OpenTofu?', solution: 'OpenTofu is the open-source Linux Foundation fork created after HashiCorp changed Terraform license to BSL.' },
        ]}
      />
    </div>
  );
}
