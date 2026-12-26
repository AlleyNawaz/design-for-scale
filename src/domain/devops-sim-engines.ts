/**
 * Pure, deterministic simulation engines for Step 13 DevOps, Linux, Git, CI/CD,
 * Docker, Kubernetes Operations, Ansible, GitOps, Supply Chain & DORA labs.
 * Clearly labeled educational simulations (never executes OS commands).
 */

/* -------------------------------------------------------------------------- */
/* 1. POSIX File Permissions (chmod octal <-> rwx)                            */
/* -------------------------------------------------------------------------- */

export function parseOctalMode(mode: string): { valid: boolean; rwx: string; warnings: string[] } {
  if (!/^[0-7]{3}$/.test(mode.trim())) {
    return { valid: false, rwx: '---------', warnings: ['Enter a 3-digit octal mode between 000 and 777.'] };
  }
  const digits = mode.trim().split('').map(Number);
  const mapDigit = (d: number) => `${d & 4 ? 'r' : '-'}${d & 2 ? 'w' : '-'}${d & 1 ? 'x' : '-'}`;
  const rwx = digits.map(mapDigit).join('');
  const warnings: string[] = [];
  if (digits[2] & 2) warnings.push('World-writable permission enabled (security risk for scripts/configs).');
  if (mode.trim() === '777') warnings.push('Mode 777 grants full read/write/execute to every local user.');
  return { valid: true, rwx, warnings };
}

/* -------------------------------------------------------------------------- */
/* 2. systemd Unit State Machine                                              */
/* -------------------------------------------------------------------------- */

export type SystemdState = 'inactive' | 'active' | 'failed';

export function stepSystemd(_current: SystemdState, cmd: 'start' | 'stop' | 'restart' | 'crash'): SystemdState {
  if (cmd === 'stop') return 'inactive';
  if (cmd === 'crash') return 'failed';
  return 'active';
}

/* -------------------------------------------------------------------------- */
/* 3. Docker Layer Cache Invalidator                                          */
/* -------------------------------------------------------------------------- */

export interface DockerLayer {
  name: string;
  changed: boolean;
}

export function evaluateLayerCache(layers: DockerLayer[]): Array<{ name: string; status: 'HIT' | 'REBUILD' }> {
  let busted = false;
  return layers.map((l) => {
    if (l.changed) busted = true;
    return { name: l.name, status: busted ? 'REBUILD' : 'HIT' };
  });
}

/* -------------------------------------------------------------------------- */
/* 4. Kubernetes Scheduler & RBAC Evaluator                                   */
/* -------------------------------------------------------------------------- */

export interface K8sNodeCap {
  id: string;
  freeCpuM: number;
  freeMemMi: number;
  taints: string[];
}

export function schedulePod(
  nodes: K8sNodeCap[],
  reqCpuM: number,
  reqMemMi: number,
  tolerations: string[] = [],
): { status: 'Scheduled' | 'Pending'; nodeId?: string; reason: string } {
  for (const n of nodes) {
    const blockedTaint = n.taints.find((t) => !tolerations.includes(t));
    if (blockedTaint) continue;
    if (n.freeCpuM >= reqCpuM && n.freeMemMi >= reqMemMi) {
      return { status: 'Scheduled', nodeId: n.id, reason: `Fit on ${n.id} (${reqCpuM}m CPU, ${reqMemMi}Mi RAM).` };
    }
  }
  return { status: 'Pending', reason: `No node satisfies ${reqCpuM}m CPU / ${reqMemMi}Mi RAM and tolerations.` };
}

export interface K8sRbacRole {
  verbs: string[];
  resources: string[];
}

export function checkK8sRbac(roles: K8sRbacRole[], verb: string, resource: string): boolean {
  return roles.some(
    (r) =>
      (r.verbs.includes('*') || r.verbs.includes(verb)) &&
      (r.resources.includes('*') || r.resources.includes(resource)),
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Ansible Idempotency Runner                                              */
/* -------------------------------------------------------------------------- */

export interface AnsibleTaskResult {
  task: string;
  changed: boolean;
}

export function runAnsiblePlaybook(
  actual: Record<string, string>,
  desired: Record<string, string>,
): { nextState: Record<string, string>; results: AnsibleTaskResult[]; changedCount: number } {
  const nextState = { ...actual };
  const results: AnsibleTaskResult[] = [];
  let changedCount = 0;
  for (const [task, val] of Object.entries(desired)) {
    const changed = nextState[task] !== val;
    if (changed) {
      nextState[task] = val;
      changedCount += 1;
    }
    results.push({ task, changed });
  }
  return { nextState, results, changedCount };
}

/* -------------------------------------------------------------------------- */
/* 6. Git Bisect Estimate & DORA Metrics Calculator                           */
/* -------------------------------------------------------------------------- */

export function bisectSteps(commits: number): number {
  return commits <= 1 ? 0 : Math.ceil(Math.log2(commits));
}

export interface DoraSummary {
  deploysPerWeek: number;
  medianLeadTimeHrs: number;
  changeFailureRatePct: number;
  mttrMinutes: number;
  note: string;
}

export function computeDora(input: {
  deploys: number;
  failedDeploys: number;
  weeks: number;
  leadTimeHrs: number[];
  restoreMinutes: number[];
}): DoraSummary {
  const safeWeeks = Math.max(1, input.weeks);
  const deploysPerWeek = Number((input.deploys / safeWeeks).toFixed(1));
  const changeFailureRatePct = input.deploys > 0
    ? Number(((input.failedDeploys / input.deploys) * 100).toFixed(1))
    : 0;
  const sortedLead = [...input.leadTimeHrs].sort((a, b) => a - b);
  const medianLeadTimeHrs = sortedLead.length ? sortedLead[Math.floor(sortedLead.length / 2)] : 0;
  const mttrMinutes = input.restoreMinutes.length
    ? Math.round(input.restoreMinutes.reduce((a, b) => a + b, 0) / input.restoreMinutes.length)
    : 0;
  return {
    deploysPerWeek,
    medianLeadTimeHrs,
    changeFailureRatePct,
    mttrMinutes,
    note: 'Use DORA metrics to improve team delivery flow, NEVER to rank individual engineers.',
  };
}
