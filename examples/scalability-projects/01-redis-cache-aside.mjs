export function createCacheAside({ cache, db, ttlMs = 5000, now = () => Date.now() }) {
  return {
    get(key) {
      try {
        const hit = cache.get(key);
        if (hit && hit.expiresAt > now()) return { source: 'cache', value: hit.value };
      } catch {
        // graceful degrade to DB when cache fails
      }
      const value = db.get(key);
      if (value !== undefined) {
        try { cache.set(key, { value, expiresAt: now() + ttlMs }); } catch { /* ignore cache write err */ }
      }
      return { source: 'db', value };
    },
    update(key, value) {
      db.set(key, value);
      try { cache.delete(key); } catch { /* ignore */ }
    },
  };
}
