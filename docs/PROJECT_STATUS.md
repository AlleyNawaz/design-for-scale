# Project Status: Design for Scale

Last updated: 2026-12-26
Current branch: `main`
Latest audit commit: `cc6f6f9`
Latest architecture blueprint: Step 02 (`docs/architecture/01` through `22`, commit `b861d1f`)
Latest curriculum blueprint: Step 03 (`docs/curriculum/01` through `24` + `curriculum-data.json` + `validate.mjs`, commit `36b67e7`)
Latest content engine & lessons: Step 04..25 (`docs/content/advanced-engineering-expansion/00..49`, `135 / 160` canonical + `20` CYB + `20` SRE + `20` DE + `22` SIR + `35` AI + `36` QA + `36` EA + `36` SD + `24` RWE projects + `CareerPrepView` + `EngineeringLeadershipView` + `AdvancedExpansionView`, `368` interactive labs, `210` project modules / `118` node tests, `231` core QBank + `60` coding problems + `30` leadership/OSS labs + `30` advanced project specs)

This file is the **permanent single source of truth** across sessions. Future sessions should read this file, `docs/ARCHITECTURE_DECISIONS.md`, and `docs/CONTENT_PRODUCTION_LEDGER.md` directly from the repository before starting the next milestone.

---

## 1. Current Phase

- **Active phase:** `STEP 27: Production Launch, Deployment Execution, Release Management, Operational Monitoring and Real-World Product Validation` -> **COMPLETE (READY WITH DOCUMENTED LIMITATIONS; local commits only, not pushed or deployed)**.
- **Completed phases / milestones:**
  - Original Workbench foundation (topology canvas, capacity estimator, trade-offs/ADRs, spec generator, JSON import/export)
  - Official `Design for Scale` branding and refined dark/light theme system
  - 10-domain curriculum, 27-section roadmap (1,595 raw topic items), 47-item Master Progress Tracker
  - 13 legacy Level 4 authored lessons (`5` Foundations + `8` Systems) with SVG diagrams, worked examples, code outputs, misconceptions, exercises, 5 quiz items each (`65` total), 5 short interview prompts each (`65` total)
  - 12 interactive engineering labs (CS/OS/DSA/Networking/Resilience/Caching/DB/Distributed) with completion persistence
  - Playground Break It fault injectors (4 scenarios + atomic restore)
  - 8 deep real-world system design case study guides (inside 40-item catalog)
  - Dedicated Notes & Bookmarks CRUD view
  - 12 detailed Mock Studio interview scenarios (Study/Practice/Mock/Timed/Revision + 0 to 10 rubric)
  - Question Bank architecture (Zod schema, 19-subject taxonomy, 27 company profiles, automated validator + CLI script, Jaccard duplicate detector)
  - Batch B-001: **69 validated, answer-complete 15-section benchmark questions** (19 lazy Vite chunks)
  - Complete 10-document Step 01 Audit Blueprint (`docs/01` through `docs/10`)
  - Complete 22-document Step 02 Product Architecture Blueprint (`docs/architecture/01` through `22`)
  - Complete 24-document Step 03 University-Level Curriculum Blueprint (`docs/curriculum/01` through `24`, `curriculum-data.json`, `validate.mjs`)
  - Complete Step 04 Content Engine (`docs/content/01` through `11`, Zod schema, `npm run validate:lessons`, `StructuredLessonReader`, `StructuredDiagram`, mobile SVG scroll fix)
  - Complete Step 05 CS Foundation Programme (`docs/content/foundation/01` through `17`): **13 complete approved courses (`CRS-01..09`, `12`, `13`, `16`, `17`), 60 / 160 published 16-section lessons (`100` honestly `not_started`), 56/60 runtime-verified code examples (Node 26, Python 3.9, SQLite 3.54, POSIX sh), 61 diagrams, 60 exercises, 122 quiz items, 0 errors/dashes**
  - Complete Step 06 Professional Software Engineering Programme (`docs/content/software-engineering/01` through `21`): **+5 approved courses (`CRS-10`, `CRS-11`, `CRS-24`, `CRS-36`, `CRS-39` -> `18 / 39` total), 75 / 160 published lessons (`85` `not_started`), 71/75 runtime-verified code (15/15 new in Node 26), 81 diagrams, 75 exercises, 152 quiz items, 6 tested reference projects (`examples/se-projects/`), 2 new interactive labs (`solid-patterns`, `git-refactoring` -> 14 total)**
  - Complete Step 07 Database Engineering Programme (`docs/content/databases/01` through `22`): **+4 approved courses (`CRS-14`, `CRS-15`, `CRS-21`, `CRS-22` -> `22 / 39` total), 92 / 160 published lessons (`68` `not_started`), 88/92 runtime-verified code (17/17 new on `sqlite3 3.54.0` + Node 26), 101 diagrams, 92 exercises, 186 quiz items, 6 tested DB projects (`examples/db-projects/`), 2 new interactive DB labs (`sql-mvcc-lab`, `storage-sharding-lab` -> 16 total)**
  - Complete Step 08 Networking, Web, Backend & API Programme (`docs/content/networking-backend/01` through `30`): **+4 approved courses (`CRS-18`, `CRS-19`, `CRS-20`, `CRS-29` -> `26 / 39` total), 106 / 160 published lessons (`54` `not_started`), 102/106 runtime-verified code (14/14 new in Node 26), 116 diagrams, 106 exercises, 214 quiz items, 8 tested backend projects (`examples/backend-projects/`), 2 new interactive labs (`http-dns-lab`, `auth-browser-lab` -> 18 total)**
  - Complete Step 09 Scalability, Cloud & SRE Programme (`docs/content/scalability-performance/01` through `28`): **+3 approved courses (`CRS-23`, `CRS-25`, `CRS-28` -> `29 / 39` total), 116 / 160 published lessons (`44` `not_started`), 112/116 runtime-verified code (10/10 new in Node 26), 127 diagrams, 116 exercises, 234 quiz items, pure tested `scalability-math.ts`, 8 tested scalability projects (`examples/scalability-projects/`), 2 new interactive labs (`capacity-tail-lab`, `stampede-cdn-lab` -> 20 total)**
  - Complete Step 10 Distributed Systems Engineering Programme (`docs/content/distributed-systems/01` through `25`): **reused canonical `CRS-21..22` (0 duplicates), added pure deterministic `src/domain/ds-sim-engines.ts` (8 tests), 6 new interactive labs (`LAB_CATALOG` `20 -> 26`, mapping all 14 requested simulations), 8 tested DS projects (`examples/ds-projects/` -> `36 / 36`), searchable `src/data/distributed-systems/reference.ts` (40 concepts, 15 hypothetical case studies, 40 glossary entries), and +8 validated QBank answers (`ds-0005..ds-0012` -> `77` total, `12` in `distributed-systems`)**
  - Complete Step 11 Messaging, Kafka & Event-Driven Programme (`docs/content/messaging-event-driven/01` through `28`): **completed canonical `CRS-31` (`LES-119..121` -> `30 / 39` courses, `119 / 160` lessons, `115/119` verified code), added `src/domain/messaging-sim-engines.ts` (5 tests), 6 new interactive labs (`LAB_CATALOG` `26 -> 32`), 10 tested messaging projects (`examples/messaging-projects/` -> `46 / 46`), searchable `src/data/messaging/reference.ts` (45 concepts, 18 hypothetical cases, 45 glossary entries), and +8 validated QBank answers (`de-0004..de-0011` -> `85` total, `11` in `data-engineering`)**
  - Complete Step 12 Cloud Computing, K8s, IaC & Infra Security Programme (`docs/content/cloud-computing/01` through `36`): **completed canonical `CRS-26`, `CRS-27`, `CRS-30` (`LES-105..109`, `LES-117..118` -> `33 / 39` courses, `126 / 160` lessons, `119/126` verified code), added `src/domain/cloud-sim-engines.ts` (4 tests), 6 new interactive labs (`LAB_CATALOG` `32 -> 38`), 12 local zero-cost tested cloud projects (`examples/cloud-projects/` -> `58 / 58`), searchable `src/data/cloud/reference.ts` (35 concepts, 20 hypothetical cases, 53 glossary entries, 16 multi-cloud mappings, 10 cert prep guides), and +8 validated QBank answers (`cd-0004..cd-0011` -> `93` total, `11` in `cloud-devops`)**
  - Complete Step 13 DevOps, Linux, CI/CD, Containers & Platform Engineering Programme (`docs/content/devops-platform-engineering/01` through `37`): **reused canonical `CRS-09`, `CRS-12`, `CRS-26`, `CRS-27`, `CRS-28`, `CRS-30` (0 duplicates), split `reference-libraries` Vite chunk (`90.16 kB`, lowering `index` `497.86 kB` -> `420.31 kB`), added `src/domain/devops-sim-engines.ts` (4 tests), 6 new interactive labs (`LAB_CATALOG` `38 -> 44`, mapping 24 requested simulations), 13 tested DevOps projects (`examples/devops-projects/` -> `71 / 71`, incl. POSIX `02-health-check.sh`), searchable `src/data/devops/reference.ts` (`18` `educational_simulation` incident cases + `30` unique glossary/concept entries), and +8 validated QBank answers (`os-0007..0010` + `cd-0012..0015` -> `101` total, crossing the 100-question milestone)**
  - Complete Step 14 Cybersecurity Engineering Programme (`docs/content/cybersecurity-engineering/01` through `36`): **20 courses (`CYB-01..CYB-20`) aligned with OWASP Top 10:2025, OWASP API Top 10:2023, OWASP LLM Top 10:2025, RFC 9700, NIST SP 800-63B-4, NIST CSF 2.0, and Zero Trust; `src/domain/security-sim-engines.ts` (30 pure deterministic models, 4 tests); 30 interactive labs in `CyberLabsSuite` (`44 core + 30 cybersecurity = 74`); 15 tested standalone projects (`examples/security-projects/` -> `86 / 86`); 20 case studies (7 publicly documented + 13 simulations); 34 safe React diagrams; 31 searchable glossary entries; +18 validated QBank answers (`sec-0004..sec-0021` -> `119` total, `21` in `security`); lazy `cybersecurity-data` Vite chunk (`166.44 kB`, keeping `index` at `420.35 kB`)**
  - Complete Step 15 Site Reliability Engineering Programme (`docs/content/site-reliability-engineering/01` through `34`): **20 courses (`SRE-01..SRE-20`) incl. 8 end-to-end reliability architectures; `src/domain/sre-sim-engines.ts` (30 pure models incl. Google SRE Workbook Ch. 5 multi-window burn-rate alerts, 4 tests); 30 interactive labs in `SreLabsSuite` (`44 core + 30 cyber + 30 SRE = 104`); 15 standalone modules (`examples/sre-projects/` -> `101` modules, `89 / 89` node tests); 20 case studies (3 public + 17 simulations); 33 safe React diagrams; 27 searchable glossary entries; +12 validated QBank answers (`sre-0004..sre-0015` -> `131` total, `15` in `sre`); lazy `sre-data` Vite chunk (`110.46 kB`, `index` `421.43 kB`)**
  - Complete Step 16 Data Engineering Programme (`docs/content/data-engineering/01` through `30`): **completed canonical `CRS-32` (`LES-122..123` -> `34 / 39` courses, `128 / 160` published, `121 / 128` verified code); 20 DE courses (`DE-01..DE-20`) aligned with Apache Iceberg v3, Delta Lake 4.0, Apache Hudi 1.0, Apache Spark 4.0, and Apache Airflow 3.0; `src/domain/de-sim-engines.ts` (3 tests); 30 interactive labs in `DeLabsSuite` (`134` total sims); 15 standalone modules (`examples/data-engineering-projects/` -> `116` modules, `92 / 92` node tests); 20 case studies (2 public + 18 simulations); 36 safe React diagrams; 22 searchable glossary entries; +8 validated QBank answers (`de-0012..de-0019` -> `139` total, `19` in `data-engineering`); lazy `de-data` Vite chunk (`89.68 kB`, `index` `422.94 kB`)**
  - Complete Step 17 Search, IR, Vector & Geospatial Programme (`docs/content/search-information-retrieval/01` through `35`): **completed canonical `CRS-33` (`LES-124..125` -> `35 / 39` courses, `130 / 160` published, `123 / 130` verified code); 22 SIR courses (`SIR-01..SIR-22`) aligned with Elasticsearch 9.6.0, Apache Lucene 10.5.2, OpenSearch 3.10.1 / 2.19.9, pgvector 0.8.7, and PostGIS 3.7.0; `src/domain/search-ir-sim-engines.ts` (5 tests); 40 interactive labs in `SearchIrLabsSuite` (`174` total sims); 18 standalone modules (`examples/search-projects/` -> `134` modules, `94 / 94` node tests); 20 case studies (4 public + 16 simulations); 42 safe React diagrams; 32 searchable glossary entries; +12 validated QBank answers (`db-0006..0008`, `ai-0004..0006`, `hld-0004..0006`, `dsa-0007..0009` -> `151` total, `33` with code, `0` errors); lazy `search-ir-data` Vite chunk (`106.94 kB`, `index` `424.47 kB`)**
  - Complete Step 18 AI, ML, Deep Learning, LLMs, Agents & Production AI Programme (`docs/content/artificial-intelligence-machine-learning/01` through `51`): **completed canonical `CRS-34` (`LES-126..127`) and `CRS-35` (`LES-128..130`) -> `37 / 39` courses, `135 / 160` published, `128 / 135` verified code; 35 AI courses (`AI-01..35`) aligned with PyTorch 2.16.0, scikit-learn 1.10.0, MLflow 3.19.0, vLLM 0.36.0, and OWASP Top 10 for LLM Applications 2026 (Aug 2026); 14 learning paths; `src/domain/ai-ml-sim-engines.ts` (3 tests); 54 interactive labs in `AiMlLabsSuite` (`228` total sims); 29 standalone modules (`examples/ai-projects/` -> `163` modules, `96 / 96` node tests); 20 case studies (4 public + 16 simulations); 64 safe React diagrams; 40 searchable glossary entries; +12 validated QBank answers (`ai-0007..0018` -> `163` total, `18` in `ai-ml-systems`, `33` with code, `0` errors); lazy `ai-ml-data` Vite chunk (`94.82 kB`, `index` `426.49 kB`)**
  - Complete Step 19 Software Testing & Quality Engineering Programme (`docs/content/software-testing-quality-engineering/01` through `51`): **36 courses (`QA-01..36`) aligned with Playwright 1.66.0, Vitest 5.1.2 (repo 3.2.7), pytest 9.2.0, Grafana k6 2.4.0, Pact-JVM 4.7.6 / Pact Broker 2.125.0, OWASP WSTG, and WCAG 2.2 AA; 15 learning paths; `src/domain/testing-sim-engines.ts` (3 tests); 55 interactive labs in `TestingLabsSuite` (`283` total sims); 27 standalone modules (`examples/testing-projects/` -> `190` modules, `98 / 98` node tests); 20 case studies (4 public + 16 simulations); 62 safe React diagrams; 45 searchable glossary entries; +12 validated QBank answers (`pl-0004..0006`, `wb-0004..0006`, `api-0004..0006`, `dp-0004..0006` -> `175` total, `33` with code, `0` errors); lazy `testing-data` Vite chunk (`91.56 kB`, `index` `427.55 kB`)**
  - Complete Step 20 Enterprise Software Architecture & Technical Leadership Programme (`docs/content/enterprise-architecture-leadership/01` through `54`): **36 courses (`EA-01..36`); 10 learning paths; `src/domain/enterprise-arch-sim-engines.ts` (3 tests); 35 interactive labs in `EnterpriseArchLabsSuite` (`318` total sims); 20 projects (8 runnable zero-dependency modules in `examples/enterprise-arch-projects/` -> `198` total modules, `106 / 106` node tests); 25 case studies (5 public + 20 labeled `educational_simulation`); 62 safe React diagrams; 42 searchable glossary entries; +16 validated core 15-section QBank answers (`hld-0007..0010`, `lld-0004..0007`, `beh-0004..0007`, `ds-0013..0016` -> `191` total, `34` with code, `0` errors) + 60 dedicated paginated Q&A items (`76` unique Step 20 questions vs `600` ask honestly tracked as partial backlog); lazy `enterprise-arch-data` Vite chunk (`121.92 kB`, `index` `428.69 kB`). Canonical Step 03 `CRS-37` and `CRS-38` (`25 / 160` lessons) remain `not_started`; live browser screenshot QA remains blocked (no browser binary in sandbox).**
  - Complete Step 21 System Design Mastery, HLD, LLD & Workbench Programme (`docs/content/system-design-mastery/01` through `58`): **36 courses (`SD-01..36`); 12 learning paths; 10-stage interview methodology & deterministic 12-dimension rubric simulator; extended existing `PlaygroundView` with `19` Zod-validated blueprints (`5` existing + `14` new templates) and deterministic rule-based **Architecture Review** (`src/domain/sd-validator.ts`); `src/domain/sd-sim-engines.ts` (3 tests); 50 interactive labs in `SdLabsSuite` (`368` total sims); 40 A-M case studies; 25 LLD OOD exercises (TS/Python/Java); 20 projects (8 runnable ESM modules in `examples/system-design-projects/` -> `206` total modules, `114 / 114` node tests); 22 worked calculation guides; 104 safe React diagrams; 299 unique searchable glossary entries; +16 validated core 15-section QBank answers (`hld-0011..0014`, `lld-0008..0011`, `api-0007..0010`, `db-0009..0012` -> `207` total, `38` with code, `0` errors) + 120 paginated scenario Q&A items (`136` unique Step 21 questions vs `1,000` ask honestly tracked as partial backlog); lazy `system-design-data` Vite chunk (`282.41 kB`, `index` `446.22 kB`). Canonical Step 03 `CRS-37` and `CRS-38` (`25 / 160` lessons) remain `not_started`; live browser screenshot QA remains blocked (no browser binary).**
  - Complete Step 22 Real-World Engineering Projects, Capstones & Portfolio Programme (`docs/content/real-world-engineering-projects/00..50` + `projects/01..24`): **24 full project specs (`RWE-01..24`, 4 implementation levels each); 24 guided implementation labs; 12 integrated engineering scenarios (hints & solutions hidden by default); 10-stage flagship capstone paired with zero-cost runnable starter `examples/capstone-starter/commerce-core.mjs` (`207` total modules, `115 / 115` node tests); private-by-default **Portfolio Builder** (`src/domain/projects-portfolio.ts`, `isSafeHttpUrl`, fact-only resume drafts); deterministic 15-criterion **Assessment Engine**; +12 validated core 15-section QBank answers (`wb-0007..0009`, `dp-0007..0009`, `cd-0016..0018`, `sec-0022..0024` -> `219` total, `38` with code, `0` errors) + 96 project-mapped Q&A items (`108` unique Step 22 questions vs `1,000` ask honestly tracked as partial backlog); lazy `rwe-projects-data` Vite chunk (`99.83 kB`, `index` `447.20 kB`). Canonical Step 03 `CRS-37` and `CRS-38` (`25 / 160` lessons) remain `not_started`; live browser screenshot QA blocked (no browser binary); Python `3.9.6` lacks PyTorch/GPU.**
  - Complete Step 23 Career Preparation & Technical Interview Mastery Programme (`docs/content/career-interview-mastery/00..69`): **lazy `CareerPrepView` tab inside `InterviewsView` reusing existing `QBankBrowser`, 27 company profiles, Mock & Timed Studio, Step 22 Portfolio Builder, and Step 21 System Design Workbench; `5` Career Tracks (`A..E`), `17` DSA Modules, `18` Coding Patterns, `6` Language Guides; `60` distinct coding interview problems in honest **Non-Execution Mode** (`1,440` backlog vs `>= 1,500` ask honestly tracked as `partially_implemented`) + `12` verified runnable Node.js exports (`examples/coding-interview/` -> `208` non-test modules, `116 / 116` node tests); `9` Technical Interview Tracks, `20` Role-Specific Prep Paths, `4` Prep Plans (30/60/90/180-day), `9`-topic Diagnostic Quiz; `16` Behavioral STAR/CDAOR prompts + private Story Builder; private-by-default Resume & CV Builder (deterministic validator, Markdown/print export, no binary PDF/DOCX or ATS guarantee) + Job Application Tracker (`8` statuses, `isSafeHttpUrl` guard) persisted in `localStorage` (`dfs-career-prep-v1`); `8` Career Communication exercises + live storage analytics; +12 validated core 15-section QBank answers (`dsa-0010..0013` with `codeExample`, `beh-0008..0011`, `oop-0004..0005`, `cs-0006..0007` -> `231` total, `42` with code, `19` subjects intact, `0` errors); lazy `career-prep-data` (`71.17 kB`) and `career-prep-view` (`29.40 kB`), `index` `447.80 kB`. Verified: `vitest` `45 / 45` files / `172 / 172` tests (`9.72 s`), `build` `3.29 s`, `0` dashes. Canonical Step 03 `CRS-37` and `CRS-38` (`25 / 160` lessons) remain `not_started`; live browser screenshot QA blocked (no browser binary); Python `3.9.6` lacks PyTorch/GPU.**
  - Complete Step 24 Engineering Leadership, Open-Source, Technical Communication & Professional Growth Programme (`docs/content/engineering-leadership-professional-growth/00..61`): **lazy `EngineeringLeadershipView` tab inside `InterviewsView` (`leadership-growth-data` `34.99 kB`, `index` `448.39 kB`); `6` career stages (`A..F` incl. distinct Engineering Manager path); `18` professional courses (`pl-01..18`); `12` learning paths; `25` simulated case studies (`educational_simulation`); `30` practical labs (incl. `12` open-source exercises `OS-01..12`); `29` reusable document templates with local Markdown copy export; private-by-default Growth Tracker (`dfs-leadership-growth-v1`, `isSafeHttpUrl` guard); Staff & Principal Practice Workbench (`14` scenarios, deterministic 6-dimension reasoning check); `14`-criterion evidence-based assessment rubric; runnable helpers in `examples/leadership-labs/` (`209` non-test modules, `117 / 117` node tests); search indexing (`elc:`, `ellab:`). Verified: `vitest` `47 / 47` files / `177 / 177` tests (`11.45 s`), `build` `3.31 s`, `0` dashes. Canonical Step 03 `CRS-37` and `CRS-38` (`25 / 160` lessons) remain `not_started`; live browser screenshot QA blocked (no browser binary); Python `3.9.6` lacks PyTorch/GPU.**
  - Complete Step 25 Advanced Engineering Specializations, Emerging Technologies & Research Mastery Programme (`docs/content/advanced-engineering-expansion/00..49`): **lazy `AdvancedExpansionView` tab inside `CurriculumView` (`index` `449.02 kB`); `20` advanced specializations (`sp-01..20`); `25` emerging technologies (`et-01..25`) classified by maturity (`Established`/`Production Adoption`/`Emerging`/`Research-Stage`, dated `2026-12-26`); `6` industry domains (Fintech, Healthcare, Geospatial, E-commerce, Gaming, Telecom); `12` analytical/simulated research tracks (`rt-01..12`); `30` advanced project specs (`ap-01..30`); `18`-node interactive curriculum knowledge graph linking real lessons/specializations/projects; runnable lab sims in `examples/advanced-expansion/systems-core.mjs` (`210` non-test modules, `118 / 118` node tests); search indexing (`sp:`, `et:`). Verified: `vitest` `48 / 48` files / `180 / 180` tests (`app.test.tsx` rerun `10 / 10` isolated), `build` `4.38 s`, `0` dashes. Canonical Step 03 `CRS-37` and `CRS-38` (`25 / 160` lessons) remain `not_started`; specialist QBank backlog honestly documented (`231` core entries); live browser screenshot QA blocked; Python `3.9.6` lacks PyTorch/GPU.**
  - Complete Step 26 Product Maturity & Static SPA Production Readiness (`docs/step-26/00..22`): **added `vercel.json` (SPA fallback rewrites + `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` headers), `public/robots.txt`, `public/sitemap.xml`, and `.github/workflows/ci.yml` (Node 22 quality gates); updated `index.html` meta/OG/Twitter descriptions; hardened `ErrorBoundary` to clear all `5` `localStorage` keys on explicit reset; stabilized lazy-load flake in `src/__tests__/app.test.tsx:82` (`timeout: 5000`). Verified: `validate:lessons` `135 / 160` (`0` err), `validate:qbank` `231` (`0` err), `typecheck` `0` err, `lint` `0` err, `test:examples` `118 / 118` (`210` modules), `vitest` `48 / 48` files / `180 / 180` tests (`app.test.tsx` `10 / 10` post-fix), `build` `4.58 s` (`index` `449.14 kB`, gzip `134.21 kB`), `0` dashes. Verdict: ready for static SPA deployment; backend/auth/multi-user sync, live CWV, live browser screenshot QA, and `CRS-37/38` (`25 / 160` `not_started`) remain honestly open.**
  - Complete Step 27 Production Launch Preparation & Release Readiness (`docs/step-27/00..20`): **added `CHANGELOG.md` (`0.1.0` honest baseline), `scripts/smoke-check-dist.mjs` (`npm run smoke:dist`, wired into `ci.yml`), `Permissions-Policy` + immutable `/assets/*` caching in `vercel.json`, and `.github/PULL_REQUEST_TEMPLATE.md`. Verified: `validate:lessons` `135 / 160` (`0` err), `validate:qbank` `231` (`0` err), `typecheck` `0` err, `lint` `0` err, `test:examples` `118 / 118` (`210` modules), `vitest` `48 / 48` files / `180 / 180` tests (`8.40 s`, zero flakes), `build` `2.98 s` (`index` `449.14 kB`, gzip `134.21 kB`), `smoke:dist` (`4` files, `104` assets, `0` errors), `0` dashes. Verdict: **READY WITH DOCUMENTED LIMITATIONS** (not pushed or deployed; awaiting explicit authorization).**
- **Pending phases / milestones (see `docs/08_PRODUCT_REBUILD_ROADMAP.md`):**
  - `M1`: Real URL routing, `vercel.json` SPA rewrites, updated SEO metadata, `robots.txt`/`sitemap.xml`, JSON backup/restore, safer `ErrorBoundary`
  - `M2`: Mobile "More" sheet (`Notes`/`Resources`), QBank mobile filter drawer, inline SVG `min-w` scroll wrappers, Lesson ToC/Notes mobile drawer, mobile list editor for `TopologyView`, real sandboxed Mermaid SVG renderer
  - `M3`: Static `qbank-manifest.json` + sub-batch shard splitting; wire QBank stats into `DashboardView`, `NotesView`, and `GlobalSearchPalette`
  - `M4`: Batch B-002 (31 advanced/expert items -> 100 benchmark), convert 102 unanswered roadmap/behavioral/senior strings, clean 72 em / 47 en dashes in legacy files
  - `M5`: Scale QBank toward 1,000 -> 10,000+ validated questions in 25 to 50 question batches
  - `M6`: Expand Level 4 curriculum lessons across missing domains
  - `M7`: Deep guides for remaining 32 / 40 catalog case studies + SQL/Kubernetes/Raft labs
  - `M8`: Optional multi-user backend (PostgreSQL + Auth + server search) and live Playwright/real-device QA

---

## 2. Content & Question Bank Coverage (Verified Exact Counts)

| Asset | Current Verified Count | Target / Notes |
| --- | ---: | --- |
| **Structured v2 Lessons (Step 04..13)** | **126 / 160 published (`34` not started)** | **33 complete courses; 119/126 code verified** |
| **Standalone Reference Projects** | **71** | 6 SE + 6 DB + 8 Backend + 8 Scalability + 8 DS + 10 Messaging + 12 Cloud + 13 DevOps (`02-health-check.sh` via `sh -n`) passing `npm run test:examples` |
| **Unique Glossary Terms (Step 03)** | **483** | Mapped in `docs/curriculum/22_CURRICULUM_GLOSSARY_MAPPING.md` |
| Legacy Level 4 lessons | 13 | Retained intact in `src/data/curriculum/` (separate pool) |
| Lesson quiz questions | 65 | 5 per authored lesson |
| Lesson exercises | 13 | 1 per authored lesson |
| Roadmap sections / raw topic items | 27 / 1,595 | Most unpaired topics are Level 0 syllabus titles |
| Deep Case Study guides | 8 / 40 | 32 remaining catalog prompts |
| Interactive labs | 44 | 12 CS/systems + 2 SE + 2 DB + 2 Net/Auth + 2 Scalability + 6 DS + 6 Messaging + 6 Cloud + 6 Step 13 DevOps labs |
| **QBank 15-section published answers** | **101** | **Minimum target: 10,000 (9,899 remaining; matrix sum 10,200)** |
| QBank with code examples | 29 | TypeScript and SQL with expected output |
| QBank with Mermaid source diagrams | 2 | Render as SVG once Mermaid renderer ships (M2) |
| QBank difficulty split | `26 beg / 50 int / 15 adv / 10 exp` | Batch B-002 targets `advanced`/`expert` balance |
| DS Reference Library (Step 10) | `40 / 15 / 40` | 40 concepts, 15 hypothetical case studies, 40 glossary entries indexed in search |
| Messaging Reference Library (Step 11) | `45 / 18 / 45` | 45 concepts, 18 hypothetical case studies, 45 glossary entries indexed in search |
| Cloud Reference Library (Step 12) | `35 / 20 / 53` | 35 concepts, 20 hypothetical cases, 53 glossary, 16 multi-cloud mappings, 10 cert prep guides |
| DevOps Reference Library (Step 13) | `18 / 30` | 18 `educational_simulation` incident cases + 30 unique glossary/concept entries indexed in search |
| Mock Studio structured scenarios | 12 | Separate from QBank shards |
| Unanswered roadmap/behavioral/senior strings | 102 | `78` section + `15` behavioral + `9` senior |
| Company prep profiles | 27 | Honest domain-matched provenance notices |

---

## 3. Known Bugs and Technical Limitations

1. **No URL routing (`src/App.tsx:60`):** `useState` view switcher prevents deep linking, browser Back/Forward, refresh retention, and SEO indexing. (**P1**)
2. **Mermaid diagrams render as raw code text (`src/components/qbank/question-detail-reader.tsx`):** Visual renderer not yet installed. (**P2**)
3. **Mobile nav omits `Notes` and `Resources` (`src/components/shell/platform-nav.tsx`):** 6-slot bottom bar lacks a "More" menu. (**P2**)
4. ~~**Inline SVG diagrams scale text too small on 320px phones (`src/components/edu/technical-diagram.tsx`):**~~ Fixed in Step 04 via `min-w-[560px]` inside `overflow-x-auto` (pending real-device screenshot QA). (**P2**)
5. **Lesson ToC & Notes hidden below `xl` (`src/components/curriculum/lesson-reader.tsx`).** (**P2**)
6. **`QBankBrowser` loads all 19 shards upfront:** Needs manifest + sub-batching before passing ~1,000 questions. (**P2**)
7. **`ErrorBoundary` resets only `dfs-workbench-v1` (`src/components/shell/error-boundary.tsx:31-38`).** (**P2**)
8. **Outdated `index.html` description & missing `vercel.json`/`robots.txt`/`sitemap.xml`.** (**P2**)
9. **Legacy em/en dashes:** 72 em and 47 en dashes remain in older curriculum/case/interview files (0 in all 19 QBank shards). (**P3**)
10. **Local-only persistence:** No backend, auth, or cloud sync yet.
11. **Live browser QA unverified in sandbox:** No Playwright/Chromium/Chrome binary installed; live `https://designforscale.vercel.app/` not fetched from sandbox.

---

## 4. Architectural Decisions Summary

See full records in `docs/ARCHITECTURE_DECISIONS.md` and `docs/architecture/19_ARCHITECTURE_DECISION_RECORDS.md`:
- **ADR-001:** Keep React 19 + Vite 6 + TypeScript 5.8 + Tailwind v4 local-first SPA while maturing content and UX.
- **ADR-002:** Store Question Bank in lazy-loaded per-subject shards with strict Zod schema and automated Jaccard duplicate/style validator.
- **ADR-003:** Enforce plain English, no em/en dashes, and honest provenance labels on all new educational content.
- **ADR-004:** Never claim unfinished counts or fake statistics; maintain separate honest counters per pool.
- **ADR-005:** Use incremental Conventional Commits pushed to `origin/main` after verification / local-first persistence with JSON backup before optional cloud backend.
- **ADR-006 (Proposed, M1):** Replace `useState` view switcher with declarative URL routing, `vercel.json` SPA rewrites, dynamic metadata, `robots.txt`, and `sitemap.xml`.
- **ADR-007 (Proposed, M3):** Add build-time `qbank-manifest.json` and ~100-item sub-batch shards before crossing ~1,000 questions.
- **ADR-008 (Proposed, M2):** Render Mermaid diagrams lazily with `securityLevel: 'strict'` and wrap inline SVGs in scrollable `min-w-[540px]` containers.
- **ADR-009 (Proposed, M3/M8):** Add `src/services/` repository adapter interfaces aligned with `docs/architecture/17_API_AND_SERVICE_CONTRACTS.md`.
- **ADR-010 (Proposed, M2):** Cap mobile bottom bar at 5 slots with a `More` sheet covering `Notes`, `Resources`, `Roadmap`, `Cases`, `Playground`, `Mock Studio`, `Glossary`, and `Search`.
- **ADR-011 (Accepted, Step 03):** Maintain `docs/curriculum/curriculum-data.json` + `validate.mjs` as the canonical curriculum DAG source (76 course edges, 238 lesson edges, 0 cycles), generating Markdown tables without manual drift.
- **ADR-012 (Accepted, Step 03):** Teach core programming concepts once across languages instead of duplicating 5 parallel courses, and treat 25 core case studies as syllabus lessons plus 15 mapped catalog extensions (preserving all 40/40 original problems).
- **ADR-013 (Accepted, Step 04):** Store new 16-section lessons in lazy per-course TypeScript shards (`src/data/lessons-v2/shards/`) validated by Zod (`src/domain/lesson-v2-schema.ts`) and `scripts/validate-lessons.mjs`, tracking them separately from the 13 legacy Level 4 lessons.
- **ADR-015 (Accepted, Step 05):** Consolidate requested overlapping foundation subjects (*Number Systems*, *Linux CLI*, *CS Problem Solving*) into canonical Step 03 courses (`CRS-01`, `CRS-09`, `CRS-03..07`) rather than duplicating parallel course IDs.
- **ADR-016 (Accepted, Step 06):** Extend canonical Step 03 IDs (`CRS-10`, `CRS-11`, `CRS-24`, `CRS-36`, `CRS-39`), keep 6 reference projects in `examples/se-projects/` tested via `node --test`, and add `solid-patterns` and `git-refactoring` interactive browser labs.
- **ADR-017 (Accepted, Step 07):** Extend canonical Step 03 IDs (`CRS-14`, `CRS-15`, `CRS-21`, `CRS-22`), verify SQLite SQL projects in `examples/db-projects/`, and add `sql-mvcc-lab` and `storage-sharding-lab` educational simulators.
- **ADR-018 (Accepted, Step 08):** Extend canonical Step 03 IDs (`CRS-18`, `CRS-19`, `CRS-20`, `CRS-29`) alongside Step 05 `CRS-16..17`, add 8 tested backend projects (`examples/backend-projects/`), and add `http-dns-lab` and `auth-browser-lab`.
- **ADR-019 (Accepted, Step 09):** Extend canonical Step 03 IDs (`CRS-23`, `CRS-25`, `CRS-28`), add pure tested `scalability-math.ts`, 8 tested scalability projects (`examples/scalability-projects/`), and `capacity-tail-lab` + `stampede-cdn-lab` (`20` labs).
- **ADR-020 (Accepted, Step 10):** Reuse canonical `CRS-21..22` (0 duplicates), add `ds-sim-engines.ts`, 6 interactive DS labs (`26` total), 8 tested DS projects (`36` total), searchable `reference.ts` (40 concepts, 15 hypothetical cases, 40 glossary entries), and +8 QBank answers (`77` total).
- **ADR-021 (Accepted, Step 11):** Complete canonical `CRS-31` (`LES-119..121` -> `30 / 39` courses, `119 / 160` lessons), add `messaging-sim-engines.ts`, 6 interactive messaging labs (`32` total), 10 tested messaging projects (`46` total), searchable messaging `reference.ts` (45/18/45), and +8 QBank answers (`85` total).
- **ADR-022 (Accepted, Step 12):** Complete canonical `CRS-26`, `CRS-27`, `CRS-30` (`LES-105..109`, `LES-117..118` -> `33 / 39` courses, `126 / 160` lessons), add `cloud-sim-engines.ts`, 6 interactive cloud labs (`38` total), 12 local zero-cost tested cloud projects (`58` total), searchable cloud `reference.ts` (35/20/53 + 16 mappings + 10 prep guides), and +8 QBank answers (`93` total).
- **ADR-023 (Accepted, Step 13):** Reuse canonical `CRS-09`, `CRS-12`, `CRS-26`, `CRS-27`, `CRS-28`, `CRS-30` (0 duplicates), split `reference-libraries` Vite chunk (`90.16 kB`, `index` `420.31 kB`), add `devops-sim-engines.ts`, 6 interactive DevOps labs (`44` total), 13 tested DevOps projects (`71 / 71`), searchable DevOps `reference.ts` (`18` simulation cases + `30` terms), and +8 QBank answers (`101` total). Local commits only (not pushed).

---

## 5. Testing Status

- `npm run validate:lessons`: 135 published / 160 approved (`25` `not_started`: `CRS-37`, `CRS-38`), 128/135 code verified, 149 diagrams, 135 exercises, 272 quiz items, 0 errors (verified Step 23)
- `npm run validate:qbank`: 231 total (`51 beg / 106 int / 49 adv / 25 exp`), 42 with code, 2 with Mermaid source, 19 subjects, 0 errors (verified Step 23)
- `npm run typecheck`: 0 errors (verified Step 23)
- `npm run lint`: 0 errors, 0 warnings (verified Step 23)
- `npm test`: 180 / 180 passed across 48 Vitest suites (`8.40 s`, zero flakes, verified Step 27)
- `npm run test:examples`: 118 / 118 node test cases passed across 210 non-test example modules (verified Step 27)
- `npm run build && npm run smoke:dist`: clean, 0 errors (`2.98 s`, `index` `449.14 kB`, gzip `134.21 kB`, `4` required files, `104` assets, `0` errors)

---

## 6. Recent Git History (Key Milestones)

- `d671738`: `content: complete computer networking foundation courses`
- `9757489`: `content: complete software engineering and sql foundation courses`
- `b4eb9f2`: `content: complete operating systems foundations`
- `d182445`: `content: build complete data structures and algorithms course`
- `6a888e9`: `content: complete computer architecture and probability math courses`
- `5c6a8d2`: `docs: report initial educational content production`
- `0a8a873`: `feat: integrate structured lessons into learning experience`
- `36b67e7`: Step 03 curriculum blueprint finalization
- `b861d1f`: `docs: define complete Design for Scale product architecture`
- `d61c38c`: `docs: add permanent PROJECT_STATUS, ARCHITECTURE_DECISIONS, and button touch audit`
- `cc6f6f9`: `docs: complete step 01 product audit and 10-document rebuild blueprint`
- `5513f6a`: `feat: add Question Bank browser, 15-section answer reader, 27-company hub, and CLI validator`
- `73edbe5`: `content: publish 69 gold-standard interview questions across all 19 subjects`
- `5a47236`: `feat: add question bank schema, 19-subject taxonomy, 27 company profiles, and validator`
- `113c8a9`: `docs: define interview content architecture, audit, ledger, and quality standards`
- `0a6741d`: `test: expand integration tests, split curriculum-data chunk, and update docs`
- `b66110e`: `feat: add 12 mock interview scenarios, timed/revision modes, rubric, and live dashboard inventory`
- `7ba9e2b`: `feat: add playground failure injectors and 8 deep real-world case studies`
- `1107d71`: `feat: expand interactive engineering labs from 6 to 12 with math engine`
- `00f10ad`: `feat: deepen all 13 core lessons to university standard with automated audit`

---

## 7. Next Recommended Action

Wait for user approval before starting **Step 14** (completing remaining 6 canonical Step 03 courses `CRS-32..35`, `CRS-37..38`, `34 / 160` lessons) or Milestone `M1`/`M2` (URL routing, mobile nav drawer, Mermaid SVG renderer). Also confirm whether to push the Step 13 local commits to `origin/main`.

Unresolved architecture choices to confirm before M1/M2/M8 (see `docs/architecture/22_ARCHITECTURE_REVIEW_REPORT.md`):
- SPA SEO strategy (`vercel.json` + dynamic meta vs static prerender vs future SSR)
- Router library (`react-router-dom` v7 vs TanStack Router)
- Mermaid rendering strategy (lazy client `strict` mode vs build-time SVG)
- Font loading (self-hosted `@fontsource` vs Google Fonts CDN)
- Phase B backend hosting/stack (deferred until M8)
