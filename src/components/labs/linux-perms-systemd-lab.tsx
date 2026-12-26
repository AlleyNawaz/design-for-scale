import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { parseOctalMode, stepSystemd, type SystemdState } from '@/domain/devops-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function LinuxPermsSystemdLab() {
  const [octal, setOctal] = useState('640');
  const [unitState, setUnitState] = useState<SystemdState>('inactive');

  const perm = parseOctalMode(octal);

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">POSIX Permissions (`chmod`) &amp; Security Check</div>
        <div className="flex flex-wrap items-center gap-2">
          <input aria-label="Octal permission mode" value={octal} onChange={(e) => setOctal(e.target.value)} className="w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono-tabular" />
          {['600', '644', '755', '777'].map((m) => (
            <Button key={m} size="sm" variant={octal === m ? 'primary' : 'ghost'} onClick={() => setOctal(m)}>{m}</Button>
          ))}
          <Badge tone={!perm.valid || perm.warnings.length ? 'danger' : 'ok'} className="font-mono-tabular">
            {perm.rwx}
          </Badge>
        </div>
        {perm.warnings.map((w) => (
          <p key={w} className="text-[var(--status-danger)]">{w}</p>
        ))}
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">systemd Unit Simulator (`dfs-api.service`)</span>
          <Badge tone={unitState === 'active' ? 'ok' : unitState === 'failed' ? 'danger' : 'neutral'}>{unitState}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['start', 'restart', 'stop', 'crash'] as const).map((cmd) => (
            <Button key={cmd} size="sm" variant={cmd === 'crash' ? 'danger' : 'secondary'} onClick={() => setUnitState((s) => stepSystemd(s, cmd))}>
              systemctl {cmd}
            </Button>
          ))}
        </div>
      </div>

      <div role="status" aria-live="polite" className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-[var(--text-secondary)]">
        <strong>Simulation Notice:</strong> Browser model only. Does NOT execute real commands on your operating system.
      </div>

      <DsLabGuide
        objective="Practice POSIX octal permission hygiene (avoiding 777), systemd lifecycle states, and safe Bash strict-mode habits."
        caveat="Simulated Linux model; real servers also apply ACLs, SELinux/AppArmor, and systemd sandboxing directives."
        experiments={[
          'Test mode 777 vs 600 (SSH private keys) and inspect security warnings.',
          'Transition dfs-api.service active -> crash -> restart.',
        ]}
        exercises={[
          { q: 'Why does deleting a huge log file sometimes NOT free disk space (`df`)?', solution: 'A running process still holds an open file descriptor to the unlinked inode until reopened/restarted.' },
          { q: 'Safe mode for SSH private keys (`~/.ssh/id_ed25519`)?', solution: '600 (owner read/write only).' },
          { q: 'Why quote `"$VAR"` in Bash scripts?', solution: 'Prevents unintended word splitting and globbing bugs when paths contain spaces.' },
        ]}
      />
    </div>
  );
}
