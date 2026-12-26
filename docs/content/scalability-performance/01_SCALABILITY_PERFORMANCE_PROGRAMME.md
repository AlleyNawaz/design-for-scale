# 01. Scalability and Performance Programme Overview

Project: Design for Scale
Phase: Step 09 (Scalability, Caching, Load Balancing, CDNs and High-Performance Systems)

## 1. Existing Pillars Reused (Zero Duplicate Courses)
- `CRS-05` (`LES-024`): Mean vs Percentiles, Tail Latency, Little's Law (Step 05)
- `CRS-17` (`LES-074..075`): Proxies, L4/L7 Load Balancers, CDNs, Edge Caching (Step 05)
- `CRS-19` (`LES-080`): Caching Strategies, Eviction, Stampedes / Singleflight (Step 08)
- `CRS-21` (`LES-090`): Consistent Hashing & Virtual Nodes (Step 07)
- `CRS-22` (`LES-095`): Backpressure, Load Shedding, Circuit Breakers, Bulkheads (Step 07)
- Existing browser labs reused: `load-balancing`, `rate-limiter`, `caching`, `consistent-hashing`, `message-queue`.

## 2. Canonical Step 03 Courses Completed in Step 09 (`ADR-019`)
| Canonical Course | Lessons | Step 09 Coverage |
| --- | --- | --- |
| `CRS-23` High-Level System Design Methodology | `LES-096..098` (3) | Scalability fundamentals, capacity/Little/Amdahl/tail-latency math, Redis/LB/CDN/stampede/hot-key architecture |
| `CRS-25` Cloud Architecture Fundamentals | `LES-102..104` (3) | IaaS/PaaS/SaaS, AZs, VPC/IAM, auto scaling, FinOps, multi-region active-passive/active-active DR |
| `CRS-28` Observability, SLOs & Resilience | `LES-110..113` (4) | SLIs/SLOs/SLAs, error budgets, USE/RED, profiling/load tests, postmortems, DR drills & chaos engineering |

## 3. Step 09 Deliverables
- **10 new 16-section lessons** (`106 -> 116 / 160` published; `44` honestly `not_started`; `26 -> 29 / 39` completed courses).
- **Pure calculation engine:** `src/domain/scalability-math.ts` + unit tests.
- **8 runnable, tested scalability projects** under `examples/scalability-projects/` (`node --test`).
- **2 new interactive browser labs** (`capacity-tail-lab`, `stampede-cdn-lab`), expanding `LAB_CATALOG` from **18 -> 20**.
- **28 documentation reports** under `docs/content/scalability-performance/`.
