# 01. Current Product Audit — Design for Scale Redesign

Date: 2026-12-28
Scope: Steps 1–60 (no Step 61+ expansion)

## 1. Existing Route Inventory (`PlatformRoute`)

The application defines 38 routes in `src/components/shell/global-search-palette.tsx` and dispatches them lazily in `src/App.tsx`:

- **Core:** `home`, `dashboard`, `curriculum`, `topic`, `lesson`, `notes`, `resources`, `developers`
- **Practice & Assessment:** `practice`, `interviews`, `practices`
- **Cases & Studio:** `cases`, `case`, `studio`, `studio-project`, `collaboration`, `playground`, `labs`
- **Engineering Domains (20):** `sre`, `data`, `ai`, `cloud`, `security`, `network`, `os`, `database`, `language`, `algorithms`, `hardware`, `distributed`, `testingeng`, `softarch`, `mobile`, `frontend`, `backend`, `math`, `embedded`, `game`, `robotics`

All routes are lazy-loaded via `React.lazy` except `HomeView`.

## 2. Existing Page Structure & Reusable Components

- `src/App.tsx`: Top-level `PlatformShell` with `PlatformHeader`, `main`, `PlatformMobileNav`, `GlobalSearchPalette` (`Cmd+K`), `StudyAssistantDrawer`, `NewBlueprintDialog`, `Toaster`.
- `src/components/shell/platform-nav.tsx`: Desktop header + mobile bottom nav.
- `src/components/home/home-view.tsx`: Landing page with `HeroRequestMap`.
- `src/components/ui/`: Shared primitives (`button`, `badge`, etc.).
- `src/index.css`: Tailwind v4 + CSS custom properties for dark and independently tuned light themes.

## 3. Critical Design Weaknesses Found

1. **Overcrowded Global Navigation (`platform-nav.tsx`)**
   - `DESKTOP_NAV` renders **34 horizontal buttons** in a single row inside `<header>`.
   - Causes severe crowding, wrapping/overflow risk on 1024px–1440px viewports, and zero information architecture hierarchy.
   - `PlatformMobileNav` exposes 7 cramped icons in a bottom bar without access to the other 27 routes unless users know `Cmd+K`.

2. **Unfocused Homepage Hero (`home-view.tsx`)**
   - Renders **7 CTA buttons** in the hero (`Start Learning`, `Explore the Curriculum`, `Open Playground`, `Study case studies`, `Open Project Studio`, `Open professional practices`, `Open collaborative learning`).
   - Dumps the entire `LAB_CATALOG` and `CASE_STUDIES` arrays vertically instead of curating representative previews.
   - Footer is a single thin row with 4 links instead of a structured multi-column product footer.

3. **Typography & Surface Hierarchy (`index.css`)**
   - Good semantic color tokens exist (`--bg-canvas: #080b12`, `--accent: #8b9cff`, `--accent-secondary: #45d6c5`), but there are no shared fluid typography classes, subtle blueprint surface helpers, or container/section rhythm tokens.

## 4. Functionality That Must Be Preserved

- Every one of the 38 `PlatformRoute` destinations and all lazy imports.
- `HeroRequestMap` interactive request lifecycle visualization.
- `GlobalSearchPalette` (`Cmd+K` / `Ctrl+K`) and `searchPlatform()`.
- `StudyAssistantDrawer` and `NewBlueprintDialog`.
- Dark and light theme toggle (`ThemeProvider`).
- All existing learner progress (`dfs-learning-v2`), workbench state, and domain stores.
- All unit/journey tests and validation scripts.

## 5. Prioritized Redesign Plan

1. **Design System Tokens (`src/index.css`)**: Refine surface contrast, subtle blueprint dot/grid utilities, fluid typography scale, and smooth accessible transitions.
2. **Global Navigation (`src/components/shell/platform-nav.tsx`)**: Replace 34 flat links with 5 clean primary destinations (`Home`, `Learn`, `Practice`, `Explore`, `Studio`) plus grouped dropdown menus (`Learn`, `Practice`, `Explore`, `Studio`, `Engineering`) and a full mobile navigation drawer giving access to every route.
3. **Homepage (`src/components/home/home-view.tsx`)**: Focused hero with 2 CTAs + interactive `HeroRequestMap`, `Understand → Explore → Build → Evaluate` methodology, curated curriculum preview, functional interactive previews, editorial case studies, differentiation section, final CTA, and full structured footer.
4. **Verification**: Typecheck, lint, build, and existing tests.
5. **Subsequent Phases (next sessions)**: Curriculum/Lesson layout polish, Practice/Interview hub polish, Project Studio/Architecture Workbench layout polish, Playwright screenshot QA across viewports.
