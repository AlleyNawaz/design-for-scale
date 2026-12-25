# 01. Complete Product Audit: Design for Scale

Audit date: 2026-12-25
Baseline commit inspected: `5513f6a`
Repository: `AlleyNawaz/design-for-scale`
Live deployment target: `https://designforscale.vercel.app/` (not fetched live from this sandbox; repository source inspected directly)

---

## 1. Executive Summary

Design for Scale has a solid frontend foundation: React 19, Vite 6, TypeScript 5.8 (strict), Tailwind CSS v4, working dark and light themes, 12 real interactive engineering labs, an evaluated architecture playground with failure injection, 13 deep 13-part lessons, 8 deep system design case studies, a dedicated Notes manager, 27 company prep profiles, and 69 validated answer-complete benchmark interview questions across 19 subjects.

However, as a **complete university-quality education and 10,000-question interview platform**, the product still has major content, routing, mobile navigation, and scalability gaps:

1. **Over 1,500 roadmap topics have no internal lessons (P1).** Only 13 authored lessons exist. Opening almost any topic in the 27-section roadmap shows a status banner, a note textarea, and sibling links rather than real teaching material.
2. **Interview question bank is at 69 of 10,000+ target (P1).** The 69 newly authored questions meet a strong 15-section standard, but 9,931 additional unique questions remain unauthored, and 102 older roadmap/behavioral/senior question strings in `InterviewsView` still have zero answers.
3. **No URL routing or deep links (P1).** `src/App.tsx` tracks the active page using React `useState<PlatformRoute>('home')`. Browser refresh drops learners back to the home view, browser Back/Forward does not work, links cannot be shared, and search engines cannot index individual lessons, questions, or case studies.
4. **No Mermaid visual renderer (P2).** `QuestionDetailReader` renders `diagramMermaid` strings as raw code text inside `<CodeBlock language="mermaid">` rather than drawing visual SVG diagrams.
5. **Mobile bottom navigation hides Notes and Resources (P2).** `PlatformMobileNav` shows 6 icons (`Home`, `Dash`, `Learn`, `Labs`, `Build`, `Prep`), leaving phone users no direct tap target for `Notes` or `Resources`.
6. **Question Bank loads all shards on mount (P2 for scale).** `QBankBrowser` calls `loadAllQBankQuestions()`, which is fast at 69 questions (~260 kB raw across 19 lazy chunks) but will strain browser memory once the bank grows toward 10,000 complete answers.
7. **Legacy copy contains em dashes and en dashes (P3).** Older files (`lessons-foundations.ts`, `lessons-systems.ts`, `enrichments-*.ts`, `case-studies-deep.ts`, `interviews.ts`) still contain 72 em dashes and 47 en dashes combined. All 19 new Question Bank shards contain 0 em dashes and 0 en dashes.

---

## 2. Existing Architecture and Technology Stack (Verified from `package.json`)

- Frontend: `react` `^19.1.0`, `react-dom` `^19.1.0`
- Language: `typescript` `~5.8.3` (strict checking via `tsc --noEmit -p tsconfig.app.json`)
- Build tool: `vite` `^6.3.4` with `@tailwindcss/vite` `^4.1.4`
- Styling: Tailwind CSS v4 + custom CSS tokens in `src/index.css`
- UI primitives: `@base-ui/react` `^1.10.0`, `cmdk` `^1.1.1`, `lucide-react` `^0.511.0`, `sonner` `^2.0.3`
- Charts: `recharts` `^2.15.3`
- Validation: `zod` `^3.25.0`
- Testing: `vitest` `^3.1.2`, `@testing-library/react` `^16.3.0`, `@testing-library/user-event` `^14.6.1`, `jsdom` `^26.1.0`
- Persistence: browser `localStorage` only (`dfs-workbench-v1`, `dfs-learning-v2`, `dfs-theme`). No backend, database, or authentication exists yet.
- Routing: none (`useState` view switcher in `src/App.tsx`).

---

## 3. Complete Route Inventory (10 Application Views)

All routes are currently virtual views switched via `route` state in `src/App.tsx` lines 60 to 156 (no real browser URL paths).

| Route State | Component | Status | Actual Content & Functionality | Key Gaps / Issues | Priority |
| --- | --- | --- | --- | --- | --- |
| `home` | `HomeView`, `HeroRequestMap` | Partially complete | Interactive 9-hop request lifecycle map, domain/lab/case links, footer links. No fake stats or testimonials. | No URL path; reads slightly as an overview page rather than direct course resume. | P2 |
| `dashboard` | `DashboardView` | Partially complete | Local-first active path ring, daily goal ring, streak, weak lessons (`< 80%`), bookmarks, live `ContentAuditReport` inventory panel. | Missing Question Bank mastery stats (`qbankAttempts` mastered vs review counts, per-subject progress). | P2 |
| `curriculum` | `CurriculumView` | Partially complete | 10 domains, 7 paths, 27-section roadmap tree (1,595 raw topic items), 47-item Master Tracker, search and filters. | Vast majority of the 1,595 topics have no internal lessons; course structure does not yet cover all 27 mandatory subjects with deep prose. | P1 |
| `topic` | `TopicDetailView` | Superficial (for unpaired topics) | Status toggle, bookmark, difficult flag, note box, paired lesson link if present, sibling list. | **1,500+ topics display only a syllabus notice and note box with zero teaching content.** | P1 |
| `lesson` | `LessonReader` | Partially complete | 13 authored lessons with inline SVG diagrams, worked examples, code + expected output, misconceptions, mistakes, solvable exercise, 5 quiz items, 5 short prompts, notes, bookmarks. | Only 13 lessons exist; older lesson prose contains 72 em/en dashes across foundations/systems/enrichments; interview prompts inside lessons have only 1 to 2 line guidance. | P1 |
| `labs` | `LabsView` (12 labs) | Partially complete | 12 genuine interactive simulations (CPU/Two's Complement, OS Scheduling/Deadlock, Hash Table/Binary Search, CIDR/TCP, Request/TLS, Load Balancing, Rate Limiter/Circuit Breaker, Caching, B-Tree/ACID, Consistent Hashing, Quorum/CAP, Message Queue) with `Mark lab done`. | Missing SQL execution lab, Kubernetes pod/node simulator, and interactive Raft election stepper. | P2 |
| `playground` | `PlaygroundView`, `TopologyView`, `CapacityView`, `TradeoffsView`, `SpecView`, `CaseStudyCatalog`, `CaseStudyReader` | Partially complete | Drag/zoom topology canvas, live capacity math, Recharts charts, ADR matrix, Markdown/JSON export, 4 Break It fault injectors with Restore, 8 deep case guides, 40-item catalog. | 32 / 40 catalog items have no deep guide; only 5 have interactive canvas presets. | P1 |
| `interviews` | `InterviewsView`, `QBankBrowser`, `QuestionDetailReader` | Partially complete | 69 validated 15-section benchmark questions (29 with code, 2 with Mermaid source), 27 company prep tracks, 12 mock scenarios with Study/Practice/Mock/Timed/Revision modes + 0 to 10 rubric, 8-step framework. | **9,931 questions remaining to reach 10,000 minimum; 102 older roadmap/behavioral/senior strings still unanswered; Mermaid rendered as code text, not SVG; loads all shards at once.** | P1 |
| `notes` | `NotesView` | Partially complete | Search, filter, edit, delete lesson and topic notes, bookmarks, difficult items. | Does not display `qbankBookmarks` or `qbankAttempts` notes yet; unreachable from bottom mobile nav bar. | P2 |
| `resources` | `ResourcesView` | Complete (as supplementary library) | 15 primary references plus 13 Part-24 resources tagged Official vs Third-party, search, save toggle. | Unreachable from bottom mobile nav bar. Must remain strictly supplementary. | P3 |

---

## 4. Broken, Incomplete, and Risky Technical Findings

| ID | Priority | File Path | Evidence | Impact & Root Cause |
| --- | --- | --- | --- | --- |
| F-01 | **P1** | `src/App.tsx:60` | `const [route, setRoute] = useState<PlatformRoute>('home');` | No URL routing. Refreshing loses current lesson/question/lab; Back/Forward broken; zero SEO indexability. |
| F-02 | **P1** | `src/components/roadmap/topic-detail-view.tsx` | Unpaired topics render notice badge `Roadmap syllabus entry` with no teaching body | 1,500+ topics fail the core requirement to teach directly inside the platform. |
| F-03 | **P1** | `src/components/interviews/interviews-view.tsx` | `sections` and `behavioral` tabs render raw strings (`78 + 15 + 9 = 102`) with no answers | Learners see unanswered question titles with only a checkmark button. |
| F-04 | **P1** | `src/data/qbank/shards/` | 69 published questions out of 10,000 minimum | Benchmark exists and passes all checks, but mass validated production has not yet reached target. |
| F-05 | **P2** | `src/components/qbank/qbank-browser.tsx` | Calls `loadAllQBankQuestions()` on mount | Works smoothly at 69 items, will bloat browser RAM/parse time past ~1,500 to 10,000 full answers without a summary manifest or backend search. |
| F-06 | **P2** | `src/components/qbank/question-detail-reader.tsx` | `diagramMermaid` passed into `<CodeBlock language="mermaid">` | Visual learners see raw text markup instead of a rendered SVG sequence diagram. |
| F-07 | **P2** | `src/components/shell/platform-nav.tsx` | `MOBILE_NAV` contains 6 items (omits `Notes` and `Resources`) | Phone users have no visible tap entry to Notes or Resources without knowing `Ctrl+K` / Search button. |
| F-08 | **P2** | `src/components/shell/error-boundary.tsx:31-38` | `handleResetWorkspace` deletes only `dfs-workbench-v1` | If `dfs-learning-v2` somehow causes a render error, resetting workspace from the error screen will not clear it. |
| F-09 | **P2** | `index.html:21-35` | Meta description references only "architecture workbench" | Outdated SEO/Open Graph copy; missing `sitemap.xml` and `robots.txt` in `public/`. |
| F-10 | **P3** | `src/data/curriculum/*.ts` | 72 em dashes and 47 en dashes across legacy lesson/case/interview files | Violates the plain punctuation style guide (all 19 new Question Bank shards are clean at 0). |

---

## 5. Security Concerns

- No `dangerouslySetInnerHTML`, no `eval`, no raw user code execution on server, no committed `.env` or secrets.
- External links properly use `target="_blank" rel="noreferrer noopener"`.
- **Concern to guard in future phases:** If user-authored Markdown/HTML notes or a remote Mermaid renderer is added later, enforce strict sanitization and `securityLevel: 'strict'` in Mermaid so XSS cannot execute. If code execution is added, run strictly inside isolated sandboxes (never on the app server).
