# Technical Architecture — Design for Scale

## Current Stack (Preserved & Evolved)

Following the rule to preserve working repository foundations:

- **UI Runtime:** React 19 + TypeScript 5.8 (strict mode)
- **Bundler:** Vite 6 with route/section lazy loading and manual vendor chunking
- **Styling:** Tailwind CSS v4 + CSS custom properties (curated dark default + independently tuned light theme)
- **Accessible Primitives:** `@base-ui/react` (Menu, Popover, Dialog, Drawer)
- **Command Search:** `cmdk` (zero-animation `⌘K` / `Ctrl+K` global search)
- **Toasts:** `sonner`
- **Charts:** `recharts` (lazy-loaded inside Capacity Estimator, mount animations disabled)
- **Validation:** `zod` (persisted state, JSON import/export, curriculum data integrity)
- **Testing:** Vitest + React Testing Library + jsdom

## Modular Architecture

```
src/
├── data/
│   ├── curriculum/          # Typed, version-controlled Domain → Module → Topic → Lesson data
│   │   ├── types.ts         # Structured 13-part Lesson, Path, Lab, CaseStudy, Interview, Resource types
│   │   ├── domains.ts       # 10 Domains + Module tree covering CS, Networking, DB, Distributed, AI, Cloud, Leadership
│   │   ├── lessons.ts       # Deep, technically accurate 13-part lessons
│   │   ├── paths.ts         # 10 structured learning paths with sequenced lessons & objectives
│   │   ├── case-studies.ts  # 8 real-world system design scenarios with evaluation rubrics
│   │   ├── interviews.ts    # Multi-category interview questions + mock interview scripts
│   │   └── resources.ts     # Verified RFCs, papers, books, and official documentation
├── domain/                  # Pure simulation & calculation engines (zero React imports)
│   ├── engine.ts            # Capacity math, topology traffic propagation, SPOF & SLA analyzer
│   ├── evaluator.ts         # Multi-criteria system design scenario rubric evaluator
│   ├── search.ts            # Weighted fuzzy/typo-tolerant global search across all entities
│   ├── assistant.ts         # Grounded curriculum tutor (5 modes) + LLM provider interface
│   ├── catalog.ts           # Infrastructure node defaults
│   ├── schema.ts            # Zod runtime schemas
│   ├── presets.ts           # Blueprint presets
│   └── spec-export.ts       # Markdown RFC & ADR ranking generator
├── state/
│   ├── learning-store.tsx   # Progress, quiz scores, weak topics, streaks, bookmarks, notes, saved resources
│   └── workbench-store.tsx  # Topology canvas, capacity inputs, ADRs, blueprint persistence
└── components/
    ├── theme-provider.tsx
    ├── ui/                  # Shared accessible primitives (Button, Badge, Field, CodeBlock, Callout)
    ├── shell/               # Unified nav bar, mobile drawer, BrandMark, ErrorBoundary, global Search Palette
    ├── home/                # Hero Request Lifecycle Map + editorial platform overview
    ├── dashboard/           # Action-first learner home
    ├── curriculum/          # Curriculum Explorer, Learning Paths, 3-column 13-part Lesson Reader
    ├── labs/                # 6 interactive visual learning labs
    ├── playground/          # Existing Topology/Capacity/Trade-offs/Spec workbench + Case Study Rubric
    ├── interviews/          # Interview Prep & Mock Interview Simulator
    ├── resources/           # Curated Reference Library
    └── assistant/           # Contextual Study Assistant Drawer
```

## Planned Production Backend Evolution

When upgrading from local-first to multi-user cloud deployment:
1. **API Layer:** Modular Node/TypeScript service (or Next.js BFF) exposing typed REST/RPC endpoints with server-side validation for progress, assessments, blueprints, and CMS publishing workflows.
2. **Persistence:** PostgreSQL (see `docs/DATABASE_SCHEMA.md`) + Redis for rate limiting, sessions, and ephemeral simulation/search caching.
3. **Auth & RBAC:** Session cookies (`HttpOnly`, `Secure`, `SameSite=Lax`), OAuth/email verification, roles (`learner`, `author`, `reviewer`, `admin`).
4. **AI Gateway:** Server-side provider abstraction behind `StudyAssistantProvider` with retrieval-augmented grounding against published lessons, prompt injection filtering, per-user rate limits, and token budgets.
5. **Code Sandbox:** Isolated ephemeral containers (gVisor/Firecracker) with strict CPU/RAM/network/filesystem quotas — never run learner code on the app server.
6. **Observability:** Structured logging, OpenTelemetry traces, error tracking, automated DB backups.
