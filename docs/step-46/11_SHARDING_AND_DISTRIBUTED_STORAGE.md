# Sharding and Distributed Storage

## Teaching

The sharding module covers horizontal and vertical partitioning, range, hash, directory, and consistent-hash routing, shard keys, hot partitions, skew, cross-shard queries and transactions, rebalancing, and the advice to exhaust indexes, pooling, and replicas before sharding.

## Simulator

Keys are deterministic: `user-1` through `user-24`.

- Hash routing uses FNV-1a modulo shard count
- Range routing splits the sample keys across sorted boundaries
- A shard is marked hot when its count exceeds 1.8 times the average
- `rebalanceMoves` counts keys whose hash shard changes when the shard count changes
- Consistent hashing uses 8 virtual nodes per shard

The UI lets the learner change shard count and switch hash or range routing. It reports counts, the hot shard, and that hash rebalance to one more shard moves a deterministic subset of keys.

Engine tests check deterministic hash routing, a 24-key distribution, a hot shard from repeated `user-1`, modulo rebalance movement, and that consistent-hash movement is less than the full key set when one shard is added.

## Limits

The UI does not let the learner type a custom shard key or edit the consistent-hash ring. Consistent hashing is implemented and tested in the engine, and taught in `LES-090`. The existing `storage-sharding-lab` remains linked.
