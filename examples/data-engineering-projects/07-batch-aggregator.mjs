export function mapCombineReduce(partitions) {
  const totals = new Map();
  for (const part of partitions) {
    const local = new Map();
    for (const [k, v] of part) local.set(k, (local.get(k) ?? 0) + v);
    for (const [k, v] of local) totals.set(k, (totals.get(k) ?? 0) + v);
  }
  return Object.fromEntries(totals);
}
