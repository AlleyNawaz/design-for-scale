# 00 Existing Curriculum and Product Audit (Step 25 Baseline)

Date: 2026-12-26
Branch: `main` (`HEAD` at `7595f75`, clean working tree)

## 1. Existing Implemented Programmes (Reused, Not Duplicated)
- **Canonical Step 03 Curriculum:** `135 / 160` published 16-section lessons (`128 / 135` code verified, `149` diagrams, `135` exercises, `272` quiz items, `0` errors). Remaining `25` (`CRS-37` `LES-133..144`, `CRS-38` `LES-145..157`) remain `not_started`.
- **Specialized Tracks Inside `CurriculumView`:** Cybersecurity (`CYB-01..20`), SRE (`SRE-01..20`), Data Engineering (`DE-01..20`), Search & Geo (`SIR-01..22`), AI/ML (`AI-01..35`), Software Testing (`QA-01..36`), Enterprise Architecture (`EA-01..36`), System Design Mastery (`SD-01..36`), and Real-World Projects (`RWE-01..24`).
- **Interactive Labs & Workbench:** `368` simulated labs across `LabsView`, `19` System Design Workbench templates with deterministic Architecture Review (`PlaygroundView`), `209` verified non-test runnable example modules (`117 / 117` node tests).
- **Interviews, Career & Leadership:** `231` validated 15-section QBank answers (`42` with code, `19` subjects), `27` company profiles, `CareerPrepView` (`60` coding problems + `12` verified runnable Node exports), and `EngineeringLeadershipView` (`6` stages, `18` courses, `25` cases, `30` labs, `29` templates, `14` Staff/Principal scenarios).

## 2. Gaps Addressed in Step 25
- Unified lazy hub **`AdvancedExpansionView`** inside `CurriculumView` (`Advanced & Research (Step 25)`):
  - **20 Advanced Engineering Specializations** connecting Backend, Frontend, Database, Distributed Systems, OS/Systems, Networking, Cloud, Kubernetes, Platform Engineering, IaC, CI/CD, AppSec, InfraSec, Cryptography, Supply Chain, Data/Stream/Analytics, Search/Storage/Caching/Messaging, ML/DL/LLM/Agents/AI-Infra, Formal Methods, and Performance/SRE.
  - **25 Emerging Technologies Research Cards** explicitly classified by maturity (`Established`, `Production Adoption`, `Emerging`, `Research-Stage`, `Speculative`) with limitations, security implications, and research date (`2026-12-26`).
  - **6 Industry-Specific Engineering Modules** (Fintech, Healthcare, Geospatial, E-commerce, Gaming Backend, Telecommunications).
  - **12 Guided Engineering Research Tracks** with hypothesis, method, variables, experiment, observations, limitations, and conclusions (zero fabricated experimental evidence).
  - **30 Advanced Systems Projects** (distinct specifications, failure scenarios, and honest simulator disclaimers).
  - **Curriculum-Wide Knowledge Graph** connecting real course, lesson, lab, and specialization IDs with interactive prerequisite/dependent exploration.
  - **Runnable Systems Lab Examples** (`examples/advanced-expansion/systems-core.mjs` + tests).

## 3. Known Limitations Carried Forward
- Client-side `localStorage` persistence only (no multi-user backend).
- Specialist interview question expansion: core QBank stays at `231` validated 15-section entries (honest backlog toward `300+` new specialist questions documented in `48_PRODUCT_ACCEPTANCE_MATRIX.md`).
- Canonical Step 03 `CRS-37` and `CRS-38` (`25 / 160` lessons) remain `not_started`.
- Live browser responsive screenshot QA remains blocked (no Chromium/Chrome/Playwright binary).
- Local Python `3.9.6` lacks PyTorch/GPU.
