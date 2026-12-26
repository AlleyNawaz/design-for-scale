export function activeUtilization(slots, total) { return Number((slots / Math.max(1, total)).toFixed(2)); }
