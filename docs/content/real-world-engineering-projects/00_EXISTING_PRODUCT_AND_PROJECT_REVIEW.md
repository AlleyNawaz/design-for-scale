# 00 Existing Product and Project Review (Step 22 Baseline)

Date: 2026-12-26
Branch: `main` (`HEAD` at `030a727`, clean working tree)

## 1. Verified Runtime Environment
- Node.js: `v26.15.1`
- Python: `3.9.6` (no PyTorch, no GPU)
- Browser automation binaries: `chromium`, `google-chrome`, and `playwright` are **not installed** in this environment. Live browser screenshot QA across 320px-1440px remains blocked.
- Server backend: None. Design for Scale is currently a client-side React 19 + Vite 6 + TypeScript SPA persisting user state via `localStorage` with Zod schema validation (`dfs-learning-v2`, `dfs-workbench-v1`).

## 2. Verified Baseline Assets (Steps 01-21)
- Canonical Step 03 v2 lessons: `135 / 160` published (`25` honestly `not_started`: `CRS-37` `LES-133..144`, `CRS-38` `LES-145..157`).
- Specialized programmes already live: CYB (`20`), SRE (`20`), DE (`20`), SIR (`22`), AI/ML (`35`), Testing/QE (`36`), Enterprise Arch (`36`), System Design (`36`).
- Interactive labs: `368` deterministic sims across 9 tracks inside `LabsView`.
- System Design Workbench (`PlaygroundView`): `19` Zod-validated blueprints + Break It fault injectors + Capacity Estimator + Trade-offs/ADRs + Spec Export + deterministic Architecture Review.
- Standalone runnable examples: `206` zero-dependency modules (`114 / 114` node tests).
- Core QBank: `207` validated 15-section entries (`38` with code, `19` subjects) + `60` EA + `120` SD scenario Q&A items.
- Existing Portfolio Builder / 15-criterion Capstone Assessment Engine / Real-World Projects Hub: **Not yet implemented**.

## 3. Integration Strategy for Step 22
- Reuse `CurriculumView` by adding a lazy `Real-World Projects (24)` tab (`RealWorldProjectsView`) isolated in Vite manual chunk `rwe-projects-data`.
- Reuse `src/domain/search.ts` to index all 24 projects, 24 implementation labs, and 12 integrated scenarios.
- Reuse Zod + `localStorage` persistence pattern (`dfs-projects-portfolio-v1`) for project progress (`not_started` / `in_progress` / `completed` / `reviewed`), private-by-default Portfolio Builder entries, and 15-criterion deterministic Capstone Assessments.
- Reuse `examples/` + `npm run test:examples` for real zero-dependency local-first capstone starter code (`examples/capstone-starter/`).
- Leave canonical Step 03 `CRS-37` and `CRS-38` untouched (`135 / 160` published).
