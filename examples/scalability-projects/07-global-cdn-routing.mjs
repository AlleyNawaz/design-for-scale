export function createOriginShield(originFetch) {
  const inflight = new Map();
  const shield = new Map();
  return async (key) => {
    if (shield.has(key)) return { from: 'shield', data: shield.get(key) };
    if (inflight.has(key)) return { from: 'coalesced', data: await inflight.get(key) };
    const p = Promise.resolve().then(() => originFetch(key)).then((data) => {
      shield.set(key, data);
      return data;
    }).finally(() => inflight.delete(key));
    inflight.set(key, p);
    return { from: 'origin', data: await p };
  };
}
