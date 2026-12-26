export function computePsi(expPct, actPct) { return Number(expPct.reduce((s, e, i) => s + (actPct[i] - e) * Math.log(Math.max(1e-4, actPct[i]) / Math.max(1e-4, e)), 0).toFixed(4)); }
