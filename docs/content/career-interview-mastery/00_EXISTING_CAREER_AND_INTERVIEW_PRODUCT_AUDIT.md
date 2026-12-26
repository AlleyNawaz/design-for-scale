# 00 Existing Career and Interview Product Audit (Step 23 Baseline)

Date: 2026-12-26
Branch: `main` (`HEAD` at `6ed3f77`, clean working tree)

## 1. Existing Live Capabilities (Reused, Not Duplicated)
- **Question Bank (`QBankBrowser`):** `219` validated 15-section entries across `19` subjects (`38` with code, `2` Mermaid sources), provenance tags, bookmarks, mastery attempts, and pagination (`PAGE_SIZE = 25`).
- **Company Prep Profiles (`src/data/qbank/companies.ts`):** `27` profiles with honest public-domain focus areas and provenance notice (`STANDARD_NOTICE`).
- **Mock & Timed Studio (`InterviewsView`):** `12` structured scenarios across `5` modes (`study`, `practice`, `mock`, `timed`, `revision`), real countdown timer, and `0-10` rubric logging to `dfs-learning-v2`.
- **Portfolio Builder & Capstone Assessment (Step 22):** Live inside `RealWorldProjectsView` (`dfs-projects-portfolio-v1`).
- **System Design Workbench (Step 21):** `19` templates, deterministic Architecture Review, 10-stage methodology, and 12-dimension rubric simulator.

## 2. Gaps Addressed in Step 23
- Unified Career Prep Hub (`CareerPrepView`) inside `InterviewsView`:
  - 5 Career Tracks (`A..E`), 17 DSA Modules, 18 Coding Patterns, 6 Language Guides.
  - 60 distinct coding interview problems (non-execution practice mode + 12 verified runnable Node.js modules in `examples/coding-interview/`).
  - 9 technical interview tracks, 20 role-specific preparation paths, 4 prep plans (30/60/90/180-day) + grounded diagnostic quiz.
  - Behavioral STAR/CDAOR curriculum + private Experience Story Builder.
  - Private-by-default Resume & CV Builder (15 role templates, fact-only bullet drafter, deterministic validator, Markdown/print export).
  - Private-by-default Job Application Tracker (8 statuses, safe URL validation).
  - 8 Career Communication writing exercises.
  - Real activity analytics reading genuine `localStorage` state (zero fake metrics).

## 3. Known Limitations Carried Forward
- No sandboxed server code-execution engine (practice mode honestly labeled non-execution).
- No server-side multi-user accounts (client-side `localStorage` persistence only).
- No Chromium/Chrome/Playwright binaries for live browser screenshot QA.
- Canonical Step 03 `CRS-37` and `CRS-38` (`25 / 160` lessons) remain `not_started`.
- Python `3.9.6` lacks PyTorch/GPU.
