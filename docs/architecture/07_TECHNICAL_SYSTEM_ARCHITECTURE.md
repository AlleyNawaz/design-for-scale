# 07. Technical System Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. High-Level Platform Architecture (Phase A: Current Local-First -> Phase B: Optional Cloud Backend)

```mermaid
flowchart TB
  User["Learner (Phone / Desktop)"] --> Edge["Vercel Static Edge CDN"]
  Edge --> SPA["React 19 SPA (Vite 6, TS 5.8, Tailwind v4)"]
  SPA --> Router["URL Router (/lessons, /questions, /labs, /cases, /workbench)"]
  SPA --> Local["Local Store (Zod + localStorage + JSON backup)"]
  SPA --> Manifest["Static Manifests & Lazy Shards (qbank, curriculum, roadmap)"]
  SPA -. "Phase B (Optional Cloud)" .-> API["Node / TS REST API (Rate Limit + Auth + Zod)"]
  API --> PG["PostgreSQL (Curriculum, QBank FTS, User Sync)"]
  API --> Redis["Redis (Sessions, Rate Limits, Hot Queries)"]
  API -. "Future Sandboxed Runner" .-> Sandbox["Isolated MicroVM (gVisor / Firecracker)"]
```

*Explanation:* Today, Design for Scale runs completely on static edge hosting (`Vercel`) with zero server costs and instant offline-capable speed. Every content boundary and store adapter stays cleanly decoupled so Phase B (PostgreSQL, Auth, full-text API search, cross-device sync) plugs in without rewriting UI components.

---

## 2. Frontend Layer Responsibilities

- `src/components/shell/`: header, mobile bottom nav + More sheet, URL router, `ErrorBoundary`, global search palette.
- `src/components/ui/`: accessible primitives (`Button`, `Badge`, `Field`, `CodeBlock`, `ProgressRing`).
- `src/components/edu/`: reusable educational blocks (`Callout`, `ExerciseCard`, `TechnicalDiagram`, future `MermaidDiagram`).
- `src/components/<module>/`: focused views (`home`, `dashboard`, `curriculum`, `roadmap`, `qbank`, `interviews`, `labs`, `playground`, `notes`, `resources`, future `glossary`).
- `src/domain/`: pure TypeScript business logic with zero React imports (`engine.ts`, `evaluator.ts`, `lab-engines.ts`, `qbank-schema.ts`, `qbank-validator.ts`, `content-audit.ts`, `search.ts`, `spec-export.ts`, `assistant.ts`).
- `src/state/`: `LearningProvider` and `WorkbenchProvider` backed by Zod-validated persistence.
- `src/data/`: structured, lazy-chunked content shards.

## 3. Why Preserve the Existing Stack (No Rewrite)

- **Current limitation:** Missing URL routing, missing static `qbank-manifest.json`, missing visual Mermaid renderer, local-only persistence.
- **Reason to keep React 19 + Vite 6:** Every single limitation above is solved cleanly inside Vite/React without discarding working components, tests, or 12 labs.
- **Migration trigger for SSR/SSG:** Consider Astro/Next.js/React Router SSR only when organic search traffic across thousands of QBank URLs requires full server-rendered HTML per URL. Keep content in pure data modules so migration remains cheap.

## 4. Deployment Architecture

- Build pipeline (`CI`): `npm run validate:qbank && npm run typecheck && npm run lint && npm test && npm run build`.
- Static SPA served via Vercel CDN with `vercel.json` rewriting non-asset paths to `/index.html`.
- Immutable hashed filenames (`dist/assets/*-[hash].js`) cached aggressively (`max-age=31536000, immutable`); `index.html` revalidated cleanly.

## 5. Observability Plan (Phase B)

- Client error capture (privacy-safe, zero PII) hooked into `ErrorBoundary`.
- Backend API structured JSON logs with request IDs, OpenTelemetry latency traces (`p50`, `p95`, `p99`), and DB slow-query alerts.
