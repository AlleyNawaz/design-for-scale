# Design for Scale

**Learn it. Visualize it. Build it. Break it. Fix it. Explain it.**

**Design for Scale** is a local-first system design and software engineering learning platform combining a structured 13-part curriculum, six interactive visual simulations, an evaluated architecture playground, interview prep, a verified reference library, and a curriculum-grounded study tutor.

Repository: `https://github.com/AlleyNawaz/design-for-scale.git`

## What Is Implemented

- **Interactive Homepage** — Clickable Request Lifecycle Map (`Browser → DNS → CDN → Load Balancer → API Gateway → Service → Cache → Database → Response`) showing typical latency, failure modes, and direct links to matching lessons and labs. Zero fake stats or fabricated testimonials.
- **Learning Dashboard** — Action-first workspace with active learning path progress ring, daily goal ring, streak tracker, real weak-topic detection from quiz scores (`< 80%`), bookmarks, personal notes count, and explainable next-lesson recommendations.
- **Curriculum Explorer** — 10 domains spanning CS foundations & quantitative math, OS/internals, networking, backend APIs, databases, caching, distributed systems, cloud/K8s, AI inference, and engineering leadership. Clearly labels **11 fully authored 13-part lessons** vs **Syllabus (Planned)** topics.
- **3-Column Lesson Reader** — Every published lesson follows the 13-part teaching format (Introduction, Why It Matters, Analogy, Technical Explanation, Internal Working, Visual Walkthrough, Practical Code Example, Failure Scenarios, Alternatives & Trade-offs, Interview Questions, Interactive Knowledge Check quiz, Summary, Verified External References + Next Lesson), with auto-saved personal notes, bookmarks, and ToC.
- **6 Interactive Visual Learning Labs** — Client-side simulations for:
  1. *Request Lifecycle & TLS Lab* (DNS, TCP/QUIC, TLS 1.3, HTTP/1.1–3, RTT & packet loss)
  2. *Load Balancing Simulator* (Round Robin, Least Connections, IP Hash, add/kill servers, bursts)
  3. *Caching & Eviction Lab* (LRU vs LFU, hit rate, unguarded stampede vs singleflight)
  4. *B-Tree & ACID Isolation Lab* (page-hop lookup vs full scan + SQL isolation anomaly checker)
  5. *Quorum & CAP Partition Lab* (N/W/R overlap, partition injection, split-brain warnings)
  6. *Message Queue & Backpressure Lab* (partitions, consumer lag, retries, poison-message DLQ)
- **System Design Playground** — Preserves the full **Topology Canvas** (1:1 pointer dragging, grid snap, sync/async edges, SPOF detection), **Capacity Estimator** (live formulas + Recharts), **Trade-offs & ADRs** (weighted matrix), and **Spec Generator** (Markdown/JSON export & Zod-validated import) — now paired with **5 guided Real-World Case Studies** and a live **Scenario Rubric Evaluator**.
- **Interview Preparation** — Open-ended prompts across System Design, Distributed Systems, Databases, Backend, and DSA with progressive hints, follow-ups, scratchpad, and key engineering signals.
- **Verified Reference Library** — 15 primary external sources (books, RFCs, seminal papers, official docs) with filters and Save toggles.
- **Global Search (`⌘K` / `Ctrl+K`)** — Zero-animation typo-tolerant search across lessons, labs, case studies, interviews, and resources.
- **Study Tutor Drawer** — Five teaching modes (`Beginner`, `Technical`, `Interview`, `Architect`, `Practice`) grounded strictly in verified local curriculum content with clickable lesson citations.

## Architecture & Planned Backend Docs

- [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md) — Product requirements, personas, and honest scope matrix.
- [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md) — Frontend modular structure and planned production backend evolution.
- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) — Reference PostgreSQL DDL schema for multi-user cloud persistence, versioned CMS, RBAC, and audit logs.
- [docs/CURRICULUM_MAP.md](docs/CURRICULUM_MAP.md) — Full 10-domain coverage map including Section 18 topics and status.
- [DESIGN.md](DESIGN.md) — Refined dark-first palette (`#080B12`, `#0E1420`, `#141C2B`, `#8B9CFF`, `#45D6C5`), tuned light theme, typography (`Inter` + `JetBrains Mono`), and motion rules.

### Clearly Labeled Planned Extensions (Not Yet Live)
- Multi-user accounts, OAuth, and PostgreSQL cloud sync
- Admin CMS editor UI for Draft → Review → Publish workflows
- Sandboxed container code execution (gVisor/Firecracker)
- Live server-side LLM API hookup behind `StudyAssistantProvider`
- Custom roadmap import once your full topic list is supplied in Section 19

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
| `npm test` | Run Vitest unit & integration suite |

## License

MIT — Copyright (c) 2026 Ali Nawaz. See [LICENSE](LICENSE).
