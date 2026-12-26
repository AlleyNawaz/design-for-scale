export function analyzeCapabilities(capabilities) {
  const byName = new Map();
  const gaps = [];
  for (const cap of capabilities) {
    const key = cap.name.trim().toLowerCase();
    const list = byName.get(key) ?? [];
    list.push(cap);
    byName.set(key, list);
    if (!cap.ownerApp) gaps.push(cap.name);
  }
  const duplicates = [...byName.entries()]
    .filter(([, list]) => new Set(list.map((c) => c.ownerApp).filter(Boolean)).size > 1)
    .map(([name, list]) => ({ name, apps: [...new Set(list.map((c) => c.ownerApp).filter(Boolean))] }));
  return { duplicates, gaps };
}
