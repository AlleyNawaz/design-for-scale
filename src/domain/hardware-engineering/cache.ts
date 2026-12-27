/** Configurable educational cache. Addresses are byte addresses. */

import { HARDWARE_LIMITS, isPowerOfTwo } from './model';

export type CacheReplacement = 'lru' | 'fifo' | 'random';
export type CacheWritePolicy = 'write-through' | 'write-back';

export interface CacheConfig {
  capacityBytes: number;
  lineSize: number;
  associativity: number;
  replacement: CacheReplacement;
}

export interface CacheLine {
  valid: boolean;
  tag: number;
  dirty: boolean;
  insertedAt: number;
  lastUsed: number;
}

export interface CacheAccess {
  address: number;
  hit: boolean;
  setIndex: number;
  tag: number;
  evictedTag: number | null;
}

export interface CacheResult {
  ok: boolean;
  error: string | null;
  sets: number;
  lines: CacheLine[][];
  accesses: CacheAccess[];
  hits: number;
  misses: number;
  hitRate: number;
  missRate: number;
  evictions: number;
}

export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  capacityBytes: 64,
  lineSize: 16,
  associativity: 2,
  replacement: 'lru',
};

export const DEFAULT_CACHE_ADDRESSES = [0, 16, 32, 0, 48, 16, 64, 0];

export function validateCacheConfig(config: CacheConfig): string | null {
  if (!isPowerOfTwo(config.lineSize) || config.lineSize < 4) return 'Line size must be a power of two and at least 4 bytes.';
  if (!isPowerOfTwo(config.capacityBytes) || config.capacityBytes > HARDWARE_LIMITS.maxCacheCapacityBytes) {
    return 'Capacity must be a power of two and at most 256 bytes.';
  }
  if (config.capacityBytes % config.lineSize !== 0) return 'Capacity must be a multiple of the line size.';
  const lineCount = config.capacityBytes / config.lineSize;
  if (!Number.isInteger(config.associativity) || config.associativity < 1 || lineCount % config.associativity !== 0) {
    return 'Associativity must divide the number of lines.';
  }
  return null;
}

function emptyLine(): CacheLine {
  return { valid: false, tag: -1, dirty: false, insertedAt: 0, lastUsed: 0 };
}

function chooseVictim(lines: CacheLine[], policy: CacheReplacement, time: number): number {
  const invalid = lines.findIndex((line) => !line.valid);
  if (invalid >= 0) return invalid;
  if (policy === 'fifo') {
    return lines.reduce((best, line, index) => (line.insertedAt < lines[best].insertedAt ? index : best), 0);
  }
  if (policy === 'random') {
    return time % lines.length;
  }
  return lines.reduce((best, line, index) => (line.lastUsed < lines[best].lastUsed ? index : best), 0);
}

export function simulateCache(config: CacheConfig, addresses: number[]): CacheResult {
  const error = validateCacheConfig(config);
  if (error) {
    return { ok: false, error, sets: 0, lines: [], accesses: [], hits: 0, misses: 0, hitRate: 0, missRate: 0, evictions: 0 };
  }
  if (addresses.length === 0 || addresses.length > HARDWARE_LIMITS.maxAccesses) {
    return { ok: false, error: 'Provide 1 to 32 addresses.', sets: 0, lines: [], accesses: [], hits: 0, misses: 0, hitRate: 0, missRate: 0, evictions: 0 };
  }
  if (addresses.some((address) => !Number.isInteger(address) || address < 0 || address > 1023)) {
    return { ok: false, error: 'Addresses must be integers from 0 through 1023.', sets: 0, lines: [], accesses: [], hits: 0, misses: 0, hitRate: 0, missRate: 0, evictions: 0 };
  }

  const lineCount = config.capacityBytes / config.lineSize;
  const sets = lineCount / config.associativity;
  const lines = Array.from({ length: sets }, () => Array.from({ length: config.associativity }, emptyLine));
  const accesses: CacheAccess[] = [];
  let hits = 0;
  let misses = 0;
  let evictions = 0;

  addresses.forEach((address, time) => {
    const block = Math.floor(address / config.lineSize);
    const setIndex = block % sets;
    const tag = Math.floor(block / sets);
    const set = lines[setIndex];
    const hitIndex = set.findIndex((line) => line.valid && line.tag === tag);
    if (hitIndex >= 0) {
      hits += 1;
      set[hitIndex].lastUsed = time;
      accesses.push({ address, hit: true, setIndex, tag, evictedTag: null });
      return;
    }
    misses += 1;
    const victim = chooseVictim(set, config.replacement, time);
    const evictedTag = set[victim].valid ? set[victim].tag : null;
    if (evictedTag !== null) evictions += 1;
    set[victim] = { valid: true, tag, dirty: false, insertedAt: time, lastUsed: time };
    accesses.push({ address, hit: false, setIndex, tag, evictedTag });
  });

  const total = hits + misses;
  return {
    ok: true,
    error: null,
    sets,
    lines,
    accesses,
    hits,
    misses,
    hitRate: Number((hits / total).toFixed(3)),
    missRate: Number((misses / total).toFixed(3)),
    evictions,
  };
}

export function parseCacheAddresses(raw: string): { ok: boolean; addresses: number[]; error: string | null } {
  const parts = raw.split(/[,\s]+/).map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0 || parts.length > HARDWARE_LIMITS.maxAccesses) {
    return { ok: false, addresses: [], error: 'Provide 1 to 32 addresses.' };
  }
  const addresses: number[] = [];
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return { ok: false, addresses: [], error: 'Addresses must be whole numbers.' };
    addresses.push(Number(part));
  }
  return { ok: true, addresses, error: null };
}

export function mappingName(associativity: number, lineCount: number): 'direct-mapped' | 'fully-associative' | 'set-associative' {
  if (associativity === 1) return 'direct-mapped';
  if (associativity === lineCount) return 'fully-associative';
  return 'set-associative';
}
