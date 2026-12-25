# 08. Product Rebuild Roadmap: Design for Scale

Date: 2026-12-25
This roadmap orders future engineering and content milestones by real dependency so every step delivers durable learner value without rework.

---

## Dependency Graph

1. **Foundation & Navigation Fixes** -> unlocks deep linking, SEO, mobile usability, and safe local data backup.
2. **Scalable QBank Storage (`qbank-manifest.json` + sub-batch shards) & Diagram Renderer** -> unlocks scaling safely from 69 to 10,000+ questions without slowing mobile devices.
3. **Complete Core Curriculum (27 areas) + 100-to-1,000-to-10,000 QBank Batches** -> provides the actual educational substance.
4. **Remaining 32 Case Studies, Labs (SQL/K8s/Raft), and Company Provenance Sources** -> completes hands-on practice.
5. **Optional Cloud Backend (Auth + PostgreSQL + Server Search)** -> unlocks cross-device sync and full-text server search.
6. **Live Multi-Viewport QA & Release Verification** -> verifies every user journey across 320px to 1440px.

---

## Milestones

| Milestone | Scope | Key Deliverables | Depends On |
| --- | --- | --- | --- |
| **M1: Real URL Routing & SEO Basics** | Fix F-01, F-08, F-09 | URL router (`/lessons/:id`, `/questions/:id`, `/companies/:id`, `/labs/:id`, `/cases/:id`, `/notes`, `/resources`), `vercel.json` SPA rewrites, updated `index.html` metadata, `robots.txt`, `sitemap.xml`, full JSON backup/restore export, safer `ErrorBoundary` reset options. | Audit complete |
| **M2: Mobile & Diagram Fixes** | Fix M-01 through M-08, F-06 | Mobile "More" sheet giving 1-tap access to `Notes`/`Resources`/`Tutor`; collapsible mobile filter drawer in `QBankBrowser`; `min-w-[540px]` scroll wrappers on inline SVG diagrams; collapsible Lesson ToC + Notes drawer below `xl`; mobile list-mode editor for `TopologyView`; sandboxed visual Mermaid diagram renderer. | M1 |
| **M3: Scalable QBank v2 Storage & Dashboard Integration** | Fix F-05, A-02, A-03 | Static `qbank-manifest.json` generator + sub-batch shard splitting (~100 questions/shard) so browsing never loads full answer bodies upfront; wire `qbankAttempts` and `qbankBookmarks` into `DashboardView`, `NotesView`, and `GlobalSearchPalette`. | M1 |
| **M4: Complete Phase 4 (100 QBank) + Eliminate Unanswered Strings** | Fix F-03 | Batch B-002 (31 advanced/expert items -> 100 total benchmark); convert all 102 unanswered roadmap/behavioral/senior strings into full 15-section QBank answers; clean 72 em / 47 en dashes in legacy curriculum files. | M3 |
| **M5: Scale QBank to 1,000 -> 10,000+** | Future Phase B & C | Batches of 25 to 50 validated questions per commit tracked in `docs/CONTENT_PRODUCTION_LEDGER.md`, balancing all 19 subjects and 4 difficulties (`2,500 / 3,000 / 2,500 / 2,000`), adding sourced `publicly_documented` items with real URLs across all 27 companies. | M3, M4 |
| **M6: Expand Core Curriculum (Level 4 Lessons)** | Future Phase A | Author dedicated Level 4 lessons for missing domains: DSA (12), Programming/Languages (5), OOP/Design Patterns (6), SQL/Normalization (5), NoSQL/Storage (4), Networking/Web Security (8), Cloud/Docker/K8s (6), SRE/Observability (4), Data Engineering & Search (5), LLD (6). | M1, M2 |
| **M7: Complete Deep Case Studies & Labs** | Future Phase D, E, F | Deep guides for remaining 32 / 40 case studies + extra Playground presets; add interactive SQL query/plan lab, Kubernetes pod/node simulator, and Raft leader-election lab. | M2 |
| **M8: Optional Multi-User Backend & Live Browser QA** | Future Phase G & H | PostgreSQL schema migration (`docs/DATABASE_SCHEMA.md`), auth, server-side search (`tsvector`/`pg_trgm`), cross-device sync, Playwright E2E + visual checks across 320px to 1440px, real Lighthouse/Web Vitals audit. | M1 to M7 |

*Note: Only commit and push each milestone after running validation scripts, unit/integration tests, lint, typecheck, and build.*
