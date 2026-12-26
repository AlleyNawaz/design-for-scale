# 09 Interactive Simulations

- **Date:** 2026-12-26

## Audit

Existing labs already cover load balancing, caching, replication, hashing, queues, rate limiting, and related topics. Step 30 did not replace those labs.

## Caching lab improvement

The caching lab now:

- stores a TTL expiry tick on each entry
- expires keys when time is advanced
- refreshes TTL on a hit
- reports expiration counts
- resets to the starting cache: `home`, `user:42`, and `feed:top`
- states that TTL uses lab ticks and is not a Redis replica

A jsdom test advances time twice, observes expiration, resets, and checks that `home` returns.

## Other simulations

Replication, partitioning, rate limiting, and the broader lab catalog were left in place. The Step 30 audit still applies: some named system-design catalog simulations use simplified or generic engines. Those were not rewritten in this step.

## Educational limit

These labs are deterministic teaching models. They are not production distributed systems.
