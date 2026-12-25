# Design for Scale

**Learn it. Visualize it. Build it. Break it. Fix it. Explain it.**

**Design for Scale** is a local-first Computer Science, Backend Engineering, Distributed Systems, and System Design learning platform built with React 19, Vite 6, TypeScript 5.8 (strict), and Tailwind CSS v4.

Repository: `https://github.com/AlleyNawaz/design-for-scale.git`

---

## Verified Current Content Inventory

All counts below are verified automatically by `src/domain/content-audit.ts` and Vitest (`npm test`):

- **13 fully authored, audited 13-part deep lessons** (`5` Foundations + `8` Systems), each including:
  - Theme-aware inline SVG technical diagram (`13` diagrams)
  - Worked numerical example & code `expectedOutput`
  - `2+` common misconceptions & `2+` engineering mistakes
  - Solvable hands-on exercise with progressive hints & worked solution (`13` exercises)
  - `5` multiple-choice knowledge-check quiz questions (**65 total**)
  - `5` beginner-to-advanced interview prompts (**65 total**)
  - `2+` authoritative external references
- **12 interactive engineering labs** with completion persistence:
  1. *Number Systems & CPU Cycle Lab* (Decimal/Binary/Hex/Two's Complement + Fetch→Decode→Execute stepper)
  2. *OS CPU Scheduling & Deadlock Lab* (FCFS, SJF, Round Robin Gantt math + Wait-For-Graph cycle toggle)
  3. *Hash Table & Binary Search Lab* (Separate Chaining vs Linear Probing + O(log n) trace)
  4. *CIDR Subnetting & TCP Handshake Lab* (live IPv4/CIDR calculator + SYN/ACK/FIN loss trace)
  5. *Request Lifecycle & TLS Lab* (DNS, TCP/QUIC, TLS 1.3, HTTP/1.1–3, RTT & packet loss)
  6. *Load Balancing Simulator* (Round Robin, Least Connections, IP Hash, add/kill servers, bursts)
  7. *Rate Limiter & Circuit Breaker Lab* (Token Bucket vs Fixed Window boundary spike + Closed/Open/Half-Open)
  8. *Caching & Eviction Lab* (LRU vs LFU, hit rate, stampede vs singleflight)
  9. *B-Tree & ACID Isolation Lab* (page-hop lookup vs full scan + SQL isolation anomaly simulator)
  10. *Consistent Hashing Ring Lab* (virtual nodes, skew, key remapping % vs naive modulo)
  11. *Quorum & CAP Partition Lab* (N/W/R overlap, partition injection, split-brain warnings)
  12. *Message Queue & Backpressure Lab* (partitions, consumer lag, retries, dead-letter queue)
- **8 deep flagship real-world case study guides** inside the **40-item System Design Catalog** (URL Shortener, Rate Limiter, Notification System, WhatsApp Chat, Video Streaming, Uber Geospatial, E-Commerce Checkout, AI Chat/RAG/LLM Serving) with exact capacity math, APIs, SQL/NoSQL schemas, read/write paths, failure recovery, security, observability, and trade-offs. Remaining 32 catalog items are honestly labeled as catalog prompts.
- **Playground Failure Injectors** — One-click *Break It* buttons (*4× Traffic Spike*, *Degrade Primary DB*, *Cache Outage*, *Single-AZ Loss*, *Restore*) directly inside the Topology Canvas.
- **12 rich mock interview scenarios** across System Design, Distributed Systems, Databases, Backend, OS, Networking, DSA, and AI Systems with **Study, Practice, Mock, Timed (10/20/35/45m countdown), and Revision** modes plus an explicit **0–10 self-assessment rubric**.
- **Complete 27-Section Roadmap** — 100% preserved across all subsections, 8-group / 47-item Master Progress Tracker, 15 Behavioral (STAR) prompts, 9 Senior/Architect prompts, 8-step HLD framework, and 13 Part-24 resources tagged **Official** vs **Third-party**.
- **Dedicated Notes & Bookmarks Manager** — Full client-side CRUD (search, filter, inline edit, delete lesson & topic notes, review bookmarks and difficult concepts).
- **Dashboard, Global Search (`⌘K` / `Ctrl+K`) & Study Tutor** — Strictly local-first metrics (zero fake stats), live `ContentAuditReport` inventory panel, typo-tolerant search indexing deep case studies and roadmap topics, and an offline curriculum-grounded tutor across 5 modes.

---

## Documentation

- [docs/PRODUCT_AUDIT.md](docs/PRODUCT_AUDIT.md) — Honest baseline audit and verified gaps.
- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) — 10-milestone execution plan.
- [docs/ROADMAP_COVERAGE_REPORT.md](docs/ROADMAP_COVERAGE_REPORT.md) — Automated verification summary.
- [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md), [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md), [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md), [docs/CURRICULUM_MAP.md](docs/CURRICULUM_MAP.md), and [DESIGN.md](DESIGN.md).

## Clearly Labeled Planned Extensions (Not Yet Live)

- Multi-user authentication, OAuth, and PostgreSQL cloud sync
- Admin CMS editor UI for Draft → Review → Publish workflows
- Sandboxed server-side container code execution (gVisor/Firecracker)
- Live remote LLM API integration behind `StudyAssistantProvider`
- Deep full-length guides for the remaining 32 / 40 catalog case studies and unauthored syllabus entries

## Local Development

```bash
npm install
npm run dev
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check and compile production chunks into `dist/` |
| `npm run preview` | Preview built app locally |
| `npm run typecheck` | Run strict TypeScript checking |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit, audit & integration suite |

## License

MIT — Copyright (c) 2026 Ali Nawaz. See [LICENSE](LICENSE).
