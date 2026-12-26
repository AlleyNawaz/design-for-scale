export function minimizeRecord(raw, allowedFields, ttlMs, nowMs) {
  if (nowMs - raw.createdAtMs > ttlMs) return null;
  const out = {};
  for (const key of allowedFields) {
    if (Object.hasOwn(raw, key)) out[key] = raw[key];
  }
  return out;
}
