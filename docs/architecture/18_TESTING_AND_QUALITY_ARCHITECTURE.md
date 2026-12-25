# 18. Testing and Quality Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)
Baseline commit: `d61c38c`

---

## 1. Current Baseline

Verified as of commit `d61c38c`:
- `npm run typecheck` (`tsc --noEmit -p tsconfig.app.json`): 0 errors.
- `npm run lint` (`eslint .`): 0 errors, 0 warnings.
- `npm run validate:qbank` (`node scripts/validate-qbank.mjs`): 69 questions, 0 errors, 0 duplicates, 0 em/en dashes, 0 banned phrases.
- `npm test` (`vitest run`): 37 / 37 tests passed across 7 suites (`engine.test.ts`, `platform.test.ts`, `roadmap.test.ts`, `content-audit.test.ts`, `lab-engines.test.ts`, `qbank.test.ts`, `app.test.tsx`).
- `npm run build` (`tsc -b && vite build`): clean build, 0 oversized-chunk warnings, 19 lazy QBank shard chunks.

**Known verification gap:** No Playwright, Chromium, or Google Chrome binary is installed in the current sandbox environment, so browser-rendered layout checks, real mobile touch verification, and live `https://designforscale.vercel.app/` checks remain unverified until run in CI or on real hardware.

## 2. Testing Pyramid

| Layer | Tooling | Scope | Target Speed |
| --- | --- | --- | --- |
| Static analysis | TypeScript 5.8 + ESLint 9 | Strict typing, React hooks rules, unused code | < 10 s |
| Content validation | `validate-qbank.mjs` + `content-audit.test.ts` | Zod schemas, depth floors, code presence, provenance, Jaccard dupes, punctuation lint | < 15 s |
| Unit tests | Vitest 3 | Pure math engines, capacity estimator, lab simulators, scoring rubrics, URL router parser, storage migrations | < 5 s |
| Component & integration tests | Vitest + React Testing Library + jsdom | Route navigation, QBank filtering, lesson quiz state, notes CRUD, lab tabs, fault injection, `ErrorBoundary` | < 30 s |
| E2E & visual tests (planned CI) | Playwright (Chromium + WebKit) | Real browser routing, Back/Forward, refresh retention, search Cmd+K, offline backup/restore, screenshots across breakpoints | < 3 min |
| Accessibility checks (planned CI) | `@axe-core/playwright` + manual keyboard pass | WCAG AA contrast, heading hierarchy, focus traps, landmarks, touch targets | Part of E2E |
| Real-device QA | iOS Safari + Android Chrome | Scroll inertia, safe-area insets, pinch/overflow on diagrams and code blocks, soft keyboard handling | Per milestone release |

## 3. Unit Testing Strategy

Every pure calculation and state transition module must keep unit coverage:

1. **System Design Engine (`src/domain/engine.ts`):** QPS math, read/write amplification, cache hit ratio impact, storage replication multipliers, network egress, cost bounds, and divide-by-zero safety.
2. **Lab Simulation Engines:** CPU register step execution, cache hit/miss counters, OS scheduling turnaround/waiting times, page replacement faults, consistent hashing key distribution, token bucket rate limiting, circuit breaker state transitions (`closed -> open -> half_open`), and quorum overlap checks.
3. **Storage & Migrations (`localStorage`):** Round-trip serialization, corrupted JSON fallback, unknown schema version migration, quota-exceeded graceful handling, and export/import backup merge without clobbering newer timestamps.
4. **Routing & Query Serialization (M1):** Parsing `/qbank?subject=dbms-sql&difficulty=advanced`, invalid slug fallback to 404 view, canonical redirects for archived slugs.
5. **QBank Validator:** Unit tests feeding deliberately broken fixtures (missing code on coding question, `publicly_documented` without URL, em dash in prose, Jaccard similarity > 0.78, banned phrase) to prove every gate fails loudly.

## 4. Integration Testing Strategy

Tests in `src/test/app.test.tsx` and future feature test files should exercise real user journeys instead of mocking child components away:

- Opening a Level 4 lesson, switching tabs, completing quiz questions, checking completion persistence across unmount/remount.
- Switching lab tabs (including non-default tabs like Number Systems & CPU Cycle Lab) and verifying outputs update immediately when parameters change.
- Opening Playground, injecting a failure scenario, verifying health alerts trigger, restoring atomic snapshot cleanly.
- Filtering QBank by subject, difficulty, provenance, and search query; opening a 15-section answer reader; toggling bookmark and adding a personal note.
- Completing a Mock Studio timed run and checking rubric score persistence.
- Triggering a render error inside `ErrorBoundary` and confirming selective recovery clears only broken state without silent data loss (fixing current `dfs-workbench-v1`-only behavior).

## 5. Planned E2E Playwright Test Matrix (CI)

Once Playwright is added to CI (outside the local sandbox limitation):

| Flow ID | Journey Verified | Viewports |
| --- | --- | --- |
| E2E-01 | First visit -> Start Learning -> complete lesson quiz -> reload -> progress retained | 390x844, 1440x900 |
| E2E-02 | Deep URL load `/qbank/db-0005` -> Back button -> Forward button -> shareable URL preserved | 390x844, 1440x900 |
| E2E-03 | Global Search (`Cmd/Ctrl+K`) -> query typo -> jump to lesson, QBank item, and glossary term | 1280x800 |
| E2E-04 | Mobile navigation -> open `More` sheet -> visit `Notes` and `Resources` -> verify no horizontal overflow | 320x568, 390x844 |
| E2E-05 | Diagram & code readability -> scroll wide SVG and code block horizontally inside own container while body stays flush | 320x568 |
| E2E-06 | Guest backup export -> clear storage -> import backup -> exact progress, notes, and bookmarks restored | 1440x900 |
| E2E-07 | Dark and light theme switch -> no invisible text, no flash on reload, accessible contrast ratios | 390x844, 1440x900 |
| E2E-08 | Reduced motion (`prefers-reduced-motion: reduce`) -> transitions disabled cleanly, content fully visible | 1280x800 |

## 6. Performance Budgets and Regression Checks

Enforced in CI on production build (`npm run build`):

| Metric | Budget | Current Status |
| --- | --- | --- |
| Initial shell JS (`index.js`) | <= 450 kB raw (~135 kB gzip) | 401.01 kB raw / 120.64 kB gzip (Pass) |
| Single lazy QBank shard chunk | <= 120 kB raw (~35 kB gzip) | 10.54 to 26.04 kB raw (Pass) |
| Oversized chunk warnings | 0 | 0 (Pass) |
| Initial CSS payload | <= 100 kB raw | Checked per build |
| QBank catalog manifest (M3 target) | <= 250 kB gzip for 10,000 summary rows | Not yet generated (69 rows today) |
| LCP (4G throttled mobile, CI) | <= 2.5 s | Pending Lighthouse CI setup |
| CLS (all breakpoints, CI) | <= 0.1 (target 0.0) | Pending Lighthouse CI setup |
| INP (filter/search interactions) | <= 200 ms | Pending browser profiling |

## 7. Security Testing Checklist

- Verify zero `dangerouslySetInnerHTML`, `eval`, or `new Function` usage on untrusted or user-editable content.
- Verify Mermaid renderer (once installed in M2) runs in `securityLevel: 'strict'` with HTML labels disabled and SVG sanitized against `javascript:` URIs and inline event handlers.
- Verify JSON backup import strictly parses through Zod, caps file size, and strips unexpected keys (prototype pollution protection).
- Phase B backend tests: parameterized SQL check, cross-user IDOR tests (User A cannot read/edit/delete User B notes or workbenches), CSRF/cookie flags check, rate-limit 429 verification, and Argon2id password policy test.

## 8. Responsive and Accessibility Verification Checklist

Every PR touching UI checks:
1. No unintended `document.documentElement.scrollWidth > window.innerWidth` at `320`, `375`, `390`, `430`, `768`, `1024`, `1280`, and `1440px`.
2. Touch targets `>= 44x44px` on coarse pointers (specifically fixing current `Button` `h-8`/`h-9` sizes under `@media (pointer: coarse)`).
3. One `<h1>` per view, logical heading order, labeled form controls, and visible `:focus-visible` outlines.
4. Dialogs, drawers, and command palette trap focus and restore focus to trigger on Escape close.
5. `aria-live="polite"` announces async search result counts, filter resets, and save/backup confirmations.

## 9. Release Gate Commands

Before every milestone commit:
```bash
npm run validate:qbank
npm run typecheck
npm run lint
npm test
npm run build
```

All five commands must exit `0` with zero new warnings. Any milestone altering UI navigation, diagrams, or mobile layout additionally requires real-browser verification once Playwright is enabled in CI.
