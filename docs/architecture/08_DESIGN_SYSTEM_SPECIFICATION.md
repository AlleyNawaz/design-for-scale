# 08. Design System Specification

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Visual Direction

Technical editorial aesthetic combining a calm developer textbook with a precise engineering tool. High information clarity, low visual noise, minimal rounded-card stacking, and strong contrast in both dark and light themes.

## 2. Color Tokens (`src/index.css`)

| Token | Dark Theme (Default) | Light Theme (Tuned Paper) | Purpose |
| --- | --- | --- | --- |
| `--bg-canvas` | `#080B12` | `#F7F8FB` | Primary background |
| `--bg-surface` | `#0E1420` | `#FFFFFF` | Reading/panel surface |
| `--bg-elevated` | `#141C2B` | `#F1F4F9` | Headers, callouts, popovers |
| `--text-primary` | `#F1F5F9` | `#0F172A` | Body headings & primary text |
| `--text-secondary` | `#9AA8BB` | `#475569` | Long-form reading prose |
| `--text-muted` | `#7F90A8` | `#64748B` | Captions, metadata, hints |
| `--accent` | `#8B9CFF` | `#4353D8` | Primary interactive accent |
| `--accent-secondary` | `#45D6C5` | `#0E8F82` | Data/diagram contrast accent |
| `--status-ok` | `#35C98A` | `#0F8A5F` | Pass, mastered, healthy |
| `--status-warn` | `#F0B85A` | `#B4690E` | Needs review, caution, SPOF warn |
| `--status-danger` | `#F06B78` | `#C83244` | Failure, error, high risk |
| `--code-bg` | `#0B1019` | `#F4F6FA` | Code blocks |

## 3. Typography System

- Sans UI & prose: `Inter` with metric-matched `Inter Fallback` (`size-adjust: 107%`).
- Monospace code & metrics: `JetBrains Mono` with `JetBrains Mono Fallback` and `font-variant-numeric: tabular-nums`.
- Recommended standardized roles:
  - Page title: `24px` mobile / `30px` desktop, weight `600`, tracking `-0.025em`.
  - Section title: `18px`, weight `600`, tracking `-0.015em`.
  - Reading prose: `14.5px` to `15px`, line-height `1.7` to `1.75`, max width `740px`.
  - Code block: `12.5px`, line-height `1.6`, horizontal scroll.
  - Coarse pointer form controls: `16px` minimum to block iOS auto-zoom.

## 4. Spacing, Radii, Elevation & Motion

- Spacing scale: `4px` base (`4, 8, 12, 16, 20, 24, 32, 48, 64`).
- Radii: `--radius-sm: 6px`, `--radius-md: 8px`, `--radius-lg: 12px`.
- Elevation: hairline borders (`--border-subtle`) over drop shadows; shadows reserved strictly for floating popovers, dialogs, and drawers.
- Motion tokens:
  - Press feedback: `140ms cubic-bezier(0.23, 1, 0.32, 1)`, `scale(0.97)` on `:active`.
  - Popovers/dialogs: `160` to `200ms ease-out`, enter from `scale(0.96)` to `scale(0.97)` (never `scale(0)`).
  - Drawers: `320ms cubic-bezier(0.32, 0.72, 0, 1)`.
  - Keyboard actions (`Ctrl+K` launcher): `0ms` instant.
  - Charts: mount animations disabled.
  - Full `@media (prefers-reduced-motion: reduce)` downgrade to opacity fades.

## 5. Page-Specific Layout Systems

- **Home:** Editorial overview with interactive request map and quick resume strip.
- **Curriculum / Roadmap:** Split header + search/filters + expandable tree list (open hairline rows).
- **Lesson Reader:** 3-column desktop (`264px` nav | `740px` prose | `276px` ToC/Notes); single column + drawers below `xl`.
- **QBank Browser / Reader:** Dashboard summary strip + collapsible filter bar + paginated rows; focused single-column `740px` 15-section answer view.
- **Company Prep:** Clean filterable grid + compact table toggle.
- **Labs:** Selector tabs + lab metadata bar + split interactive control/output canvas.
- **Case Studies:** Dedicated technical RFC reader with math tables, API list, SQL blocks, and failure boxes.
- **Workbench:** Secondary toolbar + fault-injector bar + full-bleed SVG canvas with slide-over inspector drawer.
