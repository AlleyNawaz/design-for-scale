# 04. Mobile and Responsive Audit: Design for Scale

Audit date: 2026-12-25
**Verification status:** Code and CSS audit completed across `index.html`, `src/index.css`, and responsive layout components. **Live browser rendering tests across viewports (320px to 1440px) could not be executed in this sandbox because no Playwright/Chromium/Chrome binary is installed.** Every viewport claim below is clearly labeled as code-verified vs requires live device verification.

---

## 1. Mobile Foundations Already Present (Code-Verified)

- `index.html:4-7`: `viewport-fit=cover` and `interactive-widget=resizes-content` configured.
- `src/index.css:154-195`:
  - `min-height: 100dvh` avoids classic iOS Safari `100vh` jump bugs.
  - `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation` on buttons/tabs/links.
  - `@media (pointer: coarse)` sets `font-size: 16px` on `input`, `textarea`, `select`, preventing iOS auto-zoom on focus.
  - `@media (hover: hover) and (pointer: fine)` gates hover effects away from touch screens.
  - Safe-area insets applied on header top (`env(safe-area-inset-top)`) and bottom mobile nav/drawers (`env(safe-area-inset-bottom)`).
- `PlatformMobileNav` (`src/components/shell/platform-nav.tsx:128-166`): `min-h-[44px]` touch targets on bottom navigation buttons.
- `CodeBlock` (`src/components/ui/code-block.tsx`): `<pre className="overflow-x-auto">` prevents wide code lines from forcing whole-page horizontal overflow.
- Comparison tables in `LessonReader`, `CaseStudyReader`, and `QuestionDetailReader`: wrapped in `overflow-x-auto`.

---

## 2. Specific Mobile Problems Identified (Code-Verified)

| ID | Priority | Viewport Range | Location | Observed Issue & Required Fix |
| --- | --- | --- | --- | --- |
| M-01 | **P2** | 320px to 1023px (`< lg`) | `src/components/shell/platform-nav.tsx:117-125` | Mobile bottom nav has 6 tabs (`Home`, `Dash`, `Learn`, `Labs`, `Build`, `Prep`). **`Notes` and `Resources` are completely unreachable from mobile navigation** without guessing the Search button. Fix: add a compact "More" drawer/sheet on mobile listing `Notes`, `Resources`, `Study Tutor`, and `Theme`. |
| M-02 | **P2** | 320px to 430px | `src/components/shell/platform-nav.tsx:46-54` | Header logo text (`Design for Scale`) plus 3 right-side buttons (`K`, Sparkles, Theme) sit inside `54px` header; on 320px phones, padding/gap must be verified to avoid crowding or truncation. |
| M-03 | **P2** | 320px to 767px | `src/components/qbank/qbank-browser.tsx:266-315` | Filter toolbar uses 6 native `<select>` dropdowns in wrapping rows. On small phones, tapping and resetting 6 stacked selects takes up most of the first screen height. Fix: collapse secondary filters (`Type`, `Provenance`, `Status`, `Sort`) inside a collapsible `Filters` sheet/drawer on mobile with an active filter count badge. |
| M-04 | **P2** | 320px to 767px | `src/components/topology/topology-view.tsx` | Freeform pan/drag/connect SVG canvas (`NODE_WIDTH = 188`) is designed for pointer/mouse ergonomics. On 360px phones, editing edges and inspecting nodes feels cramped. Fix: add a structured mobile "Topology List / Editor" view toggle so phone users can add, connect, inspect, and fix SPOFs effortlessly without pinching. |
| M-05 | **P2** | 320px to 767px | `src/components/labs/os-scheduling-lab.tsx` | Gantt chart enforces `min-w-[460px]` inside `overflow-x-auto`. Safe (no whole-page scroll), though small-screen hint "Scroll horizontally" improves discoverability. |
| M-06 | **P2** | 320px to 430px | `src/components/edu/technical-diagram.tsx` | Inline SVG diagrams use `viewBox="0 0 680 190"` scaled down via `w-full h-auto`. At 320px width (~288px inner), SVG font size `10px` scales down to **~4.2px rendered pixels**, making diagram labels unreadable on phones unless scrolled! Fix: apply `min-w-[540px]` inside `overflow-x-auto` (or dedicated vertical mobile SVG layouts) so labels stay crisp and legible without zooming. |
| M-07 | **P2** | 320px to 1023px | `src/components/curriculum/lesson-reader.tsx` | Right-side **Personal Notes** and **Table of Contents** rail is `hidden xl:flex`, so **tablet and phone learners cannot see the lesson notes textarea or ToC at all**! Fix: surface collapsible `On this page` and `Notes` drawers/tabs below `xl`. |
| M-08 | **P3** | 320px to 430px | `src/components/playground/playground-view.tsx` | Secondary toolbar has blueprint menu, Rubric badge, Risk badge, `40 Cases` tab, and 4 icon-only tool tabs on mobile (`hidden sm:inline`). Icon-only tabs lack visible text labels on phones (`aria-label` should also be verified on every icon tab). |
| M-09 | **P2** | Coarse touch pointers | `src/components/ui/button.tsx:21-23` | Reusable `Button` uses `h-8` (32px) for `sm`/`icon` and `h-9` (36px) for `md`, below the 44px mobile touch-target guideline. Add responsive min touch padding/size under `@media (pointer: coarse)`. |

---

## 3. Viewports That Require Live Browser QA Next

Because no headless browser binary is present in this sandbox, live visual screenshot and overflow checks MUST be performed on real/emulated devices at:
- `320px`, `360px`, `375px`, `390px`, `430px` (phones, iOS Safari + Android Chrome)
- `768px`, `1024px` (tablets, portrait and landscape)
- `1280px`, `1440px` (laptop and desktop)

Key live checks to run once Playwright or a physical phone is available:
1. Verify zero accidental horizontal body scroll (`document.documentElement.scrollWidth <= window.innerWidth`).
2. Verify header spacing and 44px touch targets at `320px`.
3. Verify keyboard open behavior with `interactive-widget=resizes-content` on `NotesView`, `StudyAssistantDrawer`, and `QBankBrowser` search input.
4. Verify inline SVG diagram legibility after applying `min-w-[540px]` scroll wrappers.
5. Verify drag gestures on `TopologyView` and `Drawer` swipe dismissal on iOS Safari.

---

## 4. Mobile Acceptance Criteria

1. Every major feature (including `Notes`, `Resources`, Lesson ToC, Lesson Notes, and QBank filters) reachable within 2 taps on 360px phones.
2. Zero SVG or text rendered below ~11px visual height on phones.
3. Zero horizontal overflow on the document body across 320px to 1440px.
4. Every icon-only button has an explicit `aria-label` and `>= 40px` (preferably `44px`) hit area on coarse pointers.
