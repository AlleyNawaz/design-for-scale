export function booleanMerge(a, b, op = 'AND') {
  const setB = new Set(b);
  if (op === 'AND') return a.filter((id) => setB.has(id));
  if (op === 'OR') return [...new Set([...a, ...b])].sort((x, y) => x - y);
  return a.filter((id) => !setB.has(id));
}
