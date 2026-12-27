# 04 Component Configuration

Configuration fields are defined in `src/domain/workbench/config.ts`.

Examples:

- Load balancer: strategy, health checks, timeout
- API gateway: authentication, rate limit, request validation
- Cache: capacity, TTL, eviction, assumed hit ratio
- Database: storage, read share, replication lag, index assumption, connection limit
- Queue: consumers, throughput, retention, retries, partitions, capacity
- Service: timeout, retry limit, circuit breaker

Each field explains its effect. Values outside the documented range fail validation.

Existing replica, latency, RPS, availability, and multi-AZ fields remain.

New nodes receive default config. Older saved nodes without config still load, and simulators fall back to documented defaults.
