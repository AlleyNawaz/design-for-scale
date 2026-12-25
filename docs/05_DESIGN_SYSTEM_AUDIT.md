# 05. Design System Audit: Design for Scale

Audit date: 2026-12-25
Sources inspected: `src/index.css`, `DESIGN.md`, `src/components/ui/*`, `src/components/shell/*`, major views

---

## 1. Visual Identity Assessment

The existing visual identity fits a serious developer and engineering education tool well:
- Dark-first refined slate/indigo palette (`#080B12` canvas, `#0E1420` surface, `#141C2B` elevated, `#8B9CFF` primary accent, `#45D6C5` secondary accent, semantic `#35C98A`, `#F0B85A`, `#F06B78`).
- Independently tuned light theme (`#F7F8FB` canvas, `#FFFFFF` surface, `#4353D8` primary accent) instead of naive color inversion.
- Typography: `Inter` + metric-matched `Inter Fallback` (`size-adjust: 107%`), `JetBrains Mono` + metric-matched fallback with `tabular-nums` for numbers, metrics, and code.
- Motion discipline: custom easing tokens (`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-drawer`), zero `transition: all`, zero `scale(0)`, zero animation on keyboard `Ctrl+K` launcher, and full `prefers-reduced-motion` support.

---

## 2. Specific Design Problems and Inconsistencies

| ID | Area | Observed Issue | Proposed Refinement |
| --- | --- | --- | --- |
| D-01 | **Homepage (`home-view.tsx`)** | Opens with marketing-style large hero headline (`44px`), then cycles/cards/domains. Useful, yet learners returning daily want faster jump-in to their current lesson, Question Bank, and labs. | Keep homepage concise and editorial; consider returning-learner quick-resume strip or opening straight into Dashboard once progress exists. |
| D-02 | **Card usage inside `CaseStudyCatalog` & `Companies`** | 40-item catalog and 27-company grid render uniform bordered card boxes. Clean and readable, though dense lists benefit from open border-bottom rows or tighter typography hierarchy on desktop. | Use compact list/table toggle for fast scanning of 40 cases and 27 companies alongside card view. |
| D-03 | **Missing visual Mermaid renderer** | `QuestionDetailReader` shows Mermaid sequence diagrams as plain source code (`<CodeBlock language="mermaid">`), breaking visual consistency with the crisp inline SVG diagrams in `LessonReader`. | Build a theme-aware lightweight SVG diagram renderer (or lazy-load Mermaid strictly inside diagram blocks with `securityLevel: 'strict'` and theme tokens). |
| D-04 | **Reading typography width** | `LessonReader` uses `max-w-[740px]` and `QuestionDetailReader` uses `max-w-[820px]`. Slightly inconsistent measure; 68 to 74 characters (~`740px` to `760px`) is ideal for long prose while letting code/tables widen gently. | Standardize prose reading column at `max-w-[740px]` across lessons, deep case studies, and QBank answers. |
| D-05 | **Lesson Notes visibility (`lesson-reader.tsx`)** | Notes textarea and ToC disappear completely below `xl` (`1280px`). | Add collapsible inline ToC + Notes drawer accessible on phone, tablet, and 1024px laptops. |
| D-06 | **Header brand link** | Clicking brand mark goes to `home` cleanly; active route uses subtle `--accent-soft` highlight. On `1024px` (`lg`), 7 nav labels plus logo and 3 right buttons fit tightly and should be live-verified for wrap/clipping. | Verify at `1024px` and consider condensing spacing or icon tooltips cleanly. |
| D-07 | **Typography tokens** | Headings use arbitrary pixel values (`text-[22px]`, `text-[24px]`, `text-[26px]`, `text-[30px]`) across different views. | Define concise reusable editorial heading tokens (`.type-page-title`, `.type-section-title`, `.type-prose`) so every learning view shares identical rhythm. |
| D-08 | **Em/en dash style drift** | Legacy lesson/case copy mixes em dashes (`72`) and en dashes (`47`), while new QBank shards use clean plain punctuation (`0`). | Standardize legacy prose gradually during content revision passes. |

---

## 3. Core Visual Design Principles Going Forward

1. **Content first, chrome second:** Open textbook layouts with subtle hairline borders rather than nested rounded cards inside cards.
2. **One visual language per purpose:** Reading views optimize measure and line height (`1.7` to `1.75`); Lab views optimize live controls and outputs; Workbench views optimize spatial canvas precision.
3. **Functional motion only:** Tactile press (`scale(0.97)`), smooth drawers/popovers (`120` to `320ms`), instant keyboard actions (`0ms`), zero decorative animations.
4. **Honest states everywhere:** Real progress rings, real empty states, clear status labels (`Draft`, `Published`, `Catalog prompt`, `Syllabus entry`), never fake numbers or decorative buttons.
