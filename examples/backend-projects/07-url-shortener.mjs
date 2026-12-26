const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function toBase62(num) {
  let n = num, out = '';
  do { out = ALPHABET[n % 62] + out; n = Math.floor(n / 62); } while (n > 0);
  return out;
}

export function createUrlShortener(now = () => Date.now()) {
  let seq = 10000;
  const db = new Map();
  const cache = new Map();
  return {
    shorten(rawUrl, ttlMs = 60_000) {
      let u;
      try { u = new URL(rawUrl); } catch { return { ok: false, error: 'invalid_url' }; }
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return { ok: false, error: 'unsafe_scheme' };
      const code = toBase62(++seq);
      db.set(code, { url: u.href, expiresAt: now() + ttlMs, clicks: 0 });
      return { ok: true, code };
    },
    resolve(code) {
      const rec = cache.get(code) ?? db.get(code);
      if (!rec) return { ok: false, status: 404 };
      if (now() > rec.expiresAt) return { ok: false, status: 410 };
      rec.clicks++;
      cache.set(code, rec);
      return { ok: true, status: 302, location: rec.url, clicks: rec.clicks };
    },
  };
}
