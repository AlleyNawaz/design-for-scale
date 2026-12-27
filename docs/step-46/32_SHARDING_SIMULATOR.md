# Sharding Simulator

The Sharding section routes `user-1` through `user-24`.

Learners can change shard count and choose hash or range routing. The UI reports per-shard counts and a hot shard when the teaching threshold is exceeded.

Hash routing is FNV-1a modulo shard count. The UI states that rebalance to one more shard moves a deterministic subset of keys.

Consistent hashing and rebalance move counts are implemented in the engine and tested. They are not separate controls on this screen.
