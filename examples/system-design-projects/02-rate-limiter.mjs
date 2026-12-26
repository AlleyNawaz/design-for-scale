export function createTokenBucket({ capacity, refillPerSec, nowFn = () => Date.now() }) {
  const buckets = new Map();
  return {
    allow(key, cost = 1) {
      const now = nowFn();
      const b = buckets.get(key) ?? { tokens: capacity, lastMs: now };
      const elapsedSec = Math.max(0, (now - b.lastMs) / 1000);
      b.tokens = Math.min(capacity, b.tokens + elapsedSec * refillPerSec);
      b.lastMs = now;
      if (b.tokens >= cost) {
        b.tokens -= cost;
        buckets.set(key, b);
        return { allowed: true, remaining: Math.floor(b.tokens) };
      }
      buckets.set(key, b);
      return { allowed: false, remaining: 0 };
    },
  };
}
