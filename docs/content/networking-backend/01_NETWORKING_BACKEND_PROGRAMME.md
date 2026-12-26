# 01. Networking, Web and Backend Programme Overview

Project: Design for Scale
Phase: Step 08 (Complete Networking, Web Engineering, Backend Development and API Engineering)

## 1. Existing Assets Verified Before Step 08
- **Completed Step 05 networking courses:** `CRS-16` (`LES-067..071`, 5/5 published) and `CRS-17` (`LES-072..075`, 4/4 published).
- **Existing interactive labs reused:** `cidr-tcp`, `networking`, `load-balancing`, `rate-limiter`, `caching`.
- **Existing QBank shards:** `computer-networking` (4), `web-backend` (3), `api-design` (3), `security` (3).

## 2. Canonical Step 03 Course Mapping (Zero Duplicate IDs)
Per `ADR-018`, Step 08 adds **4 newly completed canonical courses (14 new 16-section lessons)** alongside already-complete `CRS-16` and `CRS-17`:

| Canonical Course | Lessons | Step 08 Role |
| --- | --- | --- |
| `CRS-16` Network Protocols, Addressing & Transport | `LES-067..071` | Complete (Step 05) |
| `CRS-17` App Protocols, LB, CDNs & Triage | `LES-072..075` | Complete (Step 05) |
| `CRS-18` Browser Architecture, HTTP & Web Security | `LES-076..078` | New (Step 08) + End-to-End Request Journey |
| `CRS-19` Backend Services, Auth & Reliable Handling | `LES-079..083` | New (Step 08) |
| `CRS-20` API Engineering: REST, GraphQL, gRPC, Webhooks | `LES-084..086` | New (Step 08) |
| `CRS-29` Cryptography, Auth Security & OWASP Defense | `LES-114..116` | New (Step 08) |

## 3. Step 08 Deliverables
- **14 new 16-section lessons** (`92 -> 106 / 160` published; `54` honestly `not_started`; `22 -> 26 / 39` completed courses).
- **8 runnable, unit-tested backend reference projects** under `examples/backend-projects/` (`node --test`).
- **2 new interactive browser labs** (`http-dns-lab`, `auth-browser-lab`), expanding `LAB_CATALOG` from **16 -> 18**.
- **30 documentation reports** under `docs/content/networking-backend/`.
