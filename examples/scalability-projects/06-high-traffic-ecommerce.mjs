export function createCatalogReader({ l1, redis, db }) {
  return (sku) => {
    if (l1.has(sku)) return { tier: 'L1', value: l1.get(sku) };
    if (redis.has(sku)) {
      const v = redis.get(sku);
      l1.set(sku, v);
      return { tier: 'REDIS', value: v };
    }
    const v = db.get(sku);
    if (v !== undefined) { redis.set(sku, v); l1.set(sku, v); }
    return { tier: 'DB', value: v };
  };
}
