# 12 Production Extensions

- Date: 2026-12-26

Extensions are optional. Each one states when it is useful and what operational cost it adds.

Examples:

- URL shortener read cache: second copy can go stale
- Rate limiter 429 headers: wrong retry hints can cause stampedes
- Job backoff: delays recovery of a brief blip
- Gateway timeout: short timeouts can fail slow healthy calls
- Replica failover: promoting a lagging follower can lose writes

Beginner projects do not require these extensions.
