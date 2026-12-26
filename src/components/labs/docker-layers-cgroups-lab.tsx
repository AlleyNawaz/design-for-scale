import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { evaluateLayerCache } from '@/domain/devops-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function DockerLayersCgroupsLab() {
  const [changedDeps, setChangedDeps] = useState(false);
  const [changedSrc, setChangedSrc] = useState(true);
  const [memUsageMi, setMemUsageMi] = useState(380);
  const [memLimitMi, setMemLimitMi] = useState(512);

  const layers = evaluateLayerCache([
    { name: 'FROM node:22-slim', changed: false },
    { name: 'COPY package*.json && npm ci', changed: changedDeps },
    { name: 'COPY src/ && npm run build', changed: changedSrc },
    { name: 'USER node + CMD', changed: false },
  ]);

  const oom = memUsageMi > memLimitMi;

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Docker Build Layer Cache Explorer</div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={changedDeps ? 'danger' : 'secondary'} onClick={() => setChangedDeps((v) => !v)}>
            Lockfile changed: {changedDeps ? 'YES' : 'NO'}
          </Button>
          <Button size="sm" variant={changedSrc ? 'primary' : 'secondary'} onClick={() => setChangedSrc((v) => !v)}>
            Source changed: {changedSrc ? 'YES' : 'NO'}
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
          {layers.map((l) => (
            <div key={l.name} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
              <div className="font-mono-tabular text-[11px] truncate">{l.name}</div>
              <Badge className="mt-1" tone={l.status === 'HIT' ? 'ok' : 'warn'}>{l.status}</Badge>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">Container cgroup Memory Guard</span>
          <Badge tone={oom ? 'danger' : 'ok'}>{oom ? 'OOMKilled (exit 137)' : 'Within memory.max'}</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span>App RSS Memory ({memUsageMi} MiB)</span>
            <input type="range" min={128} max={1024} step={32} value={memUsageMi} onChange={(e) => setMemUsageMi(Number(e.target.value))} />
          </label>
          <label className="flex flex-col gap-1">
            <span>cgroup memory.max ({memLimitMi} MiB)</span>
            <input type="range" min={256} max={1024} step={64} value={memLimitMi} onChange={(e) => setMemLimitMi(Number(e.target.value))} />
          </label>
        </div>
      </div>

      <DsLabGuide
        objective="Understand Dockerfile layer cache invalidation and Linux cgroup memory.max OOM termination."
        caveat="Educational browser simulation; real Docker builds also depend on BuildKit mounts and multi-platform manifests."
        experiments={[
          'Toggle Lockfile changed ON and observe every downstream layer flip to REBUILD.',
          'Push App RSS above memory.max to trigger OOMKilled (exit 137).',
        ]}
        exercises={[
          { q: 'Why does exit code 137 appear on Linux OOM kills?', solution: '128 + signal 9 (SIGKILL) = 137.' },
          { q: 'Difference between bridge and host container networking?', solution: 'Bridge isolates container IP behind host NAT; host shares the node network namespace directly.' },
          { q: 'Why copy lockfiles before source code?', solution: 'Avoids reinstalling dependencies on every routine code edit.' },
        ]}
      />
    </div>
  );
}
