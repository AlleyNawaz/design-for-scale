# Production Data Structures

The production module connects algorithmic structures to indexes, caches, rate limits, and routing. It reuses existing lessons and laboratories instead of republishing them.

## Reused systems

- Existing LRU Studio project `stu-lru-cache` is not republished.
- Existing hash lab `dsa-hashing` remains available.
- Step 46 B+ tree laboratory remains the database-index companion.
- Existing consistent-hashing and rate-limiter laboratories remain available.

## New projects

- Sliding-window rate limiter, distinct from the existing token-bucket project
- LFU cache `stu-algo-lfu-cache`
- Consistent hashing ring
- Streaming frequency estimator
- Spatial search
- Index choice between B-tree and hash from query shape

## Documented product facts

PostgreSQL documentation says `CREATE INDEX` creates a B-tree by default, that B-trees handle equality and range comparisons on sortable data, and that hash indexes handle equality only. Redis documentation says LRU eviction is approximated by sampling keys, and that LFU uses a Morris counter and decay.

This app does not run PostgreSQL or Redis.

## Limits

Production structures are taught through notes, sourced cases, and Studio briefs. The teaching hash and B-tree are not those products.
