// Project 09: Cloud CI/CD Canary Auto-Rollback Gate
export function evaluateCanaryGate({ errorRatePct, p99Ms, maxErrPct = 1.0, maxP99Ms = 500 }) {
  if (errorRatePct > maxErrPct) return { action: 'rollback', reason: 'error_rate_breach' };
  if (p99Ms > maxP99Ms) return { action: 'rollback', reason: 'latency_breach' };
  return { action: 'promote', reason: 'slo_healthy' };
}
