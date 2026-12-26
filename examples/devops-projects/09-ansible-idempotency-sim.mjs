// Project 09: Idempotent Ansible Config Reconciler
export function applyAnsibleTasks(host, tasks) {
  const next = { ...host };
  let changed = 0;
  for (const [k, v] of Object.entries(tasks)) {
    if (next[k] !== v) {
      next[k] = v;
      changed += 1;
    }
  }
  return { state: next, changed };
}
