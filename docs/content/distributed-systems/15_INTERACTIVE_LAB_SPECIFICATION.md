# 15. Interactive Lab Specification (14-to-9 Live Mapping)

`LAB_CATALOG` expanded from **20 -> 26** interactive labs. Together with existing distributed labs, all **14** requested simulations are live and tested:

| Requested Lab | Live Lab ID / Tab |
| --- | --- |
| 01. Network Partition Simulator | `ds-partition-replication` (Network Partition tab) |
| 02. Replication and Consistency Simulator | `ds-partition-replication` (Replication & Lag tab) |
| 03. Quorum Calculator and Visualizer | `quorum-cap` (reused) + `analyzeQuorum` pure helper |
| 04. Lamport and Vector Clock Visualizer | `ds-clocks` |
| 05. Raft Consensus Visualizer | `ds-raft-election` (teaching model caveat displayed) |
| 06. Leader Election Simulator | `ds-raft-election` |
| 07. Distributed Lock and Fencing Token Lab | `ds-lock-fencing` |
| 08. Two-Phase Commit Simulator | `ds-2pc-saga` (2PC tab) |
| 09. Saga Workflow Simulator | `ds-2pc-saga` (Saga tab) |
| 10. Retry Storm and Backoff Simulator | `ds-retry-delivery-log` (Retry Storm tab) |
| 11. Message Delivery Semantics Simulator | `ds-retry-delivery-log` (Delivery Semantics tab) |
| 12. Split-Brain and Conflict Resolution | `ds-partition-replication` (Split-Brain & Faults tab) |
| 13. Fault Injection Playground | `ds-partition-replication` (Fault preview) + `06-fault-injection-harness.mjs` |
| 14. Distributed Log and Partition Simulator | `ds-retry-delivery-log` (Partitioned Log tab) + `message-queue` (reused) |

Every new lab renders objective, guided experiments, 3 expandable exercises with solutions (`DsLabGuide`), `role="status"` live updates, and Reset controls.
