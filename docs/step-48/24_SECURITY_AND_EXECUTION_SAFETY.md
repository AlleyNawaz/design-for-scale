# Security and Execution Safety

- Learner code is not executed on the host.
- The complexity analyzer accepts only documented snippet ids.
- No filesystem, environment, or shell access is offered to laboratories.
- No sandbox is claimed.
- Inputs are validated and bounded: arrays 24, graphs 10 nodes, strings 48, hash capacity 16, tree keys 16, DP dimension 12.
- Randomized laboratories use a documented seed.
- Dijkstra refuses negative weights.
- Simulations are labeled as educational `dfs-algo-v1` models.
- Studio starters do not eval learner source.

Educational simulations remain deterministic for a given input and seed.
