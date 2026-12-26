import { describe, expect, it } from 'vitest';
import {
  bisectSteps,
  checkK8sRbac,
  computeDora,
  evaluateLayerCache,
  parseOctalMode,
  runAnsiblePlaybook,
  schedulePod,
  stepSystemd,
} from '../devops-sim-engines';

describe('Step 13 DevOps, Linux, K8s, Ansible & DORA simulation engines', () => {
  it('parses POSIX octal permissions and flags world-writable risks', () => {
    expect(parseOctalMode('755')).toEqual({ valid: true, rwx: 'rwxr-xr-x', warnings: [] });
    expect(parseOctalMode('777').warnings.length).toBeGreaterThanOrEqual(2);
    expect(parseOctalMode('999').valid).toBe(false);
    expect(stepSystemd('inactive', 'start')).toBe('active');
    expect(stepSystemd('active', 'crash')).toBe('failed');
  });

  it('invalidates all downstream Docker layers after the first changed layer', () => {
    const res = evaluateLayerCache([
      { name: 'base', changed: false },
      { name: 'npm-ci', changed: true },
      { name: 'copy-src', changed: false },
    ]);
    expect(res.map((r) => r.status)).toEqual(['HIT', 'REBUILD', 'REBUILD']);
  });

  it('schedules Kubernetes pods respecting requests and taints and enforces RBAC', () => {
    const nodes = [
      { id: 'gpu-1', freeCpuM: 4000, freeMemMi: 8192, taints: ['gpu=true'] },
      { id: 'cpu-1', freeCpuM: 500, freeMemMi: 1024, taints: [] },
    ];
    expect(schedulePod(nodes, 400, 512).nodeId).toBe('cpu-1');
    expect(schedulePod(nodes, 1000, 2048).status).toBe('Pending');
    expect(schedulePod(nodes, 1000, 2048, ['gpu=true']).nodeId).toBe('gpu-1');
    expect(checkK8sRbac([{ verbs: ['get', 'list'], resources: ['pods'] }], 'delete', 'pods')).toBe(false);
    expect(checkK8sRbac([{ verbs: ['get'], resources: ['pods'] }], 'get', 'pods')).toBe(true);
  });

  it('keeps Ansible playbooks idempotent on second run and computes bisect/DORA', () => {
    const first = runAnsiblePlaybook({}, { nginx: 'installed', ufw: 'enabled' });
    const second = runAnsiblePlaybook(first.nextState, { nginx: 'installed', ufw: 'enabled' });
    expect(first.changedCount).toBe(2);
    expect(second.changedCount).toBe(0);
    expect(bisectSteps(1024)).toBe(10);

    const dora = computeDora({ deploys: 10, failedDeploys: 1, weeks: 2, leadTimeHrs: [2, 4, 8], restoreMinutes: [20, 40] });
    expect(dora.deploysPerWeek).toBe(5);
    expect(dora.changeFailureRatePct).toBe(10);
    expect(dora.medianLeadTimeHrs).toBe(4);
    expect(dora.mttrMinutes).toBe(30);
  });
});
