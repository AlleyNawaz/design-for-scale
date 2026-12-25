import crypto from 'node:crypto';

export function hashShard(key, count) {
  return crypto.createHash('sha256').update(String(key)).digest().readUInt32BE(0) % count;
}

export function rangeShard(numKey, boundaries) {
  for (let i = 0; i < boundaries.length; i++) {
    if (numKey < boundaries[i]) return i;
  }
  return boundaries.length;
}
