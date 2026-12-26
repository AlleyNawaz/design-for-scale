export function applyEventsOnce(events) { const seen = new Set(); let sum = 0; for (const e of events) { if (seen.has(e.id)) continue; seen.add(e.id); sum += e.amt; } return sum; }
