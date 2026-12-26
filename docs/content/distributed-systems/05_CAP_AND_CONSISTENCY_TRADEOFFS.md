# 05. CAP Theorem and Consistency Trade-Offs

Mapped canonical lesson: `CRS-21` / `LES-089`.
- Explicitly rejects the simplistic "permanently pick 2 of 3" slogan: partitions are inevitable, so CAP applies during partitions (CP vs AP), while PACELC adds normal-operation Latency vs Consistency trade-offs.
- Quorum math: `R + W > N` guarantees intersection; `W > N/2` avoids dual write quorums.
- Paired QBank: `ds-0001`, `ds-0007`. Pure helper: `analyzeQuorum` in `src/domain/ds-sim-engines.ts`.
