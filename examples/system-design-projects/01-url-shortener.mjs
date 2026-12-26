const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function encodeBase62(num) {
  if (num < 0 || !Number.isInteger(num)) throw new Error('Expected non-negative integer');
  if (num === 0) return '0';
  let n = num;
  let out = '';
  while (n > 0) {
    out = ALPHABET[n % 62] + out;
    n = Math.floor(n / 62);
  }
  return out;
}

export function createUrlShortener() {
  let seq = 10000;
  const map = new Map();
  return {
    shorten(longUrl) {
      if (!/^https?:\/\//i.test(longUrl)) throw new Error('Unsafe URL scheme');
      const code = encodeBase62(seq++);
      map.set(code, longUrl);
      return code;
    },
    resolve(code) {
      return map.get(code) ?? null;
    },
  };
}
