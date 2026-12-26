// Project 04: Distributed Event Pipeline (Filter -> Map -> Aggregate)
export function runEventPipeline(events) {
  const counts = {};
  for (const e of events) {
    if (!e.valid) continue;
    const key = e.category.toLowerCase();
    counts[key] = (counts[key] ?? 0) + e.amount;
  }
  return counts;
}
