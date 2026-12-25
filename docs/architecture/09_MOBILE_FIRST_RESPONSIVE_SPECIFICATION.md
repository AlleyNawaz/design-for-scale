# 09. Mobile-First Responsive Specification

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Supported Breakpoints

| Range | Target Devices | Primary Layout Rule |
| --- | --- | --- |
| `320px to 359px` | Compact phones | Single column, `12px` side padding, zero body overflow |
| `360px to 430px` | Standard & large phones | Single column, `16px` side padding, bottom 6-item nav + More sheet |
| `431px to 767px` | Phablets / narrow landscape | 1 to 2 column grids only where text stays readable |
| `768px to 1023px` | Tablets (`md`) | 2-column summary strips, slide-over drawers for sidebars |
| `1024px to 1279px` | Laptops (`lg`) | Desktop top header active; Lesson right rail still accessible via toggle |
| `1280px+` | Desktop & wide monitors (`xl`) | Full 3-column Lesson Reader (`nav | prose | ToC/Notes`), side-by-side Labs |

## 2. Mobile Component Contracts

- **Navigation (`< 1024px`):** Fixed bottom bar (`min-h-[44px]` buttons + `env(safe-area-inset-bottom)`): `Home`, `Learn`, `Practice`, `Labs`, `Build`, `More`. `More` opens a swipe-dismissable bottom sheet holding `Dashboard`, `Companies`, `Case Studies`, `Glossary`, `Notes`, `Resources`, `Study Tutor`, and `Theme`.
- **Reading (`LessonReader`, `QuestionDetailReader`, `CaseStudyReader`):**
  - Never force 3 columns below `xl`.
  - Provide compact top buttons for `Lessons`, `On this page`, and `Notes` (each opening a clean bottom sheet or expandable drawer).
  - Body text stays `14.5px` to `15px` without horizontal page zoom.
- **Code Blocks:** `<pre className="overflow-x-auto">` with preserved font size (`12.5px`) and accessible `Copy` button (`min-w-[64px]`).
- **Diagrams (`TechnicalDiagram` & Mermaid):** Wrap SVGs inside `<div className="overflow-x-auto">` with `min-w-[540px]` so text labels remain legible (`>= 10px` to `11px` physical size) instead of shrinking down to ~4px on 320px screens (resolves audit `M-06`). Add subtle caption hint `"Scroll diagram horizontally on narrow screens"`.
- **Tables:** Always inside `overflow-x-auto` wrapper with crisp header borders and concise cell text.
- **Filters (`QBankBrowser`):** Show Search input + `Filters (N)` button on phones (`< md`); tapping opens bottom sheet with Subject, Difficulty, Company, Type, Provenance, Status, and Sort controls plus `Apply` / `Reset`.
- **Touch Targets (`Button`):** Under `@media (pointer: coarse)`, ensure interactive controls maintain at least `40px` to `44px` effective tap height (resolves audit `M-09`). Inputs/selects keep `font-size: 16px` under coarse pointers to prevent iOS Safari auto-zoom.
- **Interactive Labs:** Stack control panel above live visual output below `lg`. Keep Reset and failure-toggle buttons reachable without excessive scrolling.
- **Architecture Workbench:** Offer a `Canvas | List` view toggle on mobile (`< lg`). List mode lets phone users add nodes, change replicas/AZ, connect edges, run Break It faults, inspect SPOFs, and read Rubrics cleanly without clumsy pinch-dragging.

## 3. Device Verification Checklist (Required Before Release)

Test with Playwright (once installed) and real iOS Safari / Android Chrome at `320px`, `360px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, and `1440px`:
1. `scrollWidth <= innerWidth` on every route.
2. On-screen keyboard does not hide active note/search inputs (`interactive-widget=resizes-content`).
3. No clipped header titles or colliding icons at `320px` and `1024px`.
4. Drawers dismiss smoothly by swipe and `Escape` key.
