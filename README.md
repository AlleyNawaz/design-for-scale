# Design for Scale

**Design for Scale** is an interactive system design and architecture workbench for backend engineers, full-stack architects, and technical leads. Model distributed topologies, compute transparent back-of-the-envelope capacity estimates, weigh trade-offs with ADRs, and export reviewable engineering specifications—all local-first in the browser.

Repository: `https://github.com/AlleyNawaz/design-for-scale.git`

## What You Can Do

- **Topology Canvas** — Direct-manipulation architecture drafting board with 12 infrastructure component types (Edge CDN, Load Balancer, API Gateway, Stateless Service, Async Worker, Cache, Message Queue, Primary DB, Read Replica, Object Storage, Search Index, Client Apps). Supports 1:1 pointer-captured dragging with grid snapping, pan/zoom controls, click-to-connect synchronous vs asynchronous edges, critical-path highlighting, and live per-node utilization bars.
- **Responsive Inspector** — Docked inspector rail on desktop and a swipeable bottom sheet (`@base-ui/react/drawer`) on tablet/mobile. Edit replicas, max RPS, latency, availability, multi-AZ deployment, edge protocols, and traffic shares with instant feedback.
- **Capacity Estimator** — Live calculations for average/peak RPS, origin read load after caching, ingress/egress bandwidth, multi-year replicated storage, cache working set RAM, and directional monthly cost breakdown. Includes Recharts visualizations (with mount animations disabled so scrubbing stays instantaneous), an inspectable formula derivation table, and prioritized bottleneck diagnostics that link directly back to nodes in the topology.
- **Trade-offs & ADRs** — Capture Architecture Decision Records linked to each blueprint with an interactive weighted scoring matrix (criteria weights 1–5 × option scores 1–5), status workflow (`Proposed` / `Accepted` / `Superseded`), inline option/criterion editing, and undoable deletes.
- **Specification & Portability** — Live-generated engineering RFC in Preview or raw Markdown mode, one-click clipboard copy (fixed min-width to prevent label layout shift), `.md` download, and versioned `.blueprint.json` export/import validated with Zod.
- **Command Palette (`⌘K` / `Ctrl+K`)** — Zero-animation `cmdk` launcher to switch views, switch blueprints, add infrastructure components, or toggle light/dark theme.
- **Curated Reference Presets** — Ships with five realistic starting architectures: *Global URL Shortener*, *Multi-Tenant SaaS API*, *Real-Time Chat & Presence*, *Video Ingestion Pipeline*, and *E-Commerce Checkout*.

## Architecture

```
src/
├── domain/                  # Pure business logic, Zod schemas, presets, and formatters
│   ├── schema.ts            # Blueprint, topology, capacity, ADR, and export schemas
│   ├── catalog.ts           # 12 infrastructure node baselines (RPS, latency, SLA, cost)
│   ├── engine.ts            # Deterministic capacity math & cycle-safe topology analyzer
│   ├── format.ts            # Intl formatters, pluralization, and non-finite guards
│   ├── presets.ts           # Curated reference blueprints + blank blueprint factory
│   ├── spec-export.ts       # Weighted ADR ranking & Markdown RFC generator
│   ├── worst-case.ts        # Dev-only fixture (?data=worst) for edge-case testing
│   └── __tests__/           # Unit tests for engine, formatters, schemas, and export
├── state/
│   └── workbench-store.tsx  # Local-first reducer persisted to localStorage with Zod checks
├── components/
│   ├── theme-provider.tsx   # Flash-free light/dark theme context synced with theme-color
│   ├── ui/                  # Base Button, Badge, Input, Textarea, and Field primitives
│   ├── shell/               # Header, blueprint menu, mobile tab bar, command menu, dialogs
│   ├── topology/            # Direct-manipulation canvas, add-node popover, inspector/drawer
│   ├── capacity/            # Estimator controls, KPI strip, Recharts views, formulas
│   ├── tradeoffs/           # ADR list, narrative fields, weighted decision matrix
│   └── spec/                # RFC preview, Markdown mode, metadata editor, JSON import/export
└── __tests__/
    └── app.test.tsx         # End-to-end component integration tests
```

## Design System

See [DESIGN.md](DESIGN.md) for the complete palette, typography (`IBM Plex Sans` + `IBM Plex Mono` with metric-matched fallbacks and `tabular-nums`), motion tokens, reduced-motion overrides, and mobile-native baseline rules.

## Tech Stack

- **UI & Build:** React 19, Vite 6, TypeScript 5.8 (strict), Tailwind CSS v4
- **Primitives & Controls:** `@base-ui/react` (Menu, Popover, Dialog, Drawer), `cmdk`, `sonner`, `lucide-react`
- **Data Visualization:** `recharts` (lazy-loaded inside the Capacity chunk)
- **Validation:** `zod` (persisted state and imported JSON validation)
- **Testing:** Vitest, React Testing Library, jsdom

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run strict TypeScript checks without emitting files |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run unit and integration tests via Vitest |

### Dev Fixture Stress Testing

In development mode (`npm run dev`), append `?data=worst` or `?data=empty` (or use the bottom-center dev toggle) to test extreme blueprint names, long hyphenated domains, high traffic values, zero-node topologies, and empty ADR lists. This toggle is stripped from production builds.

## License

MIT — Copyright (c) 2026 Ali Nawaz. See [LICENSE](LICENSE).
