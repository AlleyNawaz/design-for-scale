# Changelog

All notable changes to **Design for Scale** are documented in this file.
Versioning follows [Semantic Versioning](https://semver.org/) starting from the current repository baseline (`0.1.0`). No historical releases have been fabricated.

## [Unreleased] - Step 37 local developer platform

### Added
- Local `/api/v1` process for published catalog data, hashed personal access tokens, scopes, process-local rate limits, and signed webhooks.
- Developer portal, sandbox API explorer, OpenAPI document, unpublished local SDK, and unapplied `0004_developer_platform.sql`.
- `npm run api` and `npm run validate:platform`.

### Changed
- Desktop navigation, search, and Resources can open the developer portal.
- Mobile navigation stays at seven slots.

### Notes
- There is still no hosted production API, live account system, or GitHub OAuth connection. Local only. Not pushed.
- Verdict: LOCAL DEVELOPER PLATFORM WITH HOSTED API BLOCKED.

## [Unreleased] - Step 36 local knowledge workspace

### Added
- Engineering knowledge workspace for notes, bookmarks, collections, revision cards, SM-2 reviews, code examples, references, and connections.
- Local store `dfs-knowledge-v1`, unapplied schema `0003_knowledge_workspace.sql`, and `npm run validate:knowledge`.

### Changed
- The Notes route opens the knowledge workspace while existing lesson notes and bookmarks stay in `dfs-learning-v2`.
- Lesson readers, dashboard, assessment results, studio, and case studies can save workspace records.

### Notes
- Persistence is browser-local. Accounts and cross-device sync are not configured. Local only. Not pushed.
- Verdict: LOCAL ENGINEERING KNOWLEDGE WORKSPACE WITH LIVE SYNC BLOCKED.

## [Unreleased] - Step 35 local collaborative learning

### Added
- Collab hub with study-group catalogs, structured activities, peer-review practice, team-workflow notes, personal studio plans, and official knowledge notes.
- Private lesson reflections that never overwrite official lesson content.
- Unapplied collaboration schema, isolated authorization repository, and `npm run validate:collaboration`.

### Changed
- Desktop navigation, Home, Curriculum, lesson readers, studio readers, and search can open collaborative learning.
- Local collaboration notes use `dfs-collaboration-v1`.

### Notes
- Live multi-user collaboration is not configured. No fake users or community activity were added. Local only. Not pushed.
- Verdict: LOCAL COLLABORATIVE LEARNING WITH LIVE MULTI-USER BLOCKED.

## [Unreleased] - Step 34 local professional practices

### Added
- Professional Practices hub with 17 topics, teaching briefs, exercises, labeled simulations, and assessments.
- Learning path `path-professional-practices` composed from published courses.
- Four Project Studio projects for CI gates, safe release, API refactor, and dependency audit.
- `npm run validate:practices` and practices journey tests.

### Changed
- `LES-051` through `LES-054` and `LES-109` were deepened. Git pull teaching now follows current Git documentation.
- Desktop navigation, Home, Curriculum, Dashboard, and search can open Practices.
- Studio readers include a professional workflow checklist stored in `dfs-practices-v1`.

### Notes
- Simulations do not run Git, CI, or production deploys. Publication remains 135 of 160. Local only. Not pushed.
- Verdict: LOCAL PROFESSIONAL ENGINEERING PRACTICES.

## [Unreleased] - Step 33 local project studio

### Added
- Project Studio library and reader with published specifications, architecture notes, phases, rubrics, and related lessons and cases.
- Local Node starter scaffolds under `examples/studio-starters/` with smoke tests and learner acceptance tests.
- `npm run validate:studio` and studio journey tests.

### Changed
- Desktop navigation, Home, Curriculum, Dashboard, and search can open Project Studio.
- Studio progress is stored on the existing `dfs-projects-portfolio-v1` key without resetting Step 22 portfolio data.
- Published projects now use project-specific phase journeys. Discovery also filters by skill, prerequisite lesson, and local status.

### Notes
- Eleven projects are published. One draft stays private in the UI. No browser IDE. No server execution of learner code. Local only. Not pushed.
- Verdict: LOCAL PROJECT STUDIO.

## [Unreleased] - Step 32 local engineering case studies

### Added
- Engineering case library with documented incidents, public system sources, and labeled hypothetical scenarios.
- Case reader with claim classes, diagrams, decision records, incident analysis, challenges, and related lessons.
- `npm run validate:cases` and case journey tests.

### Changed
- Desktop navigation, Home, Curriculum, and search can open the case library. Older playground case catalogs remain.
- Playground completion counting ignores engineering-case studied marks.

### Notes
- Twelve cases are published. One draft stays private in the UI. No admin CMS. Local only. Not pushed.
- Verdict: LOCAL ENGINEERING CASE STUDY LIBRARY.

## [Unreleased] - Step 31 local curriculum excellence

### Added
- Central curriculum glossary with 21 published-lesson links, Resources glossary UI, and search indexing.
- Published structured-lesson search index and six additional learning paths with required knowledge and completion criteria.
- Lesson validation for published relationships, glossary links, search-index alignment, and honest code-verification titles.

### Changed
- High-risk lessons were deepened or corrected, including caching, replication, CAP, idempotency, TCP, UDP, auth, cryptography, consensus, and SLOs.
- Published lessons no longer point at unpublished `LES-133` through `LES-157`. Related lessons now appear in the structured reader.
- Curriculum explorer copy no longer claims that every published code example is verified.

### Notes
- Publication remains 135 of 160. `CRS-37` and `CRS-38` stay unpublished. Six code examples remain unverified. Local only. Not pushed.
- Verdict: LOCAL CURRICULUM QUALITY UPGRADE.

## [Unreleased] - Step 30 local practice and assessment

### Added
- Unified Practice route with lesson-linked quizzes, explainable adaptive selection, mistake review, coding traces, and written design labs.
- Shared assessment evaluation, recoverable quiz sessions, per-question outcomes, and local assessment analytics.
- `npm run validate:assessment` for applied questions, design labs, and coding challenge claims.

### Changed
- Lesson quizzes persist in-progress answers, restore submitted checks, and record scored outcomes.
- Ordering and matching answers stay unanswered until the learner completes them. Adaptive harder recommendations require a strictly harder unused question.
- Caching lab models TTL expiration and resets to the starting cache.
- Sampled lesson quizzes use more plausible distractors.

### Notes
- Scoring and history remain browser-local. Learner code is not executed. Live auth and sync are still unwired.
- Verdict: LOCAL PRACTICE AND ASSESSMENT UPGRADE.

## [Unreleased] - Step 29 local personalized learning

### Added
- Published-curriculum learner dashboard with recommendations, mastery, weak-area review, structured paths, goals, revision, history, and optional session tracking.
- Pure learning engines in `src/domain/learning/` with unit tests.

### Notes
- Personalization remains browser-local. Live auth and sync are still unwired.
- Verdict: FOUNDATION IMPLEMENTED.

## [0.1.0] - 2026-12-26 (Static SPA Launch Preparation)

### Added
- Structured learning platform covering CS foundations through distributed systems, cloud, DevOps, cybersecurity, SRE, data engineering, search/geo, AI/ML, testing, enterprise architecture, system design mastery, real-world projects, career prep, engineering leadership, and advanced specializations (`135 / 160` canonical lessons published; `25` remain `not_started`).
- Validated Question Bank (`231` entries across `19` subjects, `42` with code, `2` Mermaid sources), `27` company prep profiles, and Mock & Timed Studio.
- Interactive labs, System Design Workbench (`19` templates + deterministic Architecture Review), and `210` verified non-test runnable example modules (`118 / 118` node tests).
- Static SPA deployment configuration (`vercel.json` with SPA rewrites, security headers, and immutable asset caching), `public/robots.txt`, `public/sitemap.xml`, and `.github/workflows/ci.yml`.
- Post-build static smoke check script (`scripts/smoke-check-dist.mjs`, `npm run smoke:dist`) and PR checklist template.

### Fixed
- Hardened `ErrorBoundary` to clear all `5` `localStorage` keys on explicit reset while keeping non-destructive Reload as the primary action.
- Updated `index.html` metadata (description, Open Graph, Twitter) to reflect the full platform.
- Stabilized lazy-load timeout in `src/__tests__/app.test.tsx` (`timeout: 5000`).

### Known Issues & Limitations
- Client-side `localStorage` persistence only (no multi-user auth, backend, database, or cross-device sync; deferred to M8).
- Canonical Step 03 `CRS-37` (`LES-133..144`) and `CRS-38` (`LES-145..157`) remain `not_started` (`25 / 160`).
- Live browser responsive screenshot QA and Core Web Vitals measurement remain blocked (no Chromium/Chrome/Playwright binary in sandbox).
- Live network-based `npm audit` has not been run offline.
- Local Python `3.9.6` lacks PyTorch and GPU support.
