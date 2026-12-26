export function runSpikeSimulation(arrivals, capacityPerTick, maxQueue) {
  let q = 0, shed = 0, maxSeen = 0;
  for (const a of arrivals) {
    q += a;
    const done = Math.min(q, capacityPerTick);
    q -= done;
    if (q > maxQueue) { shed += q - maxQueue; q = maxQueue; }
    if (q > maxSeen) maxSeen = q;
  }
  return { finalQueue: q, shed, maxSeen };
}
