# 19. Architecture Decision Records (Detailed Blueprint)

Project: Design for Scale
Phase: 02 (Architecture Specification)
Baseline commit: `d61c38c`

This file expands the compact project log in `docs/ARCHITECTURE_DECISIONS.md` with full architectural context for Step 02. Both files stay synchronized: ADR-001 through ADR-005 reflect settled baseline choices, and ADR-006 through ADR-010 capture new decisions introduced by the Step 02 blueprint.

---

## ADR-001: Preserve React 19 + Vite 6 + TypeScript 5.8 + Tailwind CSS v4 Stack

- **Status:** Accepted
- **Context:** The platform ships a fast, strictly typed SPA with `@base-ui/react`, `cmdk`, `sonner`, `recharts`, and `zod`.
- **Decision:** Keep the existing frontend stack and evolve architecture inside it rather than rewriting into a different framework.
- **Alternatives Considered:** Immediate migration to Next.js or Astro. Rejected because a framework rewrite delays educational depth, routing fixes, and mobile polish with heavy churn.
- **Consequences:** Clean deploys on Vercel; pure modules in `src/domain/` and `src/data/` remain framework-agnostic if SSR/SSG is ever adopted later.
- **Revisit Trigger:** Organic search traffic requires pre-rendered HTML for 10,000+ QBank pages and static prerender scripts become unmaintainable.

## ADR-002: Sharded Lazy-Loaded Question Bank with Automated Quality Gates

- **Status:** Accepted
- **Context:** The target Question Bank requires 10,000+ unique 15-section technical answers (estimated ~37 MB raw if bundled together).
- **Decision:** Store questions in per-subject TypeScript shards (`src/data/qbank/shards/*.ts`) loaded lazily via dynamic `import()`. Enforce Zod schema validity, minimum word depth per difficulty, code presence for coding/SQL/algorithm items, provenance URL checks, punctuation/phrase lints, and pairwise Jaccard near-duplicate checks (`> 0.78`).
- **Alternatives Considered:** Single monolithic JSON file (rejected: slow load and merge conflicts); external headless CMS from day one (rejected: adds cost and slows local review).
- **Consequences:** Current 19 shards build into 10 to 26 kB lazy chunks with zero startup bloat.

## ADR-003: Plain English, Zero Em/En Dashes, and Honest Provenance Rules

- **Status:** Accepted
- **Context:** Target learners include non-native English speakers; vague AI prose and fabricated company interview claims destroy product credibility.
- **Decision:** New educational content uses simple, direct English, defines terms before reusing them, omits em/en dashes, avoids banned filler phrases, and tags exact provenance (`publicly_documented`, `candidate_reported`, `commonly_reported`, `original_practice`, `company_style_simulation`).
- **Alternatives Considered:** Looser validation to grow counts faster. Rejected because low-quality volume contradicts the platform's purpose.
- **Consequences:** Validator blocks bad batches immediately. Pre-rule legacy files (72 em dashes, 47 en dashes) are cleaned in Milestone M4.

## ADR-004: Honest Multi-Pool Counting and Self-Contained Continuity

- **Status:** Accepted
- **Context:** The repo holds distinct asset pools at unequal depths (69 full QBank answers, 12 Mock Studio scenarios, 65 short lesson prompts, 102 unanswered strings, 13 Level 4 lessons, 1,595 roadmap titles, 8 deep case guides, 32 catalog prompts).
- **Decision:** Track and display each pool separately. Treat repository documents (`PROJECT_STATUS.md`, `ARCHITECTURE_DECISIONS.md`, `CONTENT_PRODUCTION_LEDGER.md`) as the permanent source of truth.
- **Alternatives Considered:** Merging counts into one headline number. Rejected as misleading to learners.
- **Consequences:** Accurate progress dashboards and clean session handoffs.

## ADR-005: Incremental Local-First Persistence Before Optional Cloud Backend

- **Status:** Accepted
- **Context:** Current learner state lives in Zod-validated `localStorage` (`dfs-workbench-v1`, `dfs-learning-v2`). No backend or auth service is deployed yet.
- **Decision:** Ship local JSON export/import backup first (Milestone M1) and wrap persistence behind repository interfaces (`src/services/`) so PostgreSQL + session-cookie auth (Phase B) drops in cleanly later.
- **Alternatives Considered:** Blocking curriculum and UX work behind backend infrastructure. Rejected as premature complexity.
- **Consequences:** Zero hosting cost and offline readiness today; clear migration seam for Phase B.

## ADR-006: Add Real URL Routing Inside the Existing SPA

- **Status:** Proposed (scheduled for Milestone M1)
- **Context:** `src/App.tsx:60` currently uses `useState<PlatformRoute>('home')`, breaking browser Back/Forward, page refreshes, shareable deep links, and URL-based SEO metadata.
- **Decision:** Adopt declarative URL routing (`react-router-dom` v7 in browser mode, or TanStack Router) with clean paths (`/`, `/curriculum/:domain/:lesson`, `/roadmap/:section`, `/qbank`, `/qbank/:id`, `/companies/:slug`, `/labs/:labId`, `/cases/:slug`, `/playground`, `/mock`, `/notes`, `/resources`, `/glossary`), paired with `vercel.json` SPA rewrites, dynamic `document.title`/meta updates, `robots.txt`, and `sitemap.xml`.
- **Alternatives Considered:** Keeping `useState` with hash URLs (`#/...`). Rejected because hash routes hurt readability, analytics, and future SSR/SEO parity.
- **Consequences:** Every lesson, question, company profile, and lab becomes directly shareable and reload-safe. Small dependency addition (~15 kB gzip) justified by core usability.

## ADR-007: Static Metadata Manifest and Sub-Batch Sharding Before 1,000 Questions

- **Status:** Proposed (scheduled for Milestone M3)
- **Context:** `QBankBrowser` currently calls `loadAllQBankQuestions()` on mount. That works at 69 items, but at 10,000 items it would download ~37 MB of full answer bodies just to render a filterable list.
- **Decision:** Generate a compact build-time `qbank-manifest.json` (summary fields only: `id`, `slug`, `prompt`, `subject`, `subtopic`, `difficulty`, `type`, `provenance`, `tags`, `hasCode`, `hasDiagram`) and split large subject shards into ~100-item sub-batch chunks (`<subject>-01.ts`, `<subject>-02.ts`). Load a single sub-batch chunk (or call Phase B `/api/v1/qbank/questions/:id`) only when the learner opens a question.
- **Alternatives Considered:** Keeping per-subject monolithic shards forever. Rejected because 1,500 DSA questions in one chunk would exceed 5 MB raw.
- **Consequences:** Browsing and filtering stay instant even on budget phones at 10,000+ records.

## ADR-008: Strict Sandboxed Visual Diagram Rendering for Mermaid and Responsive SVGs

- **Status:** Proposed (scheduled for Milestone M2)
- **Context:** `QuestionDetailReader` currently prints `diagramMermaid` inside a raw `<CodeBlock language="mermaid">`, and `technical-diagram.tsx` compresses a `680px` wide SVG down to tiny ~4.2px text on 320px phones.
- **Decision:** Wrap inline SVGs inside horizontal scroll containers (`min-w-[540px]`, smooth touch scrolling, clear caption) and render Mermaid sources through a lazily imported Mermaid engine configured with `securityLevel: 'strict'`, `htmlLabels: false`, and theme-matched dark/light tokens, keeping a clean source-code toggle fallback for accessibility and printing.
- **Alternatives Considered:** Rendering Mermaid with `securityLevel: 'loose'` (rejected: XSS risk) or replacing all Mermaid diagrams with hand-coded PNGs (rejected: blurry, un-themed, heavy repo binaries).
- **Consequences:** Visual diagrams become readable on 320px phones and QBank diagrams actually render visually without enlarging the initial app bundle.

## ADR-009: Unified Repository Adapter Pattern for Phase A to Phase B Migration

- **Status:** Proposed (scheduled for Milestone M3/M8)
- **Context:** Components should not directly couple to `localStorage` keys or dynamic shard imports when a future PostgreSQL API is planned.
- **Decision:** Define typed interfaces (`CurriculumRepository`, `QBankRepository`, `LearningStateRepository`) matching `docs/architecture/17_API_AND_SERVICE_CONTRACTS.md`, implemented first by local adapters and later swappable to HTTP adapters behind a build/runtime flag.
- **Alternatives Considered:** Direct `fetch()` or `localStorage` calls inside React components. Rejected because it scatters migration work and breaks unit testability.
- **Consequences:** Clean separation of concerns and predictable backup/sync behavior.

## ADR-010: Navigation Ceiling and Mobile "More" Sheet

- **Status:** Proposed (scheduled for Milestone M2)
- **Context:** `PlatformMobileNav` currently renders 6 items and omits `Notes` and `Resources`, leaving mobile learners unable to reach core saved workspace features.
- **Decision:** Cap the mobile bottom bar at 5 primary items (`Home`, `Learn`, `QBank`, `Labs`, `More`) where `More` opens an accessible bottom sheet containing `Roadmap`, `Cases`, `Playground`, `Mock Studio`, `Notes`, `Resources`, `Glossary`, and `Search`, with `>= 44px` coarse-pointer targets and safe-area bottom padding.
- **Alternatives Considered:** Cramming 8 icons into a 320px bottom bar. Rejected because targets shrink to ~40px wide with unreadable labels.
- **Consequences:** Complete feature parity on mobile phones with comfortable thumb reach.
