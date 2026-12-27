# Caching and Performance

## Teaching

The caching module covers buffer-pool caching, application caches, cache-aside, read-through, write-through, write-back, TTL, invalidation, stampede, penetration, avalanche, hot keys, Redis persistence choices, N plus 1 queries, OFFSET cost, batching, and slow-query analysis.

## Reuse

The Learn section links the existing `stampede-cdn-lab`. Step 46 did not add a second cache simulator.

Diagnosis exercises include N plus 1 queries and pool exhaustion.

## Limits

There is no new Redis integration laboratory. Cache consistency is explained, not measured against a live cache.
