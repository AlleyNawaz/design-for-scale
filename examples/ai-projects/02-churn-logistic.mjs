export function churnProb(z) { return Number((1 / (1 + Math.exp(-z))).toFixed(4)); }
export function classifyChurn(p, threshold = 0.5) { return p >= threshold ? 1 : 0; }
