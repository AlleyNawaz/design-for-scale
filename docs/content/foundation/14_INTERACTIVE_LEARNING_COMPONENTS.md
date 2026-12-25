# 14. Interactive Learning Components Report

Project: Design for Scale
Phase: Step 05

## Existing Shipped Browser Simulation Labs (12 in `src/components/labs/`)
- `cpu-architecture-lab.tsx` (Binary/Hex/Two's Complement + CPU instruction cycle) -> `LES-002`, `LES-007`
- `os-scheduling-lab.tsx` (Round Robin/FIFO, race interleaving, deadlock cycle) -> `LES-036`, `LES-037`, `LES-038`
- `dsa-hashing-lab.tsx` (Hash collisions/load factor, binary search) -> `LES-027`, `LES-028`
- `btree-acid-lab.tsx` (B+Tree vs LSM, ACID anomalies) -> `LES-060`, `LES-061`, `LES-062`
- `cidr-tcp-lab.tsx` (CIDR subnetting + TCP handshake) -> `LES-068`, `LES-070`
- `networking-lab.tsx` (DNS, TLS 1.3, HTTP lifecycle) -> `LES-069`, `LES-072`
- `load-balancing-lab.tsx` (Round Robin, Least Conn, health drains) -> `LES-074`
- `caching-lab.tsx` (LRU/LFU, stampede coalescing) -> `LES-080`
- `rate-limiter-lab.tsx` (Token bucket, circuit breaker) -> `LES-086`, `LES-095`
- `consistent-hashing-lab.tsx` (Hash ring + vnodes) -> `LES-090`
- `quorum-cap-lab.tsx` (R/W/N quorum + partitions) -> `LES-088`, `LES-089`
- `message-queue-lab.tsx` (Partitions, consumer groups, retries, DLQ) -> `LES-119`, `LES-120`

## Embedded Lesson Interactions (60 Published v2 Lessons)
- **61 Safe Structured Diagrams** (`StructuredDiagram`, semantic React JSX + `overflow-x-auto`, zero XSS surface)
- **60 Interactive Hands-On Exercises** (progressive hints, evaluation criteria, worked solutions, persistent completion toggles)
- **122 Graded Quiz Questions** (option-level feedback + exact rationale + persisted best score)

**Safety note:** Browser simulations are educational state models, never live production clusters or untrusted server-side code execution sandboxes.
