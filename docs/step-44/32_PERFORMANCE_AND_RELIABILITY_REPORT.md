# Performance and Reliability Report

The networking route is lazy loaded. The production chunk `networking-engineering-view` built at 63.33 kB, gzip 20.08 kB. The main `index` chunk built at 826.06 kB, gzip 240.23 kB.

Simulations are synchronous and deterministic. They do not poll the network or animate a large topology. Subnet division is capped at 8 extra prefix bits so the lab cannot expand into an unbounded list.

Learner progress is stored in `dfs-networking-engineering-v1`. Error-boundary reset clears that key. Published lesson progress remains in `dfs-learning-v2`.

No production latency or capacity measurement was performed. Build size is a local artifact measurement, not a user-facing performance claim.
