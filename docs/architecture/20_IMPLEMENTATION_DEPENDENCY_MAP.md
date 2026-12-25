# 20. Implementation Dependency Map

Project: Design for Scale
Phase: 02 (Architecture Specification)
Baseline commit: `d61c38c`

---

## 1. Purpose

This document maps the exact build order for Milestones M1 through M8, showing which tasks depend on prior foundations, which tracks can run in parallel, and which technical risks require early resolution.

## 2. Milestone Dependency Graph

```mermaid
flowchart TD
    S2["Step 02: Architecture Blueprint (Current)"] --> S3["Step 03: Complete Curriculum & Syllabus Design"]
    S2 --> M1["M1: URL Routing, SEO, Backup & Safe ErrorBoundary"]
    M1 --> M2["M2: Mobile Parity, Responsive Diagrams & Mermaid Renderer"]
    M1 --> M3["M3: QBank Manifest, Sub-Batch Shards & Unified Search"]
    M2 --> M4["M4: QBank Batch B-002 (100 Items), Legacy 102 Conversion & Dash Cleanup"]
    M3 --> M4
    S3 --> M6["M6: Expand Level 4 Lessons Across 27 Domains"]
    M3 --> M5["M5: Scale QBank (1,000 -> 10,000+ Validated Items)"]
    M4 --> M5
    M2 --> M7["M7: Remaining 32 Case Guides + SQL, K8s & Raft Labs"]
    M3 --> M8["M8: Optional Cloud Backend (Postgres, Auth, Server Search, Playwright CI)"]
    M1 --> M8
```

## 3. Milestone Breakdown and Dependencies

| Milestone | Scope | Hard Dependencies | Parallelizable With | Primary Risk |
| --- | --- | --- | --- | --- |
| **Step 03** | Complete Curriculum Architecture & university-level syllabus across all 27 domains | Step 02 complete | M1 (engineering track) | Scope bloat if every syllabus leaf lacks priority tier |
| **M1** | Declarative URL routing, `vercel.json` SPA rewrites, dynamic meta/title, `robots.txt`, `sitemap.xml`, JSON export/import backup, safer `ErrorBoundary` covering both `dfs-workbench-v1` and `dfs-learning-v2` | Step 02 ADR-006 | Step 03 | Subtle state reset bugs if deep links load before shard data hydrates |
| **M2** | Mobile 5-slot bottom nav + `More` sheet (`Notes`/`Resources`), QBank mobile filter drawer, Lesson ToC/Notes mobile drawer, SVG `min-w-[540px]` scroll wrapper, `Button` 44px coarse-pointer target rule, mobile list editor for `TopologyView`, lazy strict-mode Mermaid SVG renderer | M1 (so mobile nav links target real URLs) | M3 | Mermaid bundle size (~200+ kB gzip if not lazily chunked) |
| **M3** | Build-time `qbank-manifest.json`, ~100-item sub-batch shard splitting, repository adapter layer (`src/services/`), wire QBank metrics into `DashboardView`, `NotesView`, and `GlobalSearchPalette` | M1 (deep links to `/qbank/:id`) | M2 | Search latency on low-end phones without memoized inverted/trigram index |
| **M4** | Author QBank Batch B-002 (+31 advanced/expert -> 100 benchmark), convert 102 unanswered roadmap/behavioral/senior strings into complete answers, clean 72 em / 47 en dashes across legacy files | M2 (Mermaid renderer ready) + M3 (manifest ready) | M6 planning | Quality fatigue; mitigate with 25 to 50 item batches and strict validator |
| **M5** | Iterative production from 100 -> 1,000 -> 10,000+ validated QBank records with CI dedupe & ledger updates | M3, M4 | M6, M7 | Content duplication and difficulty inflation at scale |
| **M6** | Author Level 4 university-grade lessons across missing CS/OS/DSA/DB/Net/Cloud/Security/AI domains | Step 03 syllabus, M1 | M5, M7 | Keeping diagrams, code outputs, and quizzes deep instead of superficial |
| **M7** | Upgrade remaining 32 / 40 catalog case studies to deep guides; add SQL query planner, Kubernetes scheduling, and Raft consensus interactive labs | M2 (responsive diagram wrappers) | M5, M6 | Simulator fidelity vs code complexity; keep pure math in `src/domain/` |
| **M8** | Optional backend (PostgreSQL, Argon2id session auth, `tsvector` + `pg_trgm` search API, errata queue, guest backup merge) + Playwright & Lighthouse CI | M1, M3 (`src/services/` adapter contract) | Ongoing content batches | Auth/security surface area; requires real hosting credentials and E2E tests |

## 4. Parallel Execution Tracks

Once Step 02 commits:

- **Track A (Platform Engineering):** `M1 -> M2 -> M3 -> M8`. Improves routing, mobile usability, backup safety, and performance scalability immediately.
- **Track B (Curriculum & Case Studies):** `Step 03 -> M6 + M7`. Expands university-grade lessons, deep case studies, and interactive labs using existing data schemas.
- **Track C (Interview Knowledge Base):** `M4 -> M5`. Scales validated 15-section QBank answers continuously in 25 to 50 question batches.

Tracks A, B, and C share clean module boundaries (`src/domain/`, `src/data/`, `src/services/`, `src/components/`) so parallel progress causes minimal merge conflicts.

## 5. High-Risk Bottlenecks and Mitigations

1. **Mermaid rendering bloat:** Do not import `mermaid` in top-level `src/App.tsx`. Load it strictly via `import('mermaid')` inside the diagram component when a record contains `diagramMermaid`.
2. **QBank scaling cliff (~1,000 items):** Do not defer M3 manifest generation past 500 questions. Once `QBankBrowser` avoids `loadAllQBankQuestions()`, moving from 500 to 10,000+ items stays linear and fast.
3. **Browser testing blind spot:** The local sandbox lacks Playwright/Chromium/Chrome. Add a GitHub Actions workflow running Playwright + axe-core + bundle budget checks so real mobile layout and routing bugs cannot slip through silently.
4. **Content volume vs depth trap:** Never run blind bulk generation. Every batch of 25 to 50 items must pass `npm run validate:qbank`, human/editorial review for plain English, and ledger accounting.
5. **Legacy `localStorage` corruption or quota loss:** Ship JSON export/import backup in M1 before adding larger personal note/attempt workflows in M4/M5.
