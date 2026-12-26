export function summarizeRed(samples) {
  const errs = samples.filter((s) => s.status >= 500).length;
  const durs = samples.map((s) => s.ms).sort((a, b) => a - b);
  const p95 = durs.length ? durs[Math.min(durs.length - 1, Math.ceil(0.95 * durs.length) - 1)] : 0;
  return { count: samples.length, errorPct: samples.length ? Number(((errs / samples.length) * 100).toFixed(2)) : 0, p95Ms: p95 };
}
