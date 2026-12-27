export type CachePattern = 'cache_aside' | 'write_through' | 'write_back' | 'read_through';
export type EvictionPolicy = 'lru' | 'lfu' | 'fifo';

export interface CacheSimInput {
  capacity: number;
  ttlSec: number;
  eviction: EvictionPolicy;
  pattern: CachePattern;
  hitRatioHint?: number;
  requests: Array<{ key: string; write?: boolean; atSec: number }>;
  stampede?: boolean;
  hotKey?: string;
  missPenetration?: boolean;
}

export interface CacheSimResult {
  hits: number;
  misses: number;
  dbReads: number;
  dbWrites: number;
  evictions: number;
  staleReads: number;
  stampedeLoads: number;
  avgLatencyMs: number;
  events: Array<{ atSec: number; key: string; result: string }>;
  consistency: string;
  assumptions: string[];
}

interface Entry {
  value: string;
  expiresAt: number;
  insertedAt: number;
  lastUsed: number;
  freq: number;
  dirty?: boolean;
}

export function deterministicWorkload(count: number, keySpace: number, writeEvery = 7): CacheSimInput['requests'] {
  return Array.from({ length: count }, (_, i) => ({
    key: `k${(i * 3) % keySpace}`,
    write: i % writeEvery === 0,
    atSec: i,
  }));
}

function evict(cache: Map<string, Entry>, policy: EvictionPolicy): string | undefined {
  let victim: string | undefined;
  let best = Number.POSITIVE_INFINITY;
  for (const [key, entry] of cache) {
    const score =
      policy === 'lru' ? entry.lastUsed : policy === 'lfu' ? entry.freq : entry.insertedAt;
    if (score < best || (score === best && key < (victim ?? key))) {
      best = score;
      victim = key;
    }
  }
  if (victim) cache.delete(victim);
  return victim;
}

export function simulateCache(input: CacheSimInput): CacheSimResult {
  const cache = new Map<string, Entry>();
  const db = new Map<string, string>();
  let hits = 0;
  let misses = 0;
  let dbReads = 0;
  let dbWrites = 0;
  let evictions = 0;
  let staleReads = 0;
  let stampedeLoads = 0;
  let latency = 0;
  const events: CacheSimResult['events'] = [];

  for (const req of input.requests) {
    const now = req.atSec;
    const existing = cache.get(req.key);
    if (existing && existing.expiresAt <= now) {
      cache.delete(req.key);
    }
    const live = cache.get(req.key);

    if (req.write) {
      db.set(req.key, `v-${req.key}-${now}`);
      dbWrites += 1;
      if (input.pattern === 'write_through') {
        cache.set(req.key, {
          value: db.get(req.key)!,
          expiresAt: now + input.ttlSec,
          insertedAt: now,
          lastUsed: now,
          freq: 1,
        });
        latency += 12;
        events.push({ atSec: now, key: req.key, result: 'write-through' });
      } else if (input.pattern === 'write_back') {
        cache.set(req.key, {
          value: `v-${req.key}-${now}`,
          expiresAt: now + input.ttlSec,
          insertedAt: now,
          lastUsed: now,
          freq: 1,
          dirty: true,
        });
        latency += 2;
        events.push({ atSec: now, key: req.key, result: 'write-back-dirty' });
      } else {
        cache.delete(req.key);
        latency += 12;
        events.push({ atSec: now, key: req.key, result: 'write-invalidate' });
      }
    } else if (live) {
      hits += 1;
      live.lastUsed = now;
      live.freq += 1;
      latency += 2;
      events.push({ atSec: now, key: req.key, result: 'hit' });
    } else {
      misses += 1;
      const missing = input.missPenetration && !db.has(req.key) && req.key.startsWith('missing');
      dbReads += 1;
      if (input.stampede && input.hotKey === req.key) {
        stampedeLoads += 3;
        dbReads += 3;
      }
      if (!missing) {
        if (!db.has(req.key)) db.set(req.key, `v-${req.key}`);
        cache.set(req.key, {
          value: db.get(req.key)!,
          expiresAt: now + input.ttlSec,
          insertedAt: now,
          lastUsed: now,
          freq: 1,
        });
      }
      latency += 14;
      events.push({ atSec: now, key: req.key, result: missing ? 'penetration-miss' : 'miss' });
    }

    while (cache.size > input.capacity) {
      evict(cache, input.eviction);
      evictions += 1;
    }
  }

  if (input.pattern === 'write_back') {
    for (const entry of cache.values()) {
      if (entry.dirty) staleReads += 1;
    }
  }

  const consistency =
    input.pattern === 'write_through'
      ? 'Write-through keeps cache and store aligned after each write, at the cost of write latency.'
      : input.pattern === 'write_back'
        ? 'Write-back is fast, but a crash before flush can lose acknowledged writes.'
        : input.pattern === 'read_through'
          ? 'Read-through loads on miss through the cache layer. Invalidation still decides freshness.'
          : 'Cache-aside lets the application load on miss and invalidate on write. Stale windows exist until TTL or invalidation.';

  return {
    hits,
    misses,
    dbReads,
    dbWrites,
    evictions,
    staleReads,
    stampedeLoads,
    avgLatencyMs: input.requests.length ? Number((latency / input.requests.length).toFixed(2)) : 0,
    events,
    consistency,
    assumptions: [
      'The workload is deterministic and local. It does not talk to Redis or a real database.',
      'Hit ratio hints are educational assumptions when a full key trace is not supplied.',
      'A stampede is modeled as extra origin loads for one hot key after expiry.',
    ],
  };
}
