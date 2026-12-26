# Scalability & Performance Reference Projects (Step 09)

Eight zero-dependency ESM projects executed via `node --test examples/scalability-projects/scalability-projects.test.mjs`.

1. `01-redis-cache-aside.mjs`: Cache-aside with jittered TTL, graceful fallback on cache outage, and invalidation.
2. `02-lb-algorithms.mjs`: Round Robin, Weighted Round Robin, Least Connections, and Power of Two Choices.
3. `03-cdn-headers-cache-key.mjs`: Safe cache key builder + `Cache-Control` policy selector.
4. `04-distributed-rate-limit.mjs`: Fixed window vs Token Bucket vs Leaky Bucket comparison.
5. `05-optimize-slow-endpoint.mjs`: Measured live comparison turning O(n^2) join lookup into O(n) Map index.
6. `06-high-traffic-ecommerce.mjs`: CDN + L1 micro-cache + DB read replica + atomic primary write path.
7. `07-global-cdn-routing.mjs`: Origin-shield PoP miss collapsing + regional failover routing.
8. `08-traffic-spike-sim.mjs`: Bounded queue + load shedding + recovery simulator.
