# 11. Interactive Lab Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Modular Lab Framework

```mermaid
flowchart LR
  Meta["LabSpec (metadata, objectives, lessonId, challenge)"] --> Shell["LabsView Shell"]
  Shell --> Controls["Parameter Controls + Failure Toggles + Reset"]
  Controls --> Engine["Pure Deterministic Engine (src/domain/lab-engines.ts)"]
  Engine --> State["Computed Snapshot + Trace Events"]
  State --> Visual["Responsive Output / SVG / Gantt / Ring"]
  State --> Persist["LearningStore (completedLabs, optional saved state)"]
```

*Explanation:* Every lab cleanly separates its deterministic math/state engine (`src/domain/`) from its React controls and visualization (`src/components/labs/`). Adding a new lab (SQL query plan, Kubernetes pod scheduler, Raft election) never touches other labs or the shared shell.

---

## 2. Mandatory Lab Contract

Every interactive laboratory must define:
1. `id`, `title`, `domain`, `difficulty`, `summary`, paired `lessonId`
2. Clear learning objective ("What you will observe")
3. Realistic initial state
4. Interactive controls that visibly change simulation state
5. At least one failure or edge-case toggle (e.g. packet loss, node crash, stampede, deadlock, partition, boundary spike)
6. Honest simplification note ("Educational model: omits real kernel/network jitter...")
7. `Reset` button returning cleanly to initial state
8. Optional observation challenge question with verifiable answer
9. `Mark lab done` persistence

## 3. Existing 12 Labs & Planned Additions

- **Live (12):** CPU/Two's Complement, OS Scheduling/Deadlock, Hash Table/Binary Search, CIDR/TCP Handshake, Request Lifecycle/TLS, Load Balancing, Rate Limiter/Circuit Breaker, Caching (LRU/LFU/Stampede), B-Tree/ACID, Consistent Hashing Ring, Quorum/CAP, Message Queue/DLQ.
- **Planned (high value):**
  - **SQL Query Execution Lab:** In-memory sample tables demonstrating `JOIN`, `GROUP BY`, window functions, and index scan vs sequential scan cost model.
  - **Kubernetes Scheduling Lab:** Create Deployments, scale replicas, simulate node failure, configure `/livez` vs `/readyz`, inspect rescheduling.
  - **Raft Leader Election Lab:** 3/5/7 nodes, kill leader, inject split partition, watch randomized election timeout, terms, and log replication.

## 4. Testing Rules

- Every simulation engine in `src/domain/lab-engines.ts` (and future engines) must have deterministic Vitest unit tests verifying edge cases (overflow, invalid CIDR, empty queue, quorum math, remap percentages).
- No non-deterministic `Math.random()` inside unit-tested core math unless an injectable seed/RNG is provided.
