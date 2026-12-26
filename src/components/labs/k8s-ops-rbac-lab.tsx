import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { checkK8sRbac, schedulePod } from '@/domain/devops-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function K8sOpsRbacLab() {
  const [reqCpu, setReqCpu] = useState(400);
  const [reqMem, setReqMem] = useState(512);
  const [tolerateGpu, setTolerateGpu] = useState(false);
  const [verb, setVerb] = useState<'get' | 'delete'>('get');
  const [overlay, setOverlay] = useState<'dev' | 'prod'>('dev');

  const sched = schedulePod(
    [
      { id: 'node-cpu-1', freeCpuM: 500, freeMemMi: 1024, taints: [] },
      { id: 'node-gpu-1', freeCpuM: 4000, freeMemMi: 8192, taints: ['gpu=true'] },
    ],
    reqCpu,
    reqMem,
    tolerateGpu ? ['gpu=true'] : [],
  );

  const rbacOk = checkK8sRbac([{ verbs: ['get', 'list'], resources: ['pods'] }], verb, 'pods');

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">Kubernetes Scheduler &amp; Taints</span>
          <Badge tone={sched.status === 'Scheduled' ? 'ok' : 'danger'}>{sched.status} {sched.nodeId ? `-> ${sched.nodeId}` : ''}</Badge>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Button size="sm" variant="secondary" onClick={() => setReqCpu((c) => (c === 400 ? 1500 : 400))}>CPU req: {reqCpu}m</Button>
          <Button size="sm" variant="secondary" onClick={() => setReqMem((m) => (m === 512 ? 2048 : 512))}>RAM req: {reqMem}Mi</Button>
          <Button size="sm" variant={tolerateGpu ? 'primary' : 'secondary'} onClick={() => setTolerateGpu((v) => !v)}>
            Toleration gpu=true: {tolerateGpu ? 'ON' : 'OFF'}
          </Button>
        </div>
        <p role="status" aria-live="polite" className="text-[var(--text-secondary)]">{sched.reason}</p>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">RBAC (read-only Role: get/list pods):</span>
          <Button size="sm" variant={verb === 'get' ? 'primary' : 'ghost'} onClick={() => setVerb('get')}>get pods</Button>
          <Button size="sm" variant={verb === 'delete' ? 'danger' : 'ghost'} onClick={() => setVerb('delete')}>delete pods</Button>
          <Badge tone={rbacOk ? 'ok' : 'danger'}>{rbacOk ? 'ALLOWED' : 'FORBIDDEN (403)'}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-semibold">Kustomize Overlay:</span>
          <Button size="sm" variant={overlay === 'dev' ? 'primary' : 'ghost'} onClick={() => setOverlay('dev')}>dev</Button>
          <Button size="sm" variant={overlay === 'prod' ? 'primary' : 'ghost'} onClick={() => setOverlay('prod')}>prod</Button>
          <span className="font-mono-tabular text-[var(--text-secondary)]">
            {overlay === 'dev' ? 'replicas=1, log=debug, memLimit=256Mi' : 'replicas=5, log=info, memLimit=1Gi, PDB minAvailable=3'}
          </span>
        </div>
      </div>

      <DsLabGuide
        objective="Simulate Kubernetes Pod scheduling, taints/tolerations, RBAC least privilege, and Kustomize dev/prod overlays."
        caveat="Local simulation; real troubleshooting uses kubectl describe pod, kubectl logs --previous, and CoreDNS checks."
        experiments={[
          'Raise CPU req to 1500m -> Pending because node-cpu-1 is too small and node-gpu-1 is tainted.',
          'Enable Toleration gpu=true to place the Pod onto node-gpu-1.',
          'Test RBAC delete pods -> FORBIDDEN (403).',
        ]}
        exercises={[
          { q: 'Why do Pods stick in CrashLoopBackOff?', solution: 'Container starts and exits non-zero repeatedly (bad config, missing env secret, OOMKilled, or bad liveness probe).' },
          { q: 'Difference between Helm and Kustomize?', solution: 'Helm renders parameterized chart templates with release tracking; Kustomize patches plain base YAML cleanly per environment.' },
          { q: 'Why add a PodDisruptionBudget (PDB)?', solution: 'Prevents voluntary drains during node upgrades from taking too many replicas down simultaneously.' },
        ]}
      />
    </div>
  );
}
