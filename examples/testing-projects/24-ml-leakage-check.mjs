export function hasSplitOverlap(trainIds, testIds) { const t = new Set(trainIds); return testIds.some((id) => t.has(id)); }
