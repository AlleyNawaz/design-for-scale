// Project 08: Real-Time Analytics Windowing with Watermarks
export function windowEvents(events, windowSec, watermarkSec, allowedLatenessSec = 0) {
  const buckets = {};
  const late = [];
  for (const e of events) {
    if (e.ts < watermarkSec - allowedLatenessSec) {
      late.push(e);
      continue;
    }
    const start = Math.floor(e.ts / windowSec) * windowSec;
    const key = `${start}-${start + windowSec}`;
    buckets[key] = (buckets[key] ?? 0) + e.amount;
  }
  return { buckets, lateCount: late.length };
}
