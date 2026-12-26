export function chronologicalSplit(series, ratio = 0.8) { const cut = Math.floor(series.length * ratio); return { train: series.slice(0, cut), test: series.slice(cut) }; }
