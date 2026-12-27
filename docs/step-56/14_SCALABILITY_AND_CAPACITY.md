# Step 56 Backend Scalability and Capacity Engineering

## Module

The scalability module builds on Steps 38, 39, 42, and 51, and on LES-096, LES-097, and LES-098. It covers vertical scaling, horizontal scaling, stateless services, load balancing, reverse proxies, connection limits, database bottlenecks, read replicas, partitioning, sharding, queue-based load leveling, caching, autoscaling, capacity planning, resource limits, traffic spikes, admission control, and cost-performance trade-offs.

Extra API instances do not help if the database pool or a single primary is already saturated. Capacity exercises use stated assumptions. The route labels those numbers as estimates.

Example planning statement from the module: 200 requests per second, each needing 50 ms of instance time, is a Little's law planning input. Those numbers are assumptions. They are not measurements from this platform.

## Laboratories

- Horizontal scaling simulator: 300 teaching requests per second at 100 per instance need 3 instances.
- Rate limiter workbench and load shedding simulator show admission control.
- Backend system design workbench rejects sticky in-memory sessions for a scale sketch.

## Limits

The laboratories do not run a load test, start extra host processes, or measure production requests per second. The workbench capacity lab remains a separate educational estimator.
