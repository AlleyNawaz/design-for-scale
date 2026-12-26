# 01. Distributed Systems Programme Overview

Project: Design for Scale
Phase: Step 10 (Distributed Systems Engineering, Consistency, Consensus and Fault Tolerance)

## 1. Canonical Reuse Decision (`ADR-020`)
Rather than duplicating existing Step 03 approved courses or inventing conflicting `LES-161+` IDs, Step 10 reuses and deeply extends the existing architecture:
- **`CRS-21` (`LES-087..090`, published):** Partial failures, timeouts/retries/idempotency, replication & quorums, CAP/PACELC, consistent hashing & vnodes.
- **`CRS-22` (`LES-091..095`, published):** Physical skew, Lamport/Vector/HLC clocks, Raft/Paxos/leader election, locks/leases/fencing tokens, 2PC/Sagas/Outbox/CDC, circuit breakers/bulkheads/backpressure.
- **Cross-domain pillars reused:** `CRS-14` (`LES-061..063`), `CRS-17` (`LES-074..075`), `CRS-19` (`LES-080`), `CRS-23` (`LES-096..098`), `CRS-25` (`LES-104`), `CRS-28` (`LES-110..113`).
- **Existing interactive labs reused:** `quorum-cap`, `consistent-hashing`, `message-queue`, `rate-limiter`, `capacity-tail-lab`, `stampede-cdn-lab`.

## 2. 12-Course Syllabus Mapping
| Requested Course | Primary Repository Mapping |
| --- | --- |
| 01. Distributed Systems Foundations | `CRS-21` `LES-087` + `ds-0005`, `ds-0011` |
| 02. Time, Ordering and Causality | `CRS-22` `LES-091` + `ds-clocks` lab + `ds-0006` |
| 03. Replication and Consistency Models | `CRS-21` `LES-088..089` + `ds-partition-replication` lab |
| 04. CAP Theorem and Consistency Trade-offs | `CRS-21` `LES-089` + `quorum-cap` lab + `ds-0001`, `ds-0007` |
| 05. Consensus Algorithms and Leader Election | `CRS-22` `LES-092` + `ds-raft-election` lab + `02-simplified-raft-cluster` + `ds-0008` |
| 06. Distributed Coordination and Membership | `CRS-22` `LES-093` + `ds-lock-fencing` lab + `05-distributed-lock-service` + `ds-0003` |
| 07. Distributed Transactions and Atomic Commit | `CRS-22` `LES-094` + `ds-2pc-saga` lab + `04-idempotent-payment-workflow` + `ds-0004`, `ds-0009` |
| 08. Fault Tolerance and Failure Recovery | `CRS-22` `LES-095` + `ds-retry-delivery-log` lab + `ds-0010` |
| 09. Distributed Storage and Data Partitioning | `CRS-21` `LES-090` + `consistent-hashing` + `storage-sharding-lab` + `01-replicated-kv-store` |
| 10. Reliability and Operations | `CRS-28` `LES-110..113` + `CRS-25` `LES-104` + `07-multi-region-data-simulator` |
| 11. Testing and Debugging | `CRS-28` `LES-113` + `06-fault-injection-harness` + `ds-0012` |
| 12. Large-Scale Distributed Architecture | `CRS-23` `LES-096..098` + `DS_CASE_STUDIES_15` |

## 3. Verified Step 10 Additions
- **Simulation engine:** `src/domain/ds-sim-engines.ts` (13 deterministic models) + `8` unit tests passing.
- **6 new interactive labs:** `LAB_CATALOG` `20 -> 26` (`ds-partition-replication`, `ds-clocks`, `ds-raft-election`, `ds-lock-fencing`, `ds-2pc-saga`, `ds-retry-delivery-log`).
- **8 standalone tested projects:** `examples/ds-projects/` (`test:examples`: `28 -> 36 / 36` passing).
- **QBank expansion:** `distributed-systems.ts` `4 -> 12` (`69 -> 77` total validated 15-section answers, `0` errors).
- **Searchable reference library:** `src/data/distributed-systems/reference.ts` (`40` concept deep dives, `15` hypothetical case studies, `40` glossary terms) indexed in `src/domain/search.ts`.
