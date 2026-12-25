# 06. Technical Architecture Audit: Design for Scale

Audit date: 2026-12-25
Sources inspected: `package.json`, `vite.config.ts`, `tsconfig.app.json`, `src/App.tsx`, `src/state/*`, `src/domain/*`, `src/data/*`, `scripts/validate-qbank.mjs`

---

## 1. Current Architecture Summary

```text
React 19 SPA (Vite 6, TypeScript 5.8 strict, Tailwind CSS v4)
  State: LearningProvider (dfs-learning-v2) + WorkbenchProvider (dfs-workbench-v1)
  Persistence: Browser localStorage validated with Zod (no backend/auth yet)
  Routing: useState<PlatformRoute>('home') in src/App.tsx (no URL routing!)
  Data:
    - src/data/curriculum/ (10 domains, 13 deep lessons, 12 mocks, 15 refs) -> lazy chunk 174.48 kB
    - src/data/roadmap/ (27 sections, 1,595 raw topics, 40 case titles) -> lazy chunk 67.33 kB
    - src/data/case-studies-deep.ts (8 deep guides)
    - src/data/qbank/shards/ (19 subject shards, 69 questions) -> 19 lazy chunks (10 to 26 kB each)
  Engines: engine.ts, evaluator.ts, search.ts, assistant.ts, content-audit.ts, lab-engines.ts, qbank-validator.ts
  Tests: 7 Vitest files, 37 passing tests, plus scripts/validate-qbank.mjs
```

---

## 2. Strengths Worth Preserving

- Strict TypeScript (`~5.8.3`), zero ESLint errors, clean Zod validation on persisted client state and content schemas.
- Separation of pure domain engines (`src/domain/`) from React UI components (`src/components/`).
- Excellent Vite code splitting: initial `index.js` is `401.01 kB` (`120.64 kB` gzip), `curriculum-data` is isolated (`174.48 kB`), `roadmap-data` is isolated (`67.33 kB`), and all 19 QBank shards compile into separate lazy chunks (`10.54` to `26.04 kB` raw / `4.38` to `9.80 kB` gzip).
- Automated quality gates already running cleanly (`npm run validate:qbank`, `content-audit.test.ts`, `qbank.test.ts`).

---

## 3. Architectural Weaknesses and Scalability Risks

| ID | Risk Area | Current Behavior | Impact at Target Scale (10,000+ Questions, Full Curriculum) | Recommended Architecture |
| --- | --- | --- | --- | --- |
| A-01 | **Client-state routing** | `useState<PlatformRoute>` in `App.tsx` | Zero shareable URLs, no browser Back/Forward, refresh resets route, zero SEO indexing. | Introduce real URL routing (`/lessons/:slug`, `/questions/:id`, `/companies/:slug`, `/labs/:id`, `/cases/:slug`, `/roadmap/:section/:topic`) plus `vercel.json` SPA rewrites (or migrate to static pre-rendering / SSR framework later if SEO demands it). |
| A-02 | **QBank loading pattern** | `loadAllQBankQuestions()` fetches all 19 shards on mount | Linear estimate ~37 MB raw / ~14 MB gzip at 10,000 full answers; freezes mobile devices. | Build a compact static summary manifest (`qbank-manifest.json`) for filtering/pagination, split shards to ~100 items each, and lazy-load only the active question shard. Move to Postgres + full-text search API when adding accounts/cloud sync. |
| A-03 | **Search index scaling** | `src/domain/search.ts` iterates linearly over in-memory arrays | Fast today; does not index QBank yet, and linear scanning of 10,000 full-text bodies in JS would lag on typing. | Index metadata titles/tags via lightweight inverted index (or Postgres `tsvector` + `pg_trgm` server-side search). |
| A-04 | **No backend / accounts / cloud sync** | `localStorage` only (`dfs-learning-v2`, `dfs-workbench-v1`) | Clearing browser data or switching phone to laptop loses all progress, notes, bookmarks, and saved architectures. | Phase in optional backend (PostgreSQL DDL already drafted in `docs/DATABASE_SCHEMA.md`) with export/import JSON backup first as an immediate zero-backend safety net. |
| A-05 | **ErrorBoundary recovery** | `handleResetWorkspace` clears `dfs-workbench-v1` only | Leaves `dfs-learning-v2` intact if corrupted learning state triggers a crash. | Offer separate buttons: Reload, Reset Workbench, Reset All Local Data (with export option). |
| A-06 | **No `vercel.json`, `robots.txt`, `sitemap.xml`** | Missing deployment rewrite and SEO files | Direct visits to nested URLs after adding URL routing would return 404 on Vercel unless rewritten to `index.html`. | Add `vercel.json` rewrite rule, `public/robots.txt`, generated `sitemap.xml`, and per-route `<title>` / meta updates. |
| A-07 | **No real Mermaid renderer** | `QuestionDetailReader` renders raw Mermaid syntax as text | Diagrams fail to communicate visually in QBank. | Lazy-load a strict-sandboxed diagram renderer (`securityLevel: 'strict'`) or build theme-aware inline SVG primitives. |

---

## 4. Security and Reliability Notes

- Zero secrets, API keys, or backend code-execution surfaces exist in the repo.
- `ErrorBoundary` catches uncaught React errors cleanly.
- Future LLM/AI tutor backend integration must include authentication, rate limiting, prompt-injection boundaries, and strict cost caps.
- Future coding exercise execution must run exclusively in isolated containers/microVMs (Firecracker/gVisor), never directly on the application server.
