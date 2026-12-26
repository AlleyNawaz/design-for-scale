export function mutationScore(killed, survived) { return Number(((killed / Math.max(1, killed + survived)) * 100).toFixed(1)); }
