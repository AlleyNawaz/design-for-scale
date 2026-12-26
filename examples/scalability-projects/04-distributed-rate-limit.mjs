export function createFixedWindow(limit, windowMs) {
  const buckets = new Map();
  return (key, nowMs) => {
    const win = Math.floor(nowMs / windowMs);
    const k = `${key}:${win}`;
    const next = (buckets.get(k) ?? 0) + 1;
    buckets.set(k, next);
    return next <= limit;
  };
}

export function createTokenBucket(capacity, refillPerSec) {
  const state = new Map();
  return (key, nowMs) => {
    const cur = state.get(key) ?? { tokens: capacity, last: nowMs };
    const tokens = Math.min(capacity, cur.tokens + Math.max(0, (nowMs - cur.last) / 1000) * refillPerSec);
    if (tokens < 1) { state.set(key, { tokens, last: nowMs }); return false; }
    state.set(key, { tokens: tokens - 1, last: nowMs });
    return true;
  };
}
