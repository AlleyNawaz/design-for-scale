export function hybridRrf(listA, listB, k = 60) {
  const ids = new Set([...listA, ...listB]);
  return [...ids].map((id) => {
    const ia = listA.indexOf(id); const ib = listB.indexOf(id);
    const score = (ia >= 0 ? 1 / (k + ia + 1) : 0) + (ib >= 0 ? 1 / (k + ib + 1) : 0);
    return { id, score: Number(score.toFixed(5)) };
  }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
