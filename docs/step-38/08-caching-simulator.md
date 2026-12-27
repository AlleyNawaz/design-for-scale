# 08 Caching Simulator

`simulateCache` models cache-aside, write-through, write-back, and read-through with a deterministic workload.

The Simulate Cache panel lets learners change capacity and TTL. The current panel run uses cache-aside, LRU, a hot key, and stampede. Pattern, eviction, and penetration remain available in the domain model.

The lab reports hits, misses, database reads, evictions, stampede loads, and average latency.

Consistency notes explain the trade-off of each write pattern.

The existing caching lab remains available as a related reference. Neither lab talks to Redis.
