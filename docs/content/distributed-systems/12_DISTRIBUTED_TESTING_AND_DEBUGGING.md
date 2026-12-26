# 12. Distributed Systems Testing and Debugging

Mapped canonical lesson: `CRS-28` / `LES-113` + Step 10 test suites.
- Covers seeded deterministic simulation, property-based invariant checks (single leader per term, no lost acknowledged commits, fencing rejection), isolated fault injection (delay/drop/duplicate/reorder/clock skew), and Jepsen-style history reasoning.
- Verified project: `examples/ds-projects/06-fault-injection-harness.mjs` and QBank `ds-0012`.
- Safety rule: all fault injection runs strictly inside local isolated simulators, never against production infrastructure.
