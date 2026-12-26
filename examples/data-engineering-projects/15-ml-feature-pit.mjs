export function asOfJoin(labelTs, featureHistory) {
  const eligible = featureHistory.filter((f) => f.ts <= labelTs).sort((a, b) => b.ts - a.ts);
  return eligible[0] ?? null;
}
