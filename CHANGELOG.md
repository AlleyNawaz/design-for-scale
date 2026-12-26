# Changelog

All notable changes to **Design for Scale** are documented in this file.
Versioning follows [Semantic Versioning](https://semver.org/) starting from the current repository baseline (`0.1.0`). No historical releases have been fabricated.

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
