# 23. Technical Accuracy Review

All 24 misconception guards enforced across `LES-119..121`, `messaging-sim-engines.ts`, lab caveats, `reference.ts`, and `de-0004..de-0011`:
- Queue vs retained event stream clearly distinguished.
- Kafka vs RabbitMQ vs Pulsar vs Redis Streams vs cloud managed services contrasted accurately.
- KRaft (3.3+/4.0) explicitly distinguished from legacy ZooKeeper.
- Extra consumers past partition count go idle; ordering scoped to single partition.
- Exactly-once boundaries clearly scoped; EOS does NOT magically cover external APIs.
- Event sourcing distinguished from logging; CQRS explicitly independent of Event Sourcing.
- Watermarks framed as heuristics, NOT strict zero-late-events guarantees.
- Simulated producer latency/throughput scores labeled explicitly as teaching heuristics, NOT benchmarks.
