// Runnable sample utilities for Step 24 code review, open-source, and architecture labs.

export function paginateItems(items, page, pageSize) {
  if (!Array.isArray(items) || pageSize <= 0) return [];
  const safePage = Math.max(1, Math.floor(page));
  const start = (safePage - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function detectDependencyCycle(graph) {
  const state = new Map(); // 0=visiting, 1=visited
  const hasCycle = (node) => {
    const cur = state.get(node);
    if (cur === 0) return true;
    if (cur === 1) return false;
    state.set(node, 0);
    for (const next of graph[node] || []) {
      if (hasCycle(next)) return true;
    }
    state.set(node, 1);
    return false;
  };
  return Object.keys(graph).some((k) => hasCycle(k));
}

export function classifyReviewFindings(diffLines) {
  const findings = [];
  for (const line of diffLines) {
    if (/SELECT\s+\*\s+FROM.*\+/.test(line) || /\$\{.*\}/.test(line) && /SELECT\s+/i.test(line)) {
      findings.push({ severity: 'blocking', issue: 'Possible SQL injection via string interpolation' });
    }
    if (/TODO:\s*auth/i.test(line) || /skipAuth\s*=\s*true/i.test(line)) {
      findings.push({ severity: 'blocking', issue: 'Missing or bypassed authorization check' });
    }
    if (/console\.log\(/i.test(line)) {
      findings.push({ severity: 'suggestion', issue: 'Replace debug console.log with structured logger' });
    }
  }
  return findings;
}

export function isSafeBranchOperation(op) {
  const destructiveShared = ['force-push-main', 'reset-hard-shared', 'rebase-shared'];
  return !destructiveShared.includes(op);
}
