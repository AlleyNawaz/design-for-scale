# Step 56 Existing Content Audit

Audit date: 2026-12-27
Repository: `/Users/alinawaz/Developer/design-for-scale`
Branch: `main`
HEAD: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`
Inspection rule: this document records live files and live counts. Previous step reports were used as maps only.

## 1. Application architecture

Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA. Learner progress lives in browser `localStorage`. The public learning path has no hosted learner API.

Confirmed live facts:

- `package.json` scripts include validators through `validate:frontendengineering`. There is no backend-engineering validator.
- CI in `.github/workflows/ci.yml` runs those validators, then typecheck, lint, `test:examples`, `npm test`, build, and `smoke:dist`.
- `src/App.tsx` lazy-loads specialized routes through `frontend`. There is no dedicated backend-engineering route.
- Desktop navigation in `src/components/shell/platform-nav.tsx` ends specialized subjects at Frontend and OS. Backend engineering is absent as a top-level route.
- Mobile navigation still has seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep.
- `PlatformRoute` in `src/components/shell/global-search-palette.tsx` has no backend-engineering route.
- The error-boundary reset list ends at `dfs-frontend-engineering-v1`.
- Curriculum view has an Open frontend engineering entry. It has no backend-engineering entry.
- Active phase in `docs/PROJECT_STATUS.md` is still Step 55.
- `docs/step-56/` did not exist before this audit.
- Playwright is not a project dependency. The repository already uses Vitest and Testing Library.
- Route id `backend` is unused as a platform route. Platform mobile navigation is a layout concern. A Step 56 route named `backend` stays distinct from that seven-slot navigation.

Live validation during this audit:

- `validate:lessons`: 135 published of 160, 0 errors, 46 warnings. LES-079, LES-081, LES-083, and LES-085 still warn that mechanics has fewer than 3 paragraphs.
- `validate:qbank`: 687 questions, 0 errors, 0 warnings. Subjects remain the 19 schema values. There is no backend-engineering subject.
- Question Bank difficulty mix: beginner 134, intermediate 286, advanced 191, expert 76. Code examples: 67.
- Subject counts relevant to later backend items: web-backend 41 last `wb-0041`, api-design 40 last `api-0040`, security 58 last `sec-0058`, dbms-sql 26 last `db-0026`, distributed-systems 62 last `ds-0062`, high-level-design 44 last `hld-0044`, low-level-design 33 last `lld-0033`, programming-languages 44 last `pl-0044`, cloud-devops 46 last `cd-0046`, sre 32.
- Structured learning paths in `src/domain/learning/catalog.ts`: 130. `path-backend` already exists and reuses CRS-18, CRS-19, CRS-20, and CRS-29.
- Published Studio count from the Step 55 completion record and studio tests: 252. Draft `stu-draft-video-pipeline` stays unpublished.
- Published case count from the Step 55 completion record: 169. Draft `ecs-draft-video-pipeline` stays unpublished.

## 2. Existing backend-related teaching

Published CRS-19, Backend Services, Authentication and Reliable Request Handling, already contains:

- LES-079 Application Server Request Lifecycle, Routing, Middleware and Errors
- LES-080 Caching Strategies, Eviction Policies and Preventing Stampedes
- LES-081 Background Jobs, Cron Schedules, Presigned Uploads and Backend Testing
- LES-082 Sessions, JWTs, Refresh Token Rotation and Authorization (RBAC/ABAC)
- LES-083 OAuth 2.0 Authorization Code + PKCE and OpenID Connect (OIDC)

Published CRS-20, API Engineering, already contains:

- LES-084 REST API Design, Versioning, Cursor Pagination and OpenAPI Specs
- LES-085 GraphQL, gRPC/Protobuf and Choosing Between API Protocols
- LES-086 Idempotency Keys, Rate Limiting Algorithms and Signed Webhooks

Related published lessons include LES-067 through LES-075 for networking and HTTP, LES-055 through LES-066 for databases, LES-087 through LES-095 for distributed systems, LES-096 through LES-098 for scalability, LES-109 for deployments, LES-110 through LES-113 for SRE, LES-114 through LES-118 for security, LES-119 through LES-121 for messaging, LES-053 and LES-054 for testing and CI, and LES-131 for modular architecture.

Existing laboratories and projects that already touch backend work:

- `http-dns-lab`: HTTP builder, DNS, and OSI explorer
- `auth-browser-lab`: session, JWT, OAuth PKCE, rendering path, and API pipeline failures
- `sql-mvcc-lab`, `stampede-cdn-lab`, and the Step 46 database route for SQL, pooling, and transactions
- `examples/backend-projects/`: eight zero-dependency reference services for REST, auth, chat, upload, notifications, gateway, URL shortener, and e-commerce
- Step 37 local `/api/v1` process with hashed tokens, process-local rate limits, HMAC webhooks, and OpenAPI for the local catalog API only
- Step 28 Postgres/RLS migration and repository contracts. Live auth, applied database, and cross-device sync remain unwired.
- Step 52 testing route and Step 39 SRE route for reliability and observability teaching
- Step 42 cloud route and Step 51 distributed route for deploy and multi-service teaching
- Step 53 software architecture route for layered, clean, hexagonal, DDD, modular monolith, and CQRS teaching

The product still has no hosted learner API, no applied production database, and no live identity provider. Step 56 must not claim those exist.

## 3. Steps 26 through 55 already in the repository

Steps 26 through 37 added production SPA work, local backend contracts, dashboard, practice, cases, Studio, practices, collaboration, knowledge workspace, and a local developer platform.

Steps 38 through 55 added specialized learning routes for workbench, SRE, data, AI, cloud, security, networking, operating systems, databases, languages, algorithms, hardware, distributed systems, testing, software architecture, mobile, and frontend. Each later step reused published lessons, the Question Bank, cases, Studio, and Knowledge Workspace. Each later step used a lazy route, a local progress key, educational simulations, and a dedicated validator.

Step 56 must reuse that pattern. It must not republish LES-079 through LES-086, invent a second course engine, or treat a teaching model as a real Redis, database, queue, or cloud deploy.

## 4. Authentication and persistence

- Learner lesson progress stays in `dfs-learning-v2`.
- Specialized route evidence uses its own localStorage key and is not merged into dashboard mastery.
- Studio progress stays in `dfs-projects-portfolio-v1`.
- Step 37 local API tokens are SHA-256 hashed and shown once. That API is a local catalog process, not a hosted learner backend.
- `.env.example` exists. A live `.env` with secrets was not present in the glob of environment files.
- Password hashing in the Step 08 auth reference uses salted scrypt and `timingSafeEqual`.

## 5. Schemas, testing, and change management

- Question Bank items live in subject shards. Extra items are imported into those shards.
- Cases live in `src/data/engineering-cases/` and use the existing case schema and domains. Hypothetical titles must contain `hypothetical` or `Hypothetical`.
- Studio projects live in `src/data/studio-projects/` and starters live under `examples/studio-starters/`.
- Studio categories stay the existing nine values. Backend projects can use Backend engineering.
- Beginner Studio hours must be at most 24 and phases at least 6 and at most 9. Expert hours must be at least 28.
- Question Bank depth minima are beginner 90, intermediate 120, advanced 150, and expert 180 words. Near-duplicate Jaccard above 0.78 fails validation.
- The working tree already contains uncommitted Steps 38 through 55 work. That work must be preserved. Nothing from Step 56 should be committed, pushed, or deployed without explicit authorization.
- `docs/08_PRODUCT_REBUILD_ROADMAP.md` remains the older M1 through M8 product rebuild plan. Step status is recorded in `docs/PROJECT_STATUS.md`, `CHANGELOG.md`, and architecture decision records.
