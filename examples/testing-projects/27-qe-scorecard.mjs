export function escapeRatePct(prodBugs, totalBugs) { return totalBugs ? Number(((prodBugs / totalBugs) * 100).toFixed(1)) : 0; }
