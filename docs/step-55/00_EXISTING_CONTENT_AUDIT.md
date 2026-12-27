# Step 55 Existing Content Audit

Audit date: 2026-12-27
Repository: `/Users/alinawaz/Developer/design-for-scale`
Branch: `main`
Inspection rule: this document records live files and live counts. Previous step reports were used as maps only.

## 1. Application architecture

Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA. Learner progress lives in browser `localStorage`. The public learning path has no hosted learner API.

Confirmed live facts:

- `package.json` scripts include validators through `validate:mobileengineering`. There is no frontend-engineering validator.
- CI in `.github/workflows/ci.yml` runs those validators, then typecheck, lint, `test:examples`, `npm test`, build, and `smoke:dist`.
- `src/App.tsx` lazy-loads specialized routes through `mobile`. There is no dedicated frontend-engineering route.
- Desktop navigation in `src/components/shell/platform-nav.tsx` ends specialized subjects at Mobile and OS. Frontend engineering is absent as a top-level route.
- Mobile navigation still has seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep.
- `PlatformRoute` in `src/components/shell/global-search-palette.tsx` has no frontend-engineering route.
- The error-boundary reset list ends at `dfs-mobile-engineering-v1`.
- Curriculum view has an Open mobile engineering entry. It has no frontend-engineering entry.
- Active phase in `docs/PROJECT_STATUS.md` is still Step 54.
- `docs/step-55/` did not exist before this audit.
- Playwright is not a project dependency. The repository already uses Vitest and Testing Library.
- Route id `frontend` is unused. Platform mobile navigation is a layout concern. A Step 55 route named `frontend` stays distinct from that seven-slot navigation.

Live validation during this audit:

- `validate:lessons`: 135 published of 160, 0 errors, 46 warnings. LES-076, LES-077, and LES-078 remain published and still warn that mechanics has fewer than 3 paragraphs.
- `validate:qbank`: 627 questions, 0 errors, 0 warnings. Subjects remain the 19 schema values. There is no frontend-engineering subject.
- Question Bank difficulty mix: beginner 124, intermediate 264, advanced 170, expert 69. Code examples: 63.
- Subject counts relevant to later frontend items: web-backend 25 last `wb-0025`, programming-languages 34 last `pl-0034`, security 50 last `sec-0050`, computer-networking 35 last `net-0035`, api-design 34 last `api-0034`, high-level-design 38 last `hld-0038`, cs-architecture 47 last `cs-0047`, low-level-design 27 last `lld-0027`.
- `validate:cases`: passed 5/5. Unpublished draft `ecs-draft-video-pipeline` stays unpublished.
- `validate:assessment`: 135 lessons, 274 quizzes, 12 applied, 0 errors.
- `validate:studio`: 9 tests and 237 smoke checks passed. The published Studio test expectation remains 234.
- Structured learning paths in `src/domain/learning/catalog.ts`: 120. No path id contains `frontend`.

## 2. Existing frontend-related teaching

Published CRS-18, Browser Architecture, HTTP Lifecycle and Web Security, already contains:

- LES-076 Browser Rendering Pipeline: DOM, CSSOM, Layout, Paint and Compositing
- LES-077 JavaScript Event Loop, Microtasks, Cookies, Storage and CORS
- LES-078 CSR, SSR, SSG, Web Performance and Frontend Security Basics

Related published lessons include LES-067 through LES-075 for networking, LES-072 for HTTP and TLS, LES-079 through LES-086 for backend and API work, LES-044 for programming paradigms, LES-053 for testing, LES-116 and LES-117 for application and infrastructure security, and LES-131 for modular architecture.

Existing laboratories that already touch the browser:

- `http-dns-lab`: HTTP builder, DNS, and OSI explorer
- `auth-browser-lab`: session, JWT, OAuth PKCE, rendering path, and API pipeline failures
- Networking route protocol laboratories for DNS, HTTP, TLS, and CDN journey
- Security route laboratories for application security
- Testing route laboratories, including accessibility and browser-test strategy

Step 25 lists specialization `sp-02` Advanced Frontend Engineering. Career prep includes track `ti-fe`. Those surfaces are catalogues. They are not a dedicated frontend-engineering route with inspectable laboratories.

## 3. Steps 26 through 54 already in the repository

Steps 26 through 37 added production SPA work, local backend contracts, dashboard, practice, cases, Studio, practices, collaboration, knowledge workspace, and a local developer platform.

Steps 38 through 54 added specialized learning routes for workbench, SRE, data, AI, cloud, security, networking, operating systems, databases, languages, algorithms, hardware, distributed systems, testing, software architecture, and mobile. Each later step reused published lessons, the Question Bank, cases, Studio, and Knowledge Workspace. Each later step used a lazy route, a local progress key, educational simulations, and a dedicated validator.

Step 55 must reuse that pattern. It must not republish LES-076 through LES-078, invent a second course engine, or treat a teaching model as a real browser.

## 4. Design system, routing, state, and data

- Routing is client state in `src/App.tsx`, not a URL router.
- Theme tokens live in the existing CSS variable system. New UI must use those tokens.
- Learner lesson progress stays in `dfs-learning-v2`.
- Specialized route evidence uses its own localStorage key and is not merged into dashboard mastery.
- Question Bank items live in subject shards. Extra items are imported into those shards.
- Cases live in `src/data/engineering-cases/` and use the existing case schema and domains.
- Studio projects live in `src/data/studio-projects/` and starters live under `examples/studio-starters/`.
- Studio categories stay the existing nine values. Frontend projects can use Full-stack engineering.

## 5. Testing and validation

Live scripts already cover lessons, Question Bank, assessment, cases, Studio, and the specialized routes through mobile engineering. Unit tests use Vitest. Studio smoke tests use `node:test`. The web app does not execute learner Studio code. Acceptance tests fail with `NOT_IMPLEMENTED` until the learner implements the starter.

## 6. Opportunities to extend, not duplicate

- Reuse LES-076, LES-077, LES-078, and the networking, security, testing, and architecture lessons as prerequisites.
- Reuse `http-dns-lab` and `auth-browser-lab` as linked laboratories, not as replacements.
- Add a lazy `frontend` route with teaching modules and deterministic laboratories.
- Persist route evidence in a new local key without changing existing progress keys.
- Add unique Question Bank items to existing subjects.
- Add hypothetical cases and Studio projects through the existing libraries.
- Keep mobile navigation at seven slots. Learners reach Frontend through Learn, search, Curriculum, or desktop navigation.

## 7. Initial Git status

HEAD is `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb` (`feat: land Steps 29-37 learning work and fix SHA-256 CI checkout`). The working tree already contains uncommitted Steps 38 through 54 work. That work must be preserved. Step 55 starts from this baseline.

## 8. Gaps Step 55 must close

The published browser lessons are real and short. Learners still lack:

- A beginner-to-advanced frontend engineering path that connects HTML, CSS, JavaScript runtime, browser internals, frameworks, performance, accessibility, security, and production work.
- Inspectable laboratories for parsing, cascade, layout, event loop, rendering, CORS, caching, reconciliation, Core Web Vitals diagnosis, service workers, and workers.
- Studio projects and case studies written for frontend constraints.
- Interview questions that go past the existing browser lessons without duplicating them.

Step 55 implements those surfaces. It does not claim a real browser engine, live Core Web Vitals, or unauthorized website testing.
