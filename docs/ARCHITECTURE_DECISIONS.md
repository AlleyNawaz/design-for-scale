# Architecture Decision Records: Design for Scale

This log records settled technical and content architecture decisions so future sessions build forward consistently without re-debating resolved choices unless new technical evidence emerges.

---

## ADR-001: Preserve React 19 + Vite 6 + TypeScript 5.8 + Tailwind CSS v4 Stack

- **Status:** Accepted
- **Context:** The platform already ships a fast, strictly typed React 19 + Vite 6 + Tailwind v4 SPA with `@base-ui/react`, `cmdk`, `sonner`, `recharts`, and `zod`.
- **Decision:** Keep the existing frontend stack and improve architecture inside it (adding URL routing, manifest-based lazy loading, and optional future backend API) rather than rewriting into a different framework.
- **Alternatives considered:** Migrating immediately to Next.js or Remix. Rejected for now because a full framework rewrite would delay real educational content and mobile fixes with unnecessary churn.
- **Consequences:** Client-side SPA deploys effortlessly on Vercel with `vercel.json` rewrites; if full SSR/SSG becomes required for large-scale organic SEO later, the clean data modules in `src/data/` and pure domain engines in `src/domain/` migrate cleanly.

---

## ADR-002: Sharded Lazy-Loaded Question Bank with Automated Quality Gates

- **Status:** Accepted
- **Context:** The target Question Bank requires at least 10,000 complete 15-section technical answers. Bundling them into one JS file would bloat startup memory (estimated ~37 MB raw) and freeze phones.
- **Decision:** Store questions in per-subject TypeScript shards (`src/data/qbank/shards/*.ts`) loaded dynamically via `import()`. Validate every batch with Zod (`src/domain/qbank-schema.ts`), minimum word depth per difficulty, mandatory code for coding/SQL/algorithm types, provenance URL enforcement, em/en dash lint, filler-phrase lint, and pairwise Jaccard near-duplicate checking (`> 0.78`). Before crossing ~1,000 questions, introduce a static metadata manifest (`qbank-manifest.json`) and ~100-item sub-batch shards (or move behind a PostgreSQL full-text search API).
- **Alternatives considered:** Storing all questions in one giant JSON file (rejected: slow load, hard code review, git merge conflicts). Storing only titles and links (rejected: violates core teaching requirement).
- **Consequences:** Every shard currently emits as its own 10 to 26 kB lazy Vite chunk. Adding new validated batches requires zero new React page components.

---

## ADR-003: Plain English, No Em/En Dashes, and Honest Provenance Rules

- **Status:** Accepted
- **Context:** Students include non-native English speakers, and AI-style repetitive prose or fabricated company interview claims damage trust.
- **Decision:** All newly authored educational content must use simple, direct English, define terms before repeating them, avoid banned filler phrases, avoid em dashes and en dashes in prose, and carry accurate provenance labels (`publicly_documented`, `candidate_reported`, `commonly_reported`, `original_practice`, `company_style_simulation`). `publicly_documented` and `candidate_reported` records are blocked by validator unless backed by a real source URL.
- **Alternatives considered:** Relaxing validation rules to hit 10,000 faster. Rejected because low-quality or duplicate entries defeat the product goal.
- **Consequences:** Automated scripts catch style and provenance regressions immediately. Legacy pre-rule files (72 em dashes, 47 en dashes) will be cleaned incrementally during revision passes.

---

## ADR-004: Honest Multi-Pool Counting and Self-Contained Continuity

- **Status:** Accepted
- **Context:** The repo contains distinct content pools at different depths (69 full 15-section QBank answers, 12 Mock Studio scenarios, 65 short lesson prompts, 102 unanswered roadmap strings, 13 Level 4 lessons, 1,595 raw roadmap strings, 8 deep case guides vs 32 catalog prompts).
- **Decision:** Never combine pools of unequal depth into one inflated number. Track exact verified counts in `docs/CONTENT_PRODUCTION_LEDGER.md` and `docs/PROJECT_STATUS.md`, and treat the repository docs as the permanent source of truth across sessions.
- **Alternatives considered:** Counting raw syllabus titles or unanswered strings as "complete lessons" or "complete questions". Rejected as misleading.
- **Consequences:** Every future session resumes directly from accurate repository state with zero manual handoffs required.

---

## ADR-005: Incremental Local-First Persistence Before Optional Cloud Backend

- **Status:** Accepted
- **Context:** Current state persists locally via Zod-validated `localStorage` (`dfs-workbench-v1`, `dfs-learning-v2`). No backend database or auth server is live yet.
- **Decision:** Add local JSON backup/restore first (Milestone M1) to protect learner progress immediately, while keeping the reference PostgreSQL DDL (`docs/DATABASE_SCHEMA.md`) ready for an optional future cloud sync phase once auth/hosting is explicitly requested.
- **Alternatives considered:** Blocking all educational progress until auth and microservices are built. Rejected as unnecessary premature infrastructure.
- **Consequences:** Zero server operating cost and instant offline-friendly responsiveness today, with a clean schema boundary for future sync.

---

## ADR-006: Declarative URL Routing Inside the Existing SPA

- **Status:** Proposed (Milestone M1)
- **Context:** `src/App.tsx:60` uses `useState<PlatformRoute>('home')`, breaking Back/Forward, page refresh retention, deep links, and URL-based SEO metadata.
- **Decision:** Add clean browser URL routing (`react-router-dom` v7 or TanStack Router) with `vercel.json` SPA rewrites, dynamic `<title>`/meta updates, `robots.txt`, and `sitemap.xml`.
- **Alternatives considered:** Hash URLs (`#/...`). Rejected due to weaker shareability and poor SEO parity.
- **Consequences:** Every lesson, question, company track, and lab gets a durable, shareable URL.

---

## ADR-007: Build-Time QBank Manifest and Sub-Batch Shards

- **Status:** Proposed (Milestone M3)
- **Context:** `QBankBrowser` calls `loadAllQBankQuestions()` on mount, which works at 69 records but projects ~37 MB raw at 10,000 records.
- **Decision:** Generate `qbank-manifest.json` (summary rows only) at build time and split large subject shards into ~100-item sub-batch chunks loaded on demand when a learner opens a question.
- **Alternatives considered:** Keeping one monolithic file per subject. Rejected because 1,500 DSA records in one chunk would stall low-end phones.
- **Consequences:** Instant catalog filtering and pagination even at 10,000+ entries.

---

## ADR-008: Strict Lazy Mermaid Renderer and Scrollable Inline SVGs

- **Status:** Proposed (Milestone M2)
- **Context:** `QuestionDetailReader` prints `diagramMermaid` inside a raw code block, and `technical-diagram.tsx` shrinks 680px wide diagrams to tiny text on 320px phones.
- **Decision:** Wrap inline SVGs in scrollable `min-w-[540px]` containers and lazily import Mermaid configured with `securityLevel: 'strict'` and `htmlLabels: false`, plus a source-code fallback toggle.
- **Alternatives considered:** `securityLevel: 'loose'` (rejected: XSS risk) or static PNG binaries (rejected: blurry, un-themed).
- **Consequences:** Readable diagrams on phones and real visual rendering without bloating the initial bundle.

---

## ADR-009: Repository Adapter Seam Between Phase A and Phase B

- **Status:** Proposed (Milestone M3/M8)
- **Context:** Direct `localStorage` and shard imports inside React components complicate future PostgreSQL API migration.
- **Decision:** Introduce `src/services/` repository interfaces (`CurriculumRepository`, `QBankRepository`, `LearningStateRepository`) matching `docs/architecture/17_API_AND_SERVICE_CONTRACTS.md`.
- **Alternatives considered:** Scattering `fetch()` calls across UI views. Rejected because it breaks modularity and unit testing.
- **Consequences:** Local-first today, clean HTTP adapter swap in Phase B.

---

## ADR-010: Five-Slot Mobile Bottom Navigation with Accessible More Sheet

- **Status:** Proposed (Milestone M2)
- **Context:** `PlatformMobileNav` currently renders 6 slots and omits `Notes` and `Resources`.
- **Decision:** Cap mobile bottom navigation at 5 primary tabs (`Home`, `Learn`, `QBank`, `Labs`, `More`) where `More` opens an accessible bottom sheet listing `Roadmap`, `Cases`, `Playground`, `Mock Studio`, `Notes`, `Resources`, `Glossary`, and `Search`, enforcing `>= 44px` coarse-pointer targets.
- **Alternatives considered:** Squeezing 8 icons into a 320px bar. Rejected due to cramped targets and unreadable labels.
- **Consequences:** Full mobile parity with comfortable thumb ergonomics.

---

## ADR-011: Canonical Machine-Readable Curriculum DAG and Generated Syllabi

- **Status:** Accepted (Step 03)
- **Context:** Hand-editing 24 interconnected curriculum Markdown documents risks drifted IDs, mismatched study hours, missing prerequisites, and circular course dependencies.
- **Decision:** Keep `docs/curriculum/curriculum-data.json` as the single canonical source of truth validated by `docs/curriculum/validate.mjs` (Kahn topological sort, unique IDs, zero orphan courses, non-empty modules, zero em/en dashes), and derive human-readable tables directly from it.
- **Alternatives considered:** Maintaining 24 independent Markdown files manually. Rejected due to high maintenance cost and silent consistency drift.
- **Consequences:** Every ID, prerequisite edge (76 course, 238 lesson), hour total (694h), and existing repo mapping stays 100% synchronized.

---

## ADR-012: Language-Agnostic Core Courses and 25 Core + 15 Extension Case Studies

- **Status:** Accepted (Step 03)
- **Context:** Duplicating full courses separately for C, C++, Java, Python, and JavaScript inflates syllabus bloat without teaching new computer science principles; meanwhile, the original roadmap lists 40 system design problems while Step 03 requires 25 core case studies.
- **Decision:** Teach programming fundamentals, algorithms, and patterns conceptually once with targeted multi-language comparisons where runtime semantics diverge. Author full syllabus lessons for the 25 core systems (`LES-133`..`LES-157`) and preserve the remaining 15 original catalog problems (`p-1`..`p-40`) explicitly as mapped extension case studies in `docs/curriculum/21_ORIGINAL_27_SECTION_ROADMAP_COVERAGE.md`.
- **Alternatives considered:** Dropping 15 original problems or creating 5 duplicate language tracks. Rejected as either lossy or repetitive.
- **Consequences:** Academically coherent curriculum with 100% original roadmap preservation.

---

## ADR-013: Sharded Structured v2 Lessons with Runtime Verification Gate

- **Status:** Accepted (Step 04)
- **Context:** Scaling to 160 full 16-section university-grade lessons requires strict Zod validation, honest lifecycle tracking (`draft`, `in_review`, `approved`, `published`, `needs_revision`, `archived`), lazy loading, and clear separation from the 13 legacy Level 4 lessons.
- **Decision:** Store v2 lessons in per-course lazy shards under `src/data/lessons-v2/shards/`, validate with both `LessonV2Schema` and `scripts/validate-lessons.mjs` (`npm run validate:lessons`), require exact `LES-xxx` Step 03 IDs, and set `executionVerified: true` strictly after running the snippet in the stated runtime.
- **Alternatives considered:** Overwriting legacy `src/data/curriculum/` immediately (rejected: risks breaking existing tests and loses honest migration tracking).
- **Consequences:** Initial shell bundle stays small while each new course shard drops in cleanly with automated coverage reporting (`docs/content/content-inventory.json`).

---

## ADR-014: Safe Semantic React Diagram Renderer and Mobile SVG Floor

- **Status:** Accepted (Step 04)
- **Context:** Lesson diagrams must work cleanly in dark/light modes, remain readable on 320px phones, stay accessible to screen readers, and avoid XSS risks.
- **Decision:** Render structured v2 diagrams (`flowchart`, `sequence`, `architecture`, `memory`, `state`, `comparison`) via React JSX inside `overflow-x-auto` containers (`StructuredDiagram`) with mandatory caption and textual explanation, and add `min-w-[560px]` to legacy inline SVGs in `src/components/edu/technical-diagram.tsx`.
- **Alternatives considered:** Injecting raw HTML strings (rejected: XSS surface).
- **Consequences:** Crisp mobile readability and zero HTML injection surface.

---

## ADR-015: Consolidate Overlapping Foundation Subjects into Canonical Step 03 IDs

- **Status:** Accepted (Step 05)
- **Context:** Step 05 names 12 foundation courses including *Number Systems*, *Linux & CLI*, and *CS Problem Solving*, which already map directly onto canonical Step 03 courses (`CRS-01`, `CRS-09`, and `CRS-03..CRS-07`).
- **Decision:** Keep canonical Step 03 IDs as the sole course identifiers (zero duplicate courses), dedicating explicit foundation reports (`02` through `12`) to document each requested subject cleanly.
- **Alternatives considered:** Adding duplicate `CRS-40..42` entries overlapping `LES-002/003/005/006/041..043`. Rejected because duplicate courses break prerequisite clarity and inflate progress metrics.
- **Consequences:** Clean 13-course CS Foundation slice (`60 / 160` published lessons) with zero duplicate IDs.

---

## ADR-016: Canonical Step 06 SE Programme and Standalone Node-Tested Reference Projects

- **Status:** Accepted (Step 06)
- **Context:** Step 06 spans programming paradigms, OOP, FP, SOLID, GoF/app patterns, Clean Code, LLD, Clean/Hexagonal Architecture, DDD, SDLC, Git, testing, debugging, and technical docs, plus 6 complete application projects and interactive tools.
- **Decision:** Extend canonical Step 03 IDs with **5 newly completed courses** (`CRS-10`, `CRS-11`, `CRS-24`, `CRS-36`, `CRS-39` -> `15` new 16-section lessons) while referencing already-complete Step 05 courses (`CRS-01`, `CRS-03`, `CRS-12`) with zero duplicate IDs. Keep the 6 zero-dependency reference projects under `examples/se-projects/` tested via native `node --test` (`npm run test:examples`, excluded from Vitest and Vite client bundles). Expand interactive browser labs from `12 -> 14` (`solid-patterns`, `git-refactoring`).
- **Alternatives considered:** Bundling full project source suites into the browser SPA (rejected: bloats bundle size) or inventing duplicate `CRS-40+` course IDs (rejected: violates `ADR-015`).
- **Consequences:** Clean `18 / 39` completed courses (`75 / 160` published lessons), zero client bundle bloat, and independently runnable reference projects.

---

## ADR-017: Canonical Step 07 Database Programme, SQLite Verification & Educational Simulators

- **Status:** Accepted (Step 07)
- **Context:** Step 07 requests 13 database tracks spanning SQL, PostgreSQL/MySQL internals, storage engines, query optimization, MVCC/ACID, NoSQL, distributed replication, sharding, reliability/PITR, and security, plus interactive labs and projects. Local sandbox provides `sqlite3 3.54.0` and `node v26.15.1` (no `psql`/`mysql`/`redis-cli`/`mongosh`).
- **Decision:** Extend canonical Step 03 IDs with **4 newly completed courses** (`CRS-14`, `CRS-15`, `CRS-21`, `CRS-22` -> `17` new 16-section lessons) alongside Step 05 `CRS-13` (zero duplicate IDs). Execute all SQLite SQL examples and 6 projects under `examples/db-projects/` live via `sqlite3 3.54.0` + `node --test` (`npm run test:examples`). Explicitly label PostgreSQL/MySQL/NoSQL browser simulators (`sql-mvcc-lab`, `storage-sharding-lab`) as educational models rather than server engines.
- **Alternatives considered:** Fabricating `psql`/`mysql` execution results or claiming browser JS is a full SQL server (rejected: violates honesty rule `ADR-004`).
- **Consequences:** Clean `22 / 39` completed courses (`92 / 160` published lessons), `16` interactive browser labs, and `12 / 12` verified SE + DB standalone projects.

---

## ADR-018: Canonical Step 08 Networking, Web, Backend & API Programme

- **Status:** Accepted (Step 08)
- **Context:** Step 08 spans networking, IP/routing, TCP/UDP/QUIC, DNS, TLS, HTTP, browser engineering, web architecture, backend servers/frameworks, REST/GraphQL/gRPC/webhooks, auth/OAuth/OIDC, real-time, file uploads, OWASP security, and reliability. `CRS-16` and `CRS-17` were already published in Step 05.
- **Decision:** Extend canonical Step 03 IDs with **4 newly completed courses** (`CRS-18`, `CRS-19`, `CRS-20`, `CRS-29` -> `14` new 16-section lessons) alongside Step 05 `CRS-16..17`. Keep 8 zero-dependency tested backend reference services in `examples/backend-projects/` (`npm run test:examples` -> `20 / 20`). Add `http-dns-lab` and `auth-browser-lab` browser labs (`LAB_CATALOG` `16 -> 18`).
- **Alternatives considered:** Duplicating `CRS-16`/`CRS-17` courses (rejected: violates `ADR-015`).
- **Consequences:** Clean `26 / 39` completed courses (`106 / 160` published lessons), `102 / 106` runtime-verified code examples, and `18` interactive labs.

---

## ADR-019: Canonical Step 09 Scalability, Cloud Multi-Region & SRE Programme

- **Status:** Accepted (Step 09)
- **Context:** Step 09 spans scalability, capacity estimation, Little/Amdahl/tail latency, Redis/caching/stampedes, CDNs, load balancing, traffic control, multi-region cloud architecture, observability, SLOs, postmortems, and chaos engineering. Earlier pillars (`CRS-05`, `CRS-17`, `CRS-19`, `CRS-21`, `CRS-22`) were already complete.
- **Decision:** Extend canonical Step 03 IDs with **3 newly completed courses** (`CRS-23`, `CRS-25`, `CRS-28` -> `10` new 16-section lessons) plus pure tested math engine `src/domain/scalability-math.ts`, 8 tested scalability projects (`examples/scalability-projects/`), and 2 interactive browser labs (`capacity-tail-lab`, `stampede-cdn-lab` -> `20` total).
- **Alternatives considered:** Half-completing `CRS-37`/`CRS-38` case study courses (rejected: keep courses cleanly `100%` complete or honestly `not_started`).
- **Consequences:** Clean `29 / 39` completed courses (`116 / 160` published lessons), `44` honestly `not_started`, `20` interactive labs, and `28 / 28` standalone tested projects.

---

## ADR-020: Step 10 Distributed Systems Lab, Engine, Reference & QBank Expansion

- **Status:** Accepted (Step 10)
- **Context:** Canonical Step 03 distributed systems courses `CRS-21` (`LES-087..090`) and `CRS-22` (`LES-091..095`) were already published and verified, while `validate-lessons.mjs` enforces the 160 approved Step 03 lesson IDs. However, learners still lacked deterministic simulation engines for Raft/clocks/2PC/Saga/fencing/retries, expanded distributed labs, standalone DS projects, searchable 40-concept/15-case/40-glossary references, and deeper DS QBank coverage.
- **Decision:** Reuse `CRS-21` and `CRS-22` with zero duplicate course or `LES-161+` IDs. Add pure tested `src/domain/ds-sim-engines.ts`, **6 new interactive labs** (`LAB_CATALOG` `20 -> 26`, mapping all 14 requested simulations together with `quorum-cap`, `consistent-hashing`, `message-queue`), **8 tested standalone DS projects** (`examples/ds-projects/` -> `36 / 36`), searchable `src/data/distributed-systems/reference.ts` (`40` concepts, `15` hypothetical case studies, `40` glossary terms wired into `searchPlatform`), and **8 new validated 15-section QBank questions** (`ds-0005..ds-0012` -> `77` total, `12` in `distributed-systems`, honest `original_practice` provenance).
- **Alternatives considered:** Inventing 12 duplicate distributed systems courses outside Step 03 DAG (rejected: violates `ADR-011` and breaks `validate-lessons.mjs`). Half-writing `CRS-38` case studies or `CRS-31` Kafka (rejected: `CRS-31` belongs to Step 11).
- **Consequences:** Zero schema drift, `29 / 39` complete approved courses (`116 / 160` published lessons, `44` `not_started`), `26` interactive labs, `36 / 36` tested projects, `77` validated QBank questions, and `66 / 66` Vitest tests passing.

---

## ADR-021: Canonical Step 11 Messaging, Kafka, Event-Driven & Streaming Programme

- **Status:** Accepted (Step 11)
- **Context:** Step 03 approved course `CRS-31` (`LES-119`, `LES-120`, `LES-121`) was `not_started`, and the platform needed complete Kafka/RabbitMQ/Event Sourcing/CQRS/Stream Processing labs, standalone projects, searchable concept/case/glossary references, and deeper QBank coverage.
- **Decision:** Complete canonical `CRS-31` (`src/data/lessons-v2/shards/messaging-kafka.ts`, `3 / 3` Node 26 verified code examples) with zero duplicate courses. Add pure tested `src/domain/messaging-sim-engines.ts`, **6 new interactive labs** (`LAB_CATALOG` `26 -> 32`, covering all 16 requested simulations with reused `message-queue`, `ds-retry-delivery-log`, `ds-2pc-saga`), **10 tested messaging projects** (`examples/messaging-projects/` -> `46 / 46`), searchable `src/data/messaging/reference.ts` (`45` concepts, `18` hypothetical cases, `45` glossary entries), and **+8 QBank answers** (`de-0004..de-0011` -> `85` total, `11` in `data-engineering`).
- **Alternatives considered:** Duplicating 15 non-canonical courses outside Step 03 DAG (rejected: violates `ADR-011`).
- **Consequences:** `30 / 39` complete approved courses (`119 / 160` published lessons, `41` `not_started`), `115 / 119` verified code examples, `32` interactive labs, `46 / 46` tested projects, `85` validated QBank answers, and `79 / 79` Vitest tests passing.

---

## ADR-022: Canonical Step 12 Cloud Computing, Containers/K8s, IaC & Infra Security Programme

- **Status:** Accepted (Step 12)
- **Context:** Canonical `CRS-25` (`LES-102..104`) was already complete; `CRS-26` (`LES-105..107` Docker/K8s), `CRS-27` (`LES-108..109` Terraform/GitOps/Deploys), and `CRS-30` (`LES-117..118` Zero-Trust/mTLS/Supply-Chain) remained `not_started`.
- **Decision:** Complete `CRS-26`, `CRS-27`, and `CRS-30` (`7` new 16-section lessons, keeping Dockerfile/YAML snippets honestly `executionVerified: false` while Node-verifying `LES-108/109/117/118`). Add pure tested `src/domain/cloud-sim-engines.ts`, **6 new interactive labs** (`LAB_CATALOG` `32 -> 38`, covering all 18 requested simulations with reused labs), **12 local zero-cost tested cloud projects** (`examples/cloud-projects/` -> `58 / 58`), searchable `src/data/cloud/reference.ts` (`35` concepts, `20` hypothetical cases, `53` glossary entries, `16` AWS/Azure/GCP mappings, `10` prep guides), and **+8 QBank answers** (`cd-0004..cd-0011` -> `93` total, `11` in `cloud-devops`).
- **Alternatives considered:** Duplicating 18 non-canonical cloud courses outside Step 03 DAG (rejected: violates `ADR-011`). Hardcoding live provider pricing (rejected: violates accuracy/spending safety rules).
- **Consequences:** `33 / 39` complete approved courses (`126 / 160` published lessons, `34` `not_started`), `119 / 126` verified code examples, `38` interactive labs, `58 / 58` tested projects, `93` validated QBank answers, and `91 / 91` Vitest tests passing. Note: Vite `index` bundle reached `497.86 kB` (just under 500 kB); lazy-splitting reference libraries is queued for Step 13.

---

## ADR-023: Canonical Step 13 DevOps, Linux, CI/CD, Containers & Platform Engineering Programme

- **Status:** Accepted (Step 13)
- **Context:** Step 03 pillars `CRS-09` (`LES-040..043`), `CRS-12` (`LES-051..054`), `CRS-26` (`LES-105..107`), `CRS-27` (`LES-108..109`), `CRS-28` (`LES-110..113`), and `CRS-30` (`LES-117..118`) were already published. Meanwhile, the Vite `index` chunk had climbed to `497.86 kB`, and learners still lacked interactive simulations for POSIX `chmod`/`systemd`, CI gates, Docker layer caches, K8s scheduling/RBAC, Ansible idempotency, Cosign admission/DORA metrics, standalone DevOps projects, searchable incident simulations, and the 100-question QBank milestone.
- **Decision:** Reuse all six canonical Step 03 pillars with zero duplicate courses or `LES-161+` IDs. Split `distributed-systems`, `messaging`, `cloud`, and `devops` reference modules into a dedicated `reference-libraries` Vite manual chunk (`90.16 kB`), lowering `index` from `497.86 kB` to `420.31 kB`. Add pure tested `src/domain/devops-sim-engines.ts`, **6 new interactive labs** (`LAB_CATALOG` `38 -> 44`, mapping 24 requested simulations with reused `os-scheduling`, `git-refactoring`, `cloud-iac-finops`, `cloud-az-autoscale`), **13 tested standalone projects** (`examples/devops-projects/` -> `71 / 71`, including POSIX `02-health-check.sh` checked with `sh -n`), searchable `src/data/devops/reference.ts` (`18` `educational_simulation` incident cases + `30` unique glossary/concept entries), and **+8 QBank answers** (`os-0007..0010` + `cd-0012..0015` -> `101` total, crossing the 100-question milestone with `original_practice` provenance). Keep Step 13 commits local only until explicitly authorized to push.
- **Alternatives considered:** Adding 15 non-canonical DevOps courses outside the Step 03 DAG (rejected: violates `ADR-011`). Pretending browser labs execute real `chmod`/`docker`/`kubectl`/`terraform` commands (rejected: violates accuracy and safety standards). Using DORA metrics to score individuals (rejected: explicitly warned against in `computeDora`).
- **Consequences:** `33 / 39` complete approved courses (`126 / 160` published lessons, `34` `not_started`), `119 / 126` verified code examples, `44` interactive labs, `71 / 71` tested projects (`260.53 ms`), `101` validated QBank answers (`26 beg / 50 int / 15 adv / 10 exp`), `103 / 103` Vitest tests (`25 / 25` files), and clean Vite build in `2.58 s` (`index` `420.31 kB`, `reference-libraries` `90.16 kB`).

---

## ADR-024: Dedicated Lazy-Loaded Cybersecurity Programme Chunk (`src/data/cybersecurity/`)

- **Status:** Accepted (Step 14)
- **Context:** Step 14 requires 20 comprehensive cybersecurity courses (`CYB-01..20`), 30 interactive labs, 15 tested projects, 20 case studies, 34 diagrams, and expanded QBank answers without corrupting canonical Step 03 `curriculum-data.json` IDs (`LES-001..LES-160`) or bloating the startup `index` bundle.
- **Decision:** Store the 20-course Cybersecurity Engineering programme under `src/data/cybersecurity/` split into a dedicated Vite manual chunk (`cybersecurity-data`, `166.44 kB`), keeping `src/data/lessons-v2/shards/` strictly canonical with Step 03 (`126 / 160` published, `0` errors). Expose all 30 interactive labs inside `CyberLabsSuite` via a track switcher inside `LabsView` (`44` core + `30` cybersecurity) and expose the 20 courses, 15 projects, 20 case studies, 34 diagrams, and 31 glossary entries inside a lazy `Cybersecurity` tab in `CurriculumView`. Keep 15 runnable zero-dependency security projects in `examples/security-projects/` (`86 / 86` total tests passing) and expand `src/data/qbank/shards/security.ts` from `3 -> 21` validated 15-section answers (`119` total).
- **Alternatives considered:** Appending `CYB-*` entries directly into `curriculum-data.json` (rejected: alters Step 03 canonical DAG baseline). Cramming 30 additional pills into the existing 44-item `LAB_CATALOG` tablist (rejected: hurts mobile/desktop navigation clarity).
- **Consequences:** Zero Step 03 schema drift, `index` chunk stays at `420.35 kB`, all 111 Vitest tests and 86 standalone example project tests pass, and local commits remain unpushed awaiting user authorization.

---

## ADR-025: Dedicated Lazy-Loaded SRE Programme Chunk (`src/data/sre/`)

- **Status:** Accepted (Step 15)
- **Context:** Step 15 adds 20 SRE courses (`SRE-01..20`), 30 interactive reliability labs, 15 standalone modules, 20 case studies, 33 diagrams, 27 glossary terms, and expanded SRE QBank answers without duplicating Step 03 `CRS-28` (`LES-110..113`) or inflating the startup bundle.
- **Decision:** Mirror `ADR-024` by storing the SRE programme under `src/data/sre/` split into its own Vite manual chunk (`sre-data`, `110.46 kB`). Add pure math/simulation engine `src/domain/sre-sim-engines.ts`, expose all 30 labs inside `SreLabsSuite` via a track switcher inside `LabsView` (`44 core + 30 cyber + 30 SRE = 104`), expose the curriculum inside a lazy `SRE (20 Courses)` tab in `CurriculumView`, add 15 modules in `examples/sre-projects/`, and expand `src/data/qbank/shards/sre.ts` from `3 -> 15` validated answers (`131` total).
- **Alternatives considered:** Appending `SRE-*` courses into `curriculum-data.json` (rejected: violates Step 03 canonical DAG baseline).
- **Consequences:** Zero schema drift, `index` stays at `421.43 kB`, `119 / 119` Vitest tests (`29 / 29` files) and `89 / 89` standalone node tests (`101` modules) pass, clean Vite build in `2.56 s`. Local commits only (not pushed).

---

## ADR-026: Complete Canonical `CRS-32` + Lazy `de-data` Programme Chunk

- **Status:** Accepted (Step 16)
- **Context:** Step 03 approved course `CRS-32` (`LES-122`, `LES-123`) remained `not_started`, and Step 16 requests a 20-course Data Engineering, Warehousing, Lakehouse, Spark, and Stream Processing programme with 30 labs, 15 projects, 20 case studies, 36 diagrams, and expanded QBank answers.
- **Decision:** Complete canonical `CRS-32` (`src/data/lessons-v2/shards/data-engineering.ts`, `2 / 2` Node 26 verified -> `34 / 39` courses, `128 / 160` published lessons, `121 / 128` verified code). Store the 20-course programme under `src/data/data-engineering/` split into Vite manual chunk `de-data` (`89.68 kB`). Add pure simulation engine `src/domain/de-sim-engines.ts`, expose 30 labs inside `DeLabsSuite` via a track switcher in `LabsView` (`134` total sims), add lazy `Data Eng (20 Courses)` tab in `CurriculumView`, add 15 modules in `examples/data-engineering-projects/` (`116` total modules, `92 / 92` node tests), and expand `src/data/qbank/shards/data-engineering.ts` from `11 -> 19` validated answers (`139` total).
- **Consequences:** Zero Step 03 DAG drift, `index` stays at `422.94 kB`, `126 / 126` Vitest tests (`31 / 31` files) pass, clean Vite build in `2.68 s`. Local commits only (not pushed).

---

## ADR-027: Complete Canonical `CRS-33` + Lazy `search-ir-data` Programme Chunk

- **Status:** Accepted (Step 17)
- **Context:** Step 03 approved course `CRS-33` (`LES-124`, `LES-125`) remained `not_started`, and Step 17 requests a 22-course Search Engineering, Information Retrieval, Elasticsearch 9.6.0, OpenSearch 3.10.1, Vector Search (pgvector 0.8.7), Hybrid RAG Retrieval, and Geospatial Systems (PostGIS 3.7.0, H3, Geohash, PMTiles) programme with 40 labs, 18 projects, 20 case studies, 42 diagrams, and expanded QBank answers.
- **Decision:** Complete canonical `CRS-33` (`src/data/lessons-v2/shards/search-geo.ts`, `2 / 2` Node 26 verified -> `35 / 39` courses, `130 / 160` published lessons, `123 / 130` verified code). Store the 22-course programme under `src/data/search-ir/` split into Vite manual chunk `search-ir-data` (`106.94 kB`). Add pure simulation engine `src/domain/search-ir-sim-engines.ts`, expose 40 labs inside `SearchIrLabsSuite` via a track switcher in `LabsView` (`174` total sims), add lazy `Search & Geo (22 Courses)` tab in `CurriculumView`, add 18 modules in `examples/search-projects/` (`134` total modules, `94 / 94` node tests), and add 12 validated QBank answers across existing subjects `dbms-sql`, `ai-ml-systems`, `high-level-design`, and `dsa` (`139 -> 151` total, keeping the 19-subject enum unchanged).
- **Consequences:** Zero Step 03 DAG drift, `index` stays at `424.47 kB`, `134 / 134` Vitest tests (`33 / 33` files) pass, clean Vite build in `2.77 s`, zero em/en dashes. Local commits only (not pushed).

---

## ADR-028: Complete Canonical `CRS-34` & `CRS-35` + Lazy `ai-ml-data` Programme Chunk

- **Status:** Accepted (Step 18)
- **Context:** Step 03 approved courses `CRS-34` (`LES-126..127`) and `CRS-35` (`LES-128..130`) remained `not_started`, and Step 18 requests a 35-course AI, ML, Deep Learning, LLM, RAG, Agents, MLOps, and Production AI programme with 14 learning paths, 54 labs, 29 projects, 20 case studies, 64 diagrams, 40 glossary entries, and expanded QBank answers.
- **Decision:** Complete canonical `CRS-34` and `CRS-35` (`src/data/lessons-v2/shards/ai-ml-foundations.ts`, `src/data/lessons-v2/shards/ai-production.ts`, `5 / 5` Node 26 verified -> `37 / 39` courses, `135 / 160` published lessons, `128 / 135` verified code). Store the 35-course programme under `src/data/ai-ml/` split into Vite manual chunk `ai-ml-data` (`94.82 kB`). Add pure simulation engine `src/domain/ai-ml-sim-engines.ts`, expose 54 labs inside `AiMlLabsSuite` via a track switcher in `LabsView` (`228` total sims), add lazy `AI & ML (35 Courses)` tab in `CurriculumView`, add 29 zero-dependency modules in `examples/ai-projects/` (`163` total modules, `96 / 96` node tests), and expand `src/data/qbank/shards/ai-ml-systems.ts` from `6 -> 18` validated answers (`163` total).
- **Consequences:** Zero Step 03 DAG drift, `index` stays at `426.49 kB`, `140 / 140` Vitest tests (`35 / 35` files) pass, clean Vite build in `2.91 s`, zero em/en dashes. Local commits only (not pushed).

---

## ADR-029: Dedicated Lazy `testing-data` Programme Chunk (Step 19)

- **Status:** Accepted (Step 19)
- **Context:** Step 19 adds 36 Software Testing & Quality Engineering courses (`QA-01..36`), 15 learning paths, 55 interactive labs, 27 standalone modules, 20 case studies, 62 diagrams, 45 glossary terms, and expanded testing QBank answers without duplicating canonical Step 03 courses (`CRS-37` and `CRS-38` remain the only unstarted canonical IDs) or inflating the startup bundle.
- **Decision:** Store the 36-course programme under `src/data/testing/` split into Vite manual chunk `testing-data` (`91.56 kB`). Add pure simulation engine `src/domain/testing-sim-engines.ts`, expose 55 labs inside `TestingLabsSuite` via a track switcher in `LabsView` (`283` total sims), add lazy `Testing & QE (36 Courses)` tab in `CurriculumView`, add 27 zero-dependency modules in `examples/testing-projects/` (`190` total modules, `98 / 98` node tests), and expand existing QBank shards `programming-languages`, `web-backend`, `api-design`, and `software-design-patterns` by +3 each (`163 -> 175` total, keeping 19 subjects intact).
- **Consequences:** Zero Step 03 DAG drift, `index` stays at `427.55 kB`, clean Vite build in `2.76 s`, zero em/en dashes. Note: full parallel Vitest run hit one transient CPU transform timeout in `app.test.tsx:94` (passing 10/10 immediately in isolation). Local commits only (not pushed).

---

## ADR-030: Dedicated Lazy `enterprise-arch-data` Programme Chunk & Honest Question Count (Step 20)

- **Status:** Accepted (Step 20)
- **Context:** Step 20 adds 36 Enterprise Software Architecture, Advanced DDD, Governance, and Technical Leadership courses (`EA-01..36`), 10 learning paths, 35 interactive labs, 20 projects (8 runnable ESM starter modules), 25 case studies, 62 diagrams, 42 glossary entries, and interview questions without duplicating Steps 06-19 or touching unstarted canonical Step 03 courses (`CRS-37`, `CRS-38`).
- **Decision:** Store the 36-course programme under `src/data/enterprise-arch/` split into Vite manual chunk `enterprise-arch-data` (`121.92 kB`). Add pure simulation engine `src/domain/enterprise-arch-sim-engines.ts` (3 tests), expose 35 labs inside `EnterpriseArchLabsSuite` via `Arch (35)` in `LabsView` (`318` total sims), add lazy `Enterprise Arch (36 Courses)` tab in `CurriculumView`, index labs/projects/case studies/glossary in `src/domain/search.ts`, and add 8 zero-dependency modules in `examples/enterprise-arch-projects/` (`198` total modules, `106 / 106` node tests). Expand existing QBank shards `high-level-design`, `low-level-design`, `behavioral-leadership`, and `distributed-systems` by +4 deep 15-section entries each (`175 -> 191` total, `34` with code, 19 subjects intact) plus 60 distinct paginated scenario items in `src/data/enterprise-arch/questions.ts`. Record the gap toward the requested `600` questions honestly (`524` backlog) under `ADR-004` rather than inflating with repetitive templates.
- **Consequences:** Zero Step 03 DAG drift (`135 / 160` published), `index` stays at `428.69 kB`, `39 / 39` Vitest files (`152 / 152` tests) pass, `106 / 106` node example tests pass, clean Vite build in `2.78 s`, zero em/en dashes. Live browser screenshot QA remains blocked due to absent Chromium/Chrome/Playwright binaries. Local commits only (not pushed).

---

## ADR-031: Extend Existing Workbench, Lazy `system-design-data` Chunk & Honest QBank Count (Step 21)

- **Status:** Accepted (Step 21)
- **Context:** Step 21 requests 36 System Design courses, 12 learning paths, 50 interactive labs, extended System Design Workbench (18+ templates and architecture review), 40 A-M case studies, 25 LLD exercises, 20 projects, 22 calculations, 100+ diagrams, 250+ glossary entries, interview simulator, and interview questions without duplicating Steps 06-20 or building a second canvas.
- **Decision:** Extend the existing `PlaygroundView` with 14 new Zod-validated templates (`src/domain/sd-templates-extra.ts` -> `19` total presets, keeping all 5 existing IDs unchanged) and a deterministic rule-based **Architecture Review** engine (`src/domain/sd-validator.ts`). Store the 36-course programme under `src/data/system-design/` isolated into Vite manual chunk `system-design-data` (`282.41 kB`). Add pure engines `src/domain/sd-sim-engines.ts`, expose 50 labs via `Sys Design (50)` in `LabsView` (`368` total sims), add 8 runnable ESM starter modules in `examples/system-design-projects/` (`206` total modules, `114 / 114` node tests), and add +16 deep 15-section core QBank entries (`hld-0011..0014`, `lld-0008..0011`, `api-0007..0010`, `db-0009..0012` -> `207` total, `38` with code, 19 subjects intact) plus 120 unique paginated scenario Q&A items. Honestly track the remaining `864` questions toward the `1,000` Step 21 prompt target as `partially_implemented` (`ADR-004`).
- **Consequences:** Zero Step 03 DAG drift (`135 / 160` published), `index` at `446.22 kB`, `41 / 41` Vitest files (`159 / 159` tests) passing (`sd-sim-engines.test.ts` verified `3/3` after correcting `1.095 TB` test expectation), `114 / 114` node example tests passing, clean Vite build in `3.96 s`, zero em/en dashes. Live browser screenshot QA remains blocked (no browser binary in sandbox). Local commits only (not pushed).

---

## ADR-032: Real-World Projects Hub, Private-by-Default Portfolio Builder & Local Storage Persistence (Step 22)

- **Status:** Accepted (Step 22)
- **Context:** Step 22 adds 24 full-stack engineering project specifications (`4` levels each), 24 guided implementation labs, 12 integrated engineering scenarios, a 10-stage flagship capstone with local-first runnable starter code, a Portfolio Builder with fact-based resume drafts, a 15-criterion deterministic Assessment Engine, and project interview questions inside a backend-free React + Vite SPA.
- **Decision:** Store project progress (`not_started` / `in_progress` / `completed` / `reviewed`), capstone stages, private-by-default Portfolio Builder entries (`isSafeHttpUrl()` blocking `javascript:`/`data:`), and 15-criterion assessments inside `localStorage` (`dfs-projects-portfolio-v1`) validated with Zod (`src/domain/projects-portfolio.ts`). Isolate catalogue/lab/scenario/question data in Vite manual chunk `rwe-projects-data` (`99.83 kB`), add runnable zero-cost starter core in `examples/capstone-starter/commerce-core.mjs` (`207` total modules, `115 / 115` node tests), and expand existing QBank shards `web-backend`, `software-design-patterns`, `cloud-devops`, and `security` by +3 each (`207 -> 219` total, `38` with code, 19 subjects intact) plus 96 project-mapped Q&A items. Track the `892`-question gap toward the `1,000` Step 22 ask honestly under `ADR-004`.
- **Consequences:** Zero Step 03 DAG drift (`135 / 160` published), `index` at `447.20 kB`, `43 / 43` Vitest files (`166 / 166` tests) passing, `115 / 115` node example tests passing, clean Vite build in `3.00 s`, zero em/en dashes. Multi-user server persistence remains unimplemented (client `localStorage` only); live browser screenshot QA remains blocked. Local commits only (not pushed).

---

## ADR-033: Career Prep Hub, Non-Execution Coding Practice & Honest Backlog Accounting (Step 23)

- **Status:** Accepted (Step 23)
- **Context:** Step 23 requests a comprehensive Software Engineering Career Preparation and Technical Interview Mastery programme (`5` tracks, `17` DSA modules, `18` patterns, `6` language guides, coding interview practice, technical tracks, role prep paths, prep plans, behavioral STAR/CDAOR tools, resume builder, job tracker, communication exercises, and analytics) inside the existing backend-free React + Vite SPA.
- **Decision:** Mount `CareerPrepView` lazily as a `'career'` tab inside `InterviewsView` while reusing `QBankBrowser`, `COMPANY_PREP_PROFILES` (`27` companies), Mock & Timed Studio (`12` scenarios, `5` modes), Step 22 Portfolio Builder, and Step 21 System Design Workbench. Isolate data in Vite manual chunk `career-prep-data` (`71.17 kB`) and persist user drafts strictly in `localStorage` (`dfs-career-prep-v1`) validated with Zod (`src/domain/career-prep.ts`), guarding job URLs with `isSafeHttpUrl`. Run coding practice explicitly in **Non-Execution Mode** (no naive server execution; isolated microVM proposal documented in `docs/content/career-interview-mastery/25_CODE_EXECUTION_ARCHITECTURE.md`) paired with `12` verified runnable Node.js exports in `examples/coding-interview/`. Expand core QBank shards (`dsa`, `behavioral-leadership`, `oop`, `cs-architecture`) by `+12` deep 15-section entries (`219 -> 231` total, `42` with code, `19` subjects intact). Under `ADR-004`, honestly record the `1,440`-problem gap toward the requested `>= 1,500` coding questions as `partially_implemented`.
- **Consequences:** Zero Step 03 DAG drift (`135 / 160` published), `index` at `447.80 kB`, `45 / 45` Vitest files (`172 / 172` tests) passing, `116 / 116` node example tests passing across `208` non-test modules, clean Vite build in `3.29 s`, zero em/en dashes. Resume export is Markdown/print (no bundled PDF/DOCX binary or ATS pass guarantee); multi-user backend sync and live browser screenshot QA remain pending/blocked. Local commits only (not pushed).

---

## ADR-034: Engineering Leadership, Open-Source & Growth Hub (Step 24)

- **Status:** Accepted (Step 24)
- **Context:** Step 24 adds a comprehensive professional engineering programme (6 career stages including a distinct Engineering Manager path, real team workflows, large codebase navigation, code review, advanced Git, open source, technical writing, architecture communication, proposals/RFCs, leadership, mentorship, delivery, technical debt, culture, management, economics, DevEx, research, blogging, community, AI-assisted engineering, ethics, growth tracking, and Staff/Principal practice) inside the backend-free React + Vite SPA.
- **Decision:** Mount `EngineeringLeadershipView` lazily as the `'leadership'` tab inside `InterviewsView` while reusing Step 20 EA theory, Step 21 Workbench, Step 22 Portfolio Builder, Step 23 Career Prep, and core QBank (`231` entries). Isolate data in Vite manual chunk `leadership-growth-data` (`34.99 kB`) and persist user goals, document drafts, simulated open-source logs, and Staff/Principal workbench responses strictly in `localStorage` (`dfs-leadership-growth-v1`) validated with Zod (`src/domain/engineering-leadership.ts`), guarding URLs with `isSafeHttpUrl` and defaulting visibility to `private`. Add runnable lab verification helpers in `examples/leadership-labs/` (`209` non-test modules, `117 / 117` node tests).
- **Consequences:** Zero Step 03 DAG drift (`135 / 160` published), `index` at `448.39 kB`, `47 / 47` Vitest files (`177 / 177` tests) passing, `117 / 117` node example tests passing, clean Vite build in `3.31 s`, zero em/en dashes. Simulated open-source PRs are explicitly labeled; multi-user server auth/sync and live browser screenshot QA remain deferred/blocked. Local commits only (not pushed).

---

## ADR-035: Advanced Specializations, Emerging Tech, Research Lab & Knowledge Graph (Step 25)

- **Status:** Accepted (Step 25)
- **Context:** Step 25 expands Design for Scale into an advanced engineering environment covering 20 specializations, 25 emerging technologies, 6 industry domains, 12 research tracks, 30 advanced projects, and a curriculum-wide knowledge graph without duplicating Steps 05 through 24.
- **Decision:** Mount `AdvancedExpansionView` lazily as the `'advanced-expansion'` tab inside `CurriculumView`, isolating data in `src/data/advanced-expansion/` (`advanced-expansion-data` Vite manual chunk). Classify every emerging technology explicitly by maturity (`Established`, `Production Adoption`, `Emerging`, `Research-Stage`, dated `2026-12-26`), label all analytical research tracks and project blueprints honestly as simulations/blueprints, connect real lesson/specialization/project IDs in `KNOWLEDGE_GRAPH_NODES`, index `SPECIALIZATIONS_20` (`sp:`) and `EMERGING_TECH_25` (`et:`) in `src/domain/search.ts`, and add runnable Node.js verification helpers in `examples/advanced-expansion/systems-core.mjs`.
- **Consequences:** Zero Step 03 DAG drift (`135 / 160` published), `index` at `449.02 kB`, `48 / 48` Vitest files (`180 / 180` tests, `app.test.tsx` rerun `10 / 10` isolated), `118 / 118` node example tests across `210` non-test modules, clean Vite build in `4.38 s`, zero em/en dashes. Specialist QBank expansion backlog, live browser screenshot QA, and `CRS-37/38` remain honestly documented. Local commits only (not pushed).

---

## ADR-036: Static SPA Production Hardening, CI Gates & Honest Readiness Verdict (Step 26)

- **Status:** Accepted (Step 26)
- **Context:** Step 26 audits the complete Design for Scale product for production readiness without inventing unnecessary features or claiming unverified backend/browser capabilities.
- **Decision:** Add `vercel.json` (SPA fallback rewrites and security headers `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`), `public/robots.txt`, `public/sitemap.xml`, and `.github/workflows/ci.yml` (Node 22 running `validate:lessons`, `validate:qbank`, `typecheck`, `lint`, `test:examples`, `test`, and `build`). Update `index.html` metadata, extend `ErrorBoundary` reset to clear all 5 `localStorage` keys (`dfs-workbench-v1`, `dfs-learning-v2`, `dfs-projects-portfolio-v1`, `dfs-career-prep-v1`, `dfs-leadership-growth-v1`), and stabilize `src/__tests__/app.test.tsx:82` lazy-load timeout (`5000ms`). Record honest gate verdicts in `docs/step-26/21_PRODUCTION_READINESS_GATES.md`.
- **Consequences:** Ready for static SPA deployment with automated CI gates; multi-user backend/auth, live browser screenshot QA, live Core Web Vitals, and canonical `CRS-37/38` (`25 / 160` `not_started`) remain explicitly open. Local commits only (not pushed).

---

## ADR-037: Release Smoke Check, Immutable Caching, Changelog & Launch Verdict (Step 27)

- **Status:** Accepted (Step 27)
- **Context:** Step 27 prepares Design for Scale for a responsible public static SPA launch without deploying externally without authorization or inventing backend infrastructure.
- **Decision:** Add `CHANGELOG.md` (semantic versioning baseline `0.1.0`), `scripts/smoke-check-dist.mjs` (`npm run smoke:dist`, integrated into `.github/workflows/ci.yml`), `Permissions-Policy` and immutable `/assets/*` caching headers in `vercel.json`, and `.github/PULL_REQUEST_TEMPLATE.md`. Classify launch readiness honestly in `docs/step-27/18_RELEASE_READINESS_SCORECARD.md` as **READY WITH DOCUMENTED LIMITATIONS**.
- **Consequences:** All checks pass cleanly in one run (`validate:lessons`, `validate:qbank`, `typecheck`, `lint`, `test:examples` `118 / 118`, `vitest` `48 / 48` / `180 / 180` in `8.40 s`, `build` `2.98 s`, `smoke:dist` `0` errors). Remote push, live Vercel deployment, live CWV/browser screenshots, live `npm audit`, `CRS-37/38` (`25 / 160` `not_started`), and future M8 backend remain pending/blocked. Local commits only (not pushed).

---

## ADR-038: Multi-User PostgreSQL/RLS Foundation & Repository Boundary (Step 28)

- **Status:** Accepted (Step 28, local implementation complete)
- **Context:** Design for Scale operates as a static SPA with browser-local `localStorage`. Step 28 introduces the multi-user backend foundation without breaking anonymous access, exposing secrets, or claiming live external provisioning that does not exist in this sandbox.
- **Decision:** Adopt a modular-monolith PostgreSQL + managed auth (Supabase-compatible) schema in `supabase/migrations/0001_multi_user_learning.sql` with strict Row-Level Security (`auth.uid() = user_id`), composite indexes, `UNIQUE (user_id, lesson_id)`, and `ON DELETE CASCADE`. Add `.env.example` separating public `VITE_*` variables from server-only secrets. Isolate client/server access behind `src/services/learning-repository.ts` with Zod validation, deterministic `resolveProgressConflict()` (never downgrades `completed`), server-side `scoreQuizAnswers()`, and `IsolatedMemoryRepository` verified by unit/isolation tests.
- **Consequences:** Anonymous learners keep full free access with zero account wall; `49 / 49` Vitest files (`183 / 183` tests) pass, `build` `3.08 s`, `smoke:dist` `0` errors, `0` em/en dashes. Verdict is honestly **LOCAL MULTI-USER IMPLEMENTATION COMPLETE** until an external PostgreSQL/auth project is provisioned and wired for live cross-device E2E verification. Local commits only (not pushed).

---

## ADR-039: Local Personalized Learning Engine and Published-Curriculum Dashboard (Step 29)

- **Status:** Accepted (Step 29, local foundation implemented)
- **Context:** Step 28 left auth, profiles, and database sync unwired. The existing dashboard counted 13 legacy lessons and mixed quiz success with mastery. Step 29 needed useful recommendations without fake analytics or a paid AI service.
- **Decision:** Keep anonymous `dfs-learning-v2` persistence, extend it with defaulted quiz, activity, goal, revision, preference, and optional session fields, and compute progress, mastery, weak areas, recommendations, paths, streaks, and revision from pure `src/domain/learning/` functions. Use 135 published structured lessons as the curriculum denominator. Treat exercise marks as self-reported. Do not invent accounts or backfill fictional history.
- **Consequences:** Learners can see published progress, resume work, review weak quiz evidence, and follow published-course paths in this browser. `50 / 50` Vitest files (`206 / 206` tests) pass. Verdict is **FOUNDATION IMPLEMENTED** until live auth, sync, and browser QA exist. Local only (not pushed).

---

## ADR-040: Local Assessment Engine, Practice Hub, and Honest Non-Execution Challenges (Step 30)

- **Status:** Accepted (Step 30, local implementation)
- **Context:** Practice was split across lessons, labs, interviews, and the dashboard. Lesson quizzes stored only lesson-level scores. Coding already refused to execute untrusted code. Step 28 auth and database remain unwired.
- **Decision:** Add pure assessment engines for evaluation, quiz sessions, adaptive selection, review, analytics, and validation. Store attempts and question outcomes in `dfs-learning-v2`. Add a Practice hub linked from lessons. Keep coding in Non-Execution Mode and grade only sample traces. Grade system design with a written rubric and self-review, not a single auto-chosen architecture. Do not invent a second backend or claim server scoring.
- **Consequences:** Learners can practice a lesson, review mistakes, and see explainable adaptive reasons in this browser. `52 / 52` Vitest files (`231 / 231` tests) pass. Answer keys remain client-side. Local only (not pushed).

---

## ADR-041: Published Curriculum Relationships, Glossary, and Search Index (Step 31)

- **Status:** Accepted (Step 31, local implementation)
- **Context:** The published catalog had 135 structured lessons. Search did not index those titles. Related, next, and further-learning links still pointed at unpublished case studies. There was no central glossary tied to published lesson IDs. `CRS-37` and `CRS-38` remained unwritten.
- **Decision:** Keep publication at 135 of 160. Repair published relationships instead of publishing incomplete case studies. Add a compact published-lesson search index, a 21-term curriculum glossary, published-only learning-path metadata, related-lesson reader links, and blocking validator checks for unpublished public links. Deepen sampled high-risk lessons. Do not invent a second curriculum or search product.
- **Consequences:** Learners can find published lessons, follow published relationships, and open glossary terms. `validate:lessons` reports 0 errors and 48 warnings. `53 / 53` Vitest files (`238 / 238` tests) pass. Case studies, thin lessons, and unverified examples remain open. Local only (not pushed).

---

## ADR-042: Engineering Case Library with Source Classes and Local Challenges (Step 32)

- **Status:** Accepted (Step 32, local implementation)
- **Context:** Case material already existed across playground catalogs, deep guides, satellite cards, and Practice design labs. Those records had uneven depth, mixed source labels, and no dedicated study reader. Canonical case-study lessons `LES-133` through `LES-157` remained unwritten. The SPA still has no authenticated admin path.
- **Decision:** Keep the older catalogs. Add one typed engineering case library with publication status, evidence class, claim kinds, diagrams, decision records, incident analysis, and written challenges. Cite primary public sources for documented cases. Label hypothetical designs. Reuse `StructuredDiagram`, published lessons, search, Practice labs, and `designLabSubmissions`. Do not publish `LES-133` through `LES-157`. Do not add an insecure admin UI. Validate with `npm run validate:cases`.
- **Consequences:** Learners can study documented incidents and labeled teaching designs, submit a written decision, and move to a related published lesson. `55 / 55` Vitest files (`250 / 250` tests) pass. Admin publishing, live browser QA, and older catalog rewrites remain open. Local only (not pushed).

---

## ADR-043: Local Project Studio with Starter Scaffolds and Honest Non-Execution (Step 33)

- **Status:** Accepted (Step 33, local implementation)
- **Context:** Project material already existed as 24 Step 22 specifications, older domain catalogues, a private portfolio store, and Node reference modules. There was no studio reader, no project-phase journey, and no browser IDE. Step 28 auth and sync remain unwired.
- **Decision:** Keep the RWE catalogue. Add one typed Project Studio with publication status, specifications, architecture notes, phases, rubrics, and links to published lessons and cases. Store studio progress on `dfs-projects-portfolio-v1`. Ship local starter scaffolds and acceptance tests that learners run on their own machine. Do not execute learner code in the app. Do not add an insecure admin UI. Validate with `npm run validate:studio`.
- **Consequences:** Learners can choose a project, follow project-specific phases, run local tests, and record honest progress in this browser. `57 / 57` Vitest files (`266 / 266` tests) pass. Browser IDE, server evaluation, account sync, and live browser QA remain open. Local only (not pushed).

---

## ADR-044: Professional Practices Hub on Canonical Lessons and Project Studio (Step 34)

- **Status:** Accepted (Step 34, local implementation)
- **Context:** Professional engineering topics already existed in CRS-12 and related courses, Git labs, QA labs, and Project Studio. CRS-12 was thin, Git command contrasts were incomplete, and practical review, debugging, release, and dependency exercises were missing. Canonical lesson IDs cannot be invented outside the approved catalogue. Step 33 Project Studio is the only long-form project system.
- **Decision:** Do not add new `LES-` IDs. Deepen published lessons. Add a Practices hub with teaching briefs, exercises, and labeled simulations. Add `path-professional-practices`. Store practices progress in `dfs-practices-v1`. Reuse Project Studio for professional projects. Validate with `npm run validate:practices`. Simulations must say they do not run Git, CI, or production deploys.
- **Consequences:** Learners can move from repository investigation and Git safety to review, testing, API contracts, documentation, debugging, release, and studio practice without a second project manager. Publication stays 135 of 160. Live browser QA, real Git or CI execution, and account sync remain open. Local only (not pushed).

## ADR-045: Honest Collaborative Learning While Multi-User Backend Remains Unwired (Step 35)

- **Status:** Accepted (Step 35, local implementation)
- **Context:** Step 35 requires profiles, groups, discussions, peer review, teams, notifications, and moderation. Live inspection confirmed Step 28 auth, database apply, and SPA repository wiring are still absent. Fake users or local-only membership presented as a community would be dishonest.
- **Decision:** Ship local educational collaboration and private notes in `dfs-collaboration-v1`. Add an unapplied `0002_collaborative_learning.sql` schema and `IsolatedMemoryCollaborationRepository` authorization tests. Keep Join, live discussions, invitations, notifications, and reporting unavailable in the SPA until accounts and a shared database exist. Reuse Project Studio. Do not add a second backend.
- **Consequences:** Learners can practice collaboration habits without an account wall. Live multi-user journeys remain blocked. Local only (not pushed).

## ADR-046: Local Engineering Knowledge Workspace While Sync Remains Unwired (Step 36)

- **Status:** Accepted (Step 36, local implementation)
- **Context:** Learners already had lesson notes, topic notes, and bookmarks in `dfs-learning-v2`. They did not have collections, revision cards, saved code examples, personal references, or a scheduler. Live auth and database apply remain unwired.
- **Decision:** Turn the Notes route into a knowledge workspace. Keep canonical lesson notes and bookmarks in `dfs-learning-v2`. Store new workspace records in `dfs-knowledge-v1`. Use an SM-2 variant for card reviews. Add unapplied `0003_knowledge_workspace.sql` and isolated ownership tests. Do not index private notes in public search. Do not claim cross-device persistence.
- **Consequences:** Learners can organize and revise personal knowledge in this browser. Live sync and multi-user isolation remain blocked. Local only (not pushed).

## ADR-047: Local Developer API While Hosted Backend Remains Unwired (Step 37)

- **Status:** Accepted (Step 37, local implementation)
- **Context:** Design for Scale still has no live HTTP backend, accounts, or applied database. A production public API cannot be claimed from the static Vercel deployment.
- **Decision:** Add a local Node HTTP API on `/api/v1` using built-in Node modules and existing published catalogs. Hash personal access tokens. Enforce scopes and owner checks on a local platform store. Sign local webhooks with HMAC-SHA256. Document the portal as local-only. Leave GitHub OAuth disconnected. Keep the SDK unpublished. Add unapplied `0004_developer_platform.sql`.
- **Consequences:** Developers can inspect a real local contract and tests. Hosted API access, live learner APIs, and GitHub account linking remain blocked. Local only (not pushed).
