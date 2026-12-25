# 21. Complete Product Acceptance Matrix

Project: Design for Scale
Phase: 02 (Architecture Specification)
Baseline commit: `d61c38c`

This matrix defines measurable "done" criteria across every platform module and cross-cutting quality gate. Current status reflects verified state at commit `d61c38c` (not future targets).

---

## 1. Module Acceptance Matrix

| Module | Measurable Acceptance Criteria | Current Baseline | Target Milestone |
| --- | --- | --- | --- |
| **01. Learning Home** | Displays real continue-learning pointer, active path, recent attempts, bookmarks, weak areas, and onboarding for new guests. Zero fake stats or synthetic streaks. | Partial (live inventory wired; QBank stats pending) | M3 |
| **02. Complete Curriculum** | All 27 mandatory domains mapped hierarchically with prerequisites, difficulty, durations, and honest Level 0 vs Level 4 badges. | 13 Level 4 lessons; 1,595 raw roadmap strings | Step 03, M6 |
| **03. Lesson Reader** | Full textbook layout, code with expected output, responsive explained SVGs, worked examples, misconceptions, exercises, quizzes, ToC, notes, bookmarks, prev/next links, URL deep link. | Rich desktop reader; ToC/Notes hidden below `xl`; no URL route | M1, M2 |
| **04. Interview Question Bank** | 10,000+ unique, validated 15-section answers across 19+ subjects and 4 calibrated difficulties; manifest-backed pagination (25/page); visual Mermaid rendering; 0 errors/dupes/dashes. | 69 validated (0 errors, 0 dashes); eager shard load; raw Mermaid code | M2, M3, M4, M5 |
| **05. Company Preparation** | 24+ (currently 27) major companies with role focus, system themes, linked validated questions, and honest provenance disclaimers. | 27 profiles shipped | M4, M5 |
| **06. Interactive Labs** | Stateful, math-verified client simulations with presets, failure toggles, reset, completion persistence, and responsive controls. Includes CS, OS, DSA, Net, DB, DistSys, SQL, K8s, Raft. | 12 functional labs with tests | M7 |
| **07. Case Studies** | 24+ (40 in catalog) deep architecture guides with requirements, math, APIs, schema, diagrams, read/write paths, failures, security, trade-offs, and follow-ups. | 8 deep guides / 32 catalog prompts | M7 |
| **08. System Design Workbench** | Editable canvas (plus mobile list editor), connections, capacity math, fault injection, rule-based feedback, ADRs, Markdown/JSON export. | Desktop canvas + 4 fault injectors work; mobile list editor missing | M2 |
| **09. Unified Search** | Single `Cmd/Ctrl+K` palette searching lessons, QBank manifest, case studies, labs, companies, roadmap, and glossary with typo tolerance, filters, and deep links. | Searches core entities; QBank manifest integration pending | M3 |
| **10. Personal Learning Space** | Bookmarks, Markdown Notes CRUD, attempts log, spaced revision queue, guest JSON export/import backup, optional Phase B cloud sync. | Notes CRUD & localStorage active; JSON backup & QBank links pending | M1, M3, M8 |
| **11. Mock & Timed Studio** | Realistic timed practice, revision mode, 0 to 10 rubric scoring, self-reflection log persisted with real timestamps. | 12 structured scenarios shipped | M4 |
| **12. Technical Glossary** | Searchable dictionary of core engineering terms with plain-English definitions and cross-links to lessons/QBank items. | Planned entity in IA & schema | M6 |
| **13. Governance & Errata** | CLI validator, editorial state machine, ledger tracking separate pools, and learner "Report an error" workflow (Phase B). | `validate-qbank.mjs` + ledger active; UI errata form Phase B | M4, M8 |

## 2. Cross-Cutting Quality Gates

| Quality Gate | Measurable Pass Criteria | Current Status |
| --- | --- | --- |
| **URL Routing & SEO** | Clean browser URLs, Back/Forward, refresh retention, 404 fallback, dynamic `<title>`/meta, `vercel.json`, `robots.txt`, `sitemap.xml`. | Not started (`useState` switcher today) -> M1 |
| **Mobile Usability** | Zero unintended horizontal body overflow at `320`, `375`, `390`, `430`, `768`, `1024px`. All 13 modules reachable via 5-slot bar + `More` sheet. Code/SVG scroll inside own wrappers. | Partial (missing `More` sheet, SVG scroll wrapper, Lesson drawer) -> M2 |
| **Touch Targets** | Interactive controls `>= 44x44px` on coarse pointers. | Partial (`Button` `h-8`/`h-9` below guideline) -> M2 |
| **Accessibility** | WCAG AA contrast (dark & light), single `<h1>` per view, keyboard focus trap & restore, visible `:focus-visible`, `aria-live` announcements, `prefers-reduced-motion`. | Needs CI axe-core check -> M2 / M8 |
| **Performance** | Initial shell JS `<= 450 kB` raw; lazy shard `<= 120 kB` raw; 0 chunk warnings; manifest `<= 250 kB` gzip at 10K; LCP `<= 2.5s`, CLS `<= 0.1`, INP `<= 200ms` (CI). | Bundle budgets pass (`401.01 kB`); Lighthouse CI pending |
| **Security** | Zero `dangerouslySetInnerHTML` on untrusted data, Mermaid `securityLevel: 'strict'`, Zod-parsed backup imports, Phase B Argon2id + `HttpOnly`/`Secure`/`SameSite=Lax` cookies + parameterized SQL. | Client clean; Mermaid strict mode pending M2; backend M8 |
| **Reliability & Recovery** | Corrupted `localStorage` never crashes app; `ErrorBoundary` offers safe recovery for all storage keys (`dfs-workbench-v1` + `dfs-learning-v2`) with export-first option. | Partial (`ErrorBoundary` misses `dfs-learning-v2`) -> M1 |
| **Content Honesty** | 0 em/en dashes in new content; 0 banned filler phrases; 0 unbacked provenance claims; 0 inflated merged counters. | QBank passes 100%; legacy files have 72 em / 47 en dashes -> M4 |
| **Automated Checks** | `validate:qbank`, `typecheck`, `lint`, `test`, `build` all exit `0`. | All 5 pass at `d61c38c` |
