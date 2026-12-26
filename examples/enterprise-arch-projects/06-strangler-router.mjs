export function evaluateStranglerStep({ parityPct, errorRatePct, currentPct, stepPct = 20 }) {
  if (errorRatePct > 1.0 || parityPct < 99.5) {
    return { action: 'rollback', nextPct: 0, reason: 'Parity or error threshold breached' };
  }
  const nextPct = Math.min(100, currentPct + stepPct);
  return { action: nextPct === 100 ? 'complete' : 'advance', nextPct, reason: 'Thresholds healthy' };
}
