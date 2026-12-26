# 03. Time, Ordering and Causality

Mapped canonical lesson: `CRS-22` / `LES-091` (`src/data/lessons-v2/shards/distributed-consensus.ts`).
- Covers physical clock skew/drift, NTP limits, happened-before ordering, scalar Lamport timestamps (one-way implication only), Vector Clocks (exact concurrency detection), and Hybrid Logical Clocks (HLC).
- Paired interactive lab: `ds-clocks` and QBank `ds-0006`.
- Pure tested math: `lamportTick`, `lamportReceive`, `vectorTick`, `vectorReceive`, `compareVectorClocks` in `src/domain/ds-sim-engines.ts`.
