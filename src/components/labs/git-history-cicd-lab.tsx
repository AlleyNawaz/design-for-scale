import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { bisectSteps } from '@/domain/devops-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function GitHistoryCicdLab() {
  const [strategy, setStrategy] = useState<'merge' | 'rebase'>('merge');
  const [commits, setCommits] = useState(1024);
  const [lintOk, setLintOk] = useState(true);
  const [testsOk, setTestsOk] = useState(true);
  const [scanOk, setScanOk] = useState(true);

  const gateOpen = lintOk && testsOk && scanOk;

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Git History Strategy &amp; `git bisect` Steps</div>
        <div className="flex flex-wrap gap-2 items-center">
          <Button size="sm" variant={strategy === 'merge' ? 'primary' : 'secondary'} onClick={() => setStrategy('merge')}>Merge commit</Button>
          <Button size="sm" variant={strategy === 'rebase' ? 'primary' : 'secondary'} onClick={() => setStrategy('rebase')}>Interactive Rebase</Button>
          <Button size="sm" variant="ghost" onClick={() => setCommits((c) => (c >= 4096 ? 128 : c * 2))}>History: {commits} commits</Button>
          <Badge tone="accent">git bisect worst-case: {bisectSteps(commits)} checks</Badge>
        </div>
        <p className="text-[var(--text-secondary)]">
          {strategy === 'merge'
            ? 'Preserves exact branch topology and original commit SHAs; safe on shared branches.'
            : 'Rewrites feature commits onto latest main for a linear DAG; never rebase shared public branches.'}
        </p>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">CI/CD Promotion Gate</span>
          <Badge tone={gateOpen ? 'ok' : 'danger'}>{gateOpen ? 'DEPLOY ALLOWED' : 'BLOCKED BY GATE'}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={lintOk ? 'secondary' : 'danger'} onClick={() => setLintOk((v) => !v)}>Lint: {lintOk ? 'PASS' : 'FAIL'}</Button>
          <Button size="sm" variant={testsOk ? 'secondary' : 'danger'} onClick={() => setTestsOk((v) => !v)}>Tests: {testsOk ? 'PASS' : 'FAIL'}</Button>
          <Button size="sm" variant={scanOk ? 'secondary' : 'danger'} onClick={() => setScanOk((v) => !v)}>Secret/SCA Scan: {scanOk ? 'PASS' : 'FAIL'}</Button>
        </div>
      </div>

      <div role="status" aria-live="polite" className="text-[11px] text-[var(--text-muted)]">
        Simulated CI gate &amp; Git model. Real workflows add OIDC cloud auth, pinned actions, and required branch protection.
      </div>

      <DsLabGuide
        objective="Compare merge vs rebase trade-offs, estimate binary git bisect search cost, and enforce CI quality/security gates."
        experiments={[
          'Double history from 1024 to 2048 commits and verify bisect only adds +1 check (O(log n)).',
          'Fail Secret/SCA Scan and confirm deployment gate switches to BLOCKED BY GATE.',
        ]}
        exercises={[
          { q: 'How do you recover a commit lost after accidental `git reset --hard`?', solution: 'Inspect `git reflog` to find the previous commit SHA and check it out or branch from it.' },
          { q: 'Why avoid rebasing a shared branch teammates already pulled?', solution: 'Rewriting SHAs forces destructive force-pushes and duplicate divergent histories.' },
          { q: 'Continuous Delivery vs Continuous Deployment?', solution: 'Delivery keeps releases always deployable with optional manual approval; Deployment ships every green commit automatically to prod.' },
        ]}
      />
    </div>
  );
}
