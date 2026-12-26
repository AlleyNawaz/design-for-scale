export function estimateRps(vus, respMs, thinkSec) { return Number((vus / Math.max(0.05, respMs / 1000 + thinkSec)).toFixed(2)); }
