export function promoteMedallion(batch) {
  const silver = batch.filter((r) => r.id && r.valid);
  const gold = silver.reduce((sum, r) => sum + (r.amount ?? 0), 0);
  return { bronzeCount: batch.length, silverCount: silver.length, goldTotal: gold };
}
