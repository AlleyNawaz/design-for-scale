# 22. Architecture Review Report (Principal Self-Review)

Project: Design for Scale
Phase: 02 (Architecture Specification)
Baseline commit: `d61c38c`

This report audits the Step 02 blueprint (`docs/architecture/01` through `21`) independently against real repository code, scalability ceilings, security boundaries, and product goals.

---

## 1. Review of 15 Critical Architecture Questions

| # | Review Question | Honest Assessment |
| --- | --- | --- |
| 1 | Does this architecture preserve working code without an unnecessary rewrite? | **Yes.** It retains React 19 + Vite 6 + TypeScript 5.8 + Tailwind CSS v4, all 13 Level 4 lessons, 12 labs, 8 deep case guides, 12 mock scenarios, 69 validated QBank items, and 37 passing tests. |
| 2 | Can the design scale cleanly to 10,000+ detailed interview questions? | **Yes, after Milestone M3.** Today's eager `loadAllQBankQuestions()` works at 69 items but will stall phones at ~1,000+ items. ADR-007 introduces `qbank-manifest.json` + ~100-item sub-batch shards (and Phase B Postgres pagination). |
| 3 | Are content counts and provenance kept honest? | **Yes.** Distinct pools (lessons, QBank, Mock Studio, short prompts, unanswered strings, deep vs catalog cases) remain strictly separated in ledger and UI specs. |
| 4 | Can a learner use every core feature on a 320px to 390px phone? | **Specified, not yet implemented.** Milestone M2 resolves the four concrete blockers verified in code: missing `More` sheet (`Notes`/`Resources`), SVG text shrinkage, hidden Lesson ToC/Notes rail, and `Button` 32 to 36px coarse-pointer heights. |
| 5 | Does the architecture fix deep linking, browser navigation, and refresh loss? | **Yes (Milestone M1).** ADR-006 replaces `useState` view switching (`src/App.tsx:60`) with clean URL routes, `vercel.json` rewrites, dynamic metadata, `robots.txt`, and `sitemap.xml`. |
| 6 | Are educational visuals genuinely rendered and explained? | **Gap closed in spec (M2).** ADR-008 replaces raw Mermaid `<CodeBlock>` output with a lazily imported strict-mode Mermaid SVG renderer plus scrollable responsive wrappers for inline SVGs. |
| 7 | Is user progress safe against corrupted storage or browser cache wipes? | **Not yet implemented (M1).** `ErrorBoundary` currently misses `dfs-learning-v2`, and guest JSON export/import backup is specified for M1. |
| 8 | Does Phase A block or slow down Phase B backend adoption? | **No.** Defining `src/services/` repository interfaces aligned with `17_API_AND_SERVICE_CONTRACTS.md` lets React views move from local shards to `/api/v1/*` cleanly. |
| 9 | Are authentication, authorization, and data isolation sound for Phase B? | **Yes.** Spec requires Argon2id hashing, opaque hashed `HttpOnly`/`Secure`/`SameSite=Lax` cookies, strict `session.userId` scoping (no client-supplied `userId`), parameterized SQL, and Zod validation. |
| 10 | Is untrusted content or code execution safely bounded? | **Yes.** Arbitrary user code execution is explicitly out of scope until sandboxed (gVisor/Firecracker). Mermaid uses `securityLevel: 'strict'` with `htmlLabels: false`. |
| 11 | Is search fast and typo-tolerant across all content types? | **Specified for both phases.** Phase A uses lightweight manifest/inverted matching in M3; Phase B uses Postgres `tsvector` + `pg_trgm` without sending full answer bodies in search payloads. |
| 12 | Are testing and CI budgets realistic? | **Mostly yes, with one current blind spot.** Unit/content/build gates already pass locally, but real-browser Playwright + axe-core + Lighthouse CI must be added externally because the local sandbox has no browser binary. |
| 13 | Are any documents in `docs/` contradicting one another? | **Yes, flagged below.** Legacy `docs/DATABASE_SCHEMA.md` (earlier narrow schema) is superseded in scope by `docs/architecture/06_DATABASE_SCHEMA_AND_DATA_DICTIONARY.md`. See Section 2. |
| 14 | Does the plan protect educational quality while growing to 10,000 items? | **Yes.** Doc 16 combines batch sizing (25 to 50 items), Zod depth floors, mandatory code checks, Jaccard dedupe, punctuation/phrase lint, editorial lifecycle, and errata feedback. |
| 15 | Is the blueprint actionable for Step 03 and Milestone M1 right away? | **Yes.** Dependency map (Doc 20), acceptance matrix (Doc 21), and ADR log (Doc 19) give concrete next steps with zero ambiguity. |

## 2. Document Discrepancies Flagged

1. **`docs/DATABASE_SCHEMA.md` vs `docs/architecture/06_DATABASE_SCHEMA_AND_DATA_DICTIONARY.md`:** The earlier `DATABASE_SCHEMA.md` only modeled lessons, progress, workbench projects, and audit logs. `docs/architecture/06` extends the model to cover all 13 modules (including 10,000+ QBank tables, attempts, revisions, notes, bookmarks, glossary, and errata). Treat `docs/architecture/06` as the canonical Phase B schema going forward, and archive or cross-link the older file during M8.
2. **Legacy prose punctuation:** Step 02 docs and all 19 QBank shards enforce zero em/en dashes. Older curriculum/case/interview files still contain 72 em dashes and 47 en dashes; tracked cleanly under M4.
3. **Earlier audit counts vs QBank schema sum:** The taxonomy target sum across all 19 subjects equals `10,200` (exceeding the `10,000` minimum requirement). Both figures appear consistently as `10,000 min (9,931 remaining)` and `10,200 matrix sum (10,131 remaining)`.
4. **Filename shift caught and fixed during Step 02 authoring:** During parallel doc writing, files `12` through `16` shifted by one index. All headings (`01` through `22`) were audited and aligned with their exact filenames before finalizing.

## 3. Unresolved Decisions Requiring Future Input

| Decision | Options | Recommended Default | When Needed |
| --- | --- | --- | --- |
| **SPA SEO strategy** | (a) SPA + `vercel.json` + dynamic meta + sitemap vs (b) static prerendering script vs (c) later Next.js/Astro migration | Option (a) in M1; revisit (b) or (c) once organic traffic matters at 1,000+ published pages | M1 / M5 |
| **Mermaid renderer choice** | (a) Lazy-imported `mermaid` (`securityLevel: 'strict'`) vs (b) build-time pre-rendered SVGs in repo | Option (a) in M2 (supports dark/light theme automatically with zero binary bloat); pre-render at build if mobile CPU cost proves high | M2 |
| **Font loading strategy** | (a) Self-hosted `@fontsource` WOFF2 (privacy + offline reliability) vs (b) Google Fonts CDN | Option (a) to eliminate third-party DNS/CLS risk and support offline reading | M1 or M2 |
| **Phase B backend hosting & stack** | (a) Supabase Postgres + Auth vs (b) standalone Node/Fastify API + Neon/Managed Postgres vs (c) Vercel Functions + Postgres | Defer until M8 is explicitly requested; keep `src/services/` adapter vendor-neutral | M8 |
| **Router library** | (a) `react-router-dom` v7 vs (b) TanStack Router | Option (a) for lower bundle overhead and broad familiarity | M1 |

## 4. Key Architectural Risks

1. **High:** Scaling QBank content without running M3 manifest + sub-batching first will regress mobile load performance sharply past ~1,000 questions.
2. **High:** Without Playwright CI, mobile layout regressions (320px SVGs, soft keyboard occlusion, focus traps) remain invisible inside jsdom tests.
3. **Medium:** Authoring speed vs educational depth pressure during M5 (10,000+ answers). Automated gates catch structural issues, but technical review must still catch subtle misconceptions.
4. **Low:** Two `localStorage` keys (`dfs-workbench-v1`, `dfs-learning-v2`) require coordinated backup/restore and recovery inside `ErrorBoundary` during M1.

## 5. Readiness Verdict

**Step 02 Architecture Blueprint is COMPLETE and APPROVED FOR EXECUTION.**

Zero application source files (`src/`), package dependencies, or content datasets were modified during Step 02. All 22 blueprint documents exist in `docs/architecture/` and align directly with verified repository state at commit `d61c38c`.

Recommended next phase: **Step 03: Complete Curriculum Architecture and University-Level Syllabus Design** (or begin **Milestone M1** engineering track in parallel once requested).
