# Design System — Design for Scale

**Official product name:** `Design for Scale`  
**Brand mark:** Geometric three-node architectural topology glyph rendered in Blueprint Cobalt (`BrandMark` component + `public/favicon.svg`), paired with the title-cased wordmark `Design for Scale` in `IBM Plex Sans` Semibold (`-0.02em` tracking).

An architectural engineering workbench aesthetic: crisp drafting-table neutrality, disciplined typography, hairline structural borders, and one purposeful accent. No decorative gradients, no glassmorphism bloat, no generic SaaS card grids.

## Color Tokens

### Light (Default)
- **Canvas** (`--bg-canvas`): `#F6F7F9` — cool drafting-paper ground for the workbench and topology grid
- **Surface** (`--bg-surface`): `#FFFFFF` — primary panels, top chrome, inspector rails, inputs
- **Subtle** (`--bg-subtle`): `#EEF0F3` — recessed controls, segmented tracks, table headers, hover fills
- **Border** (`--border-subtle`): `#E3E6EA` — primary 1px hairline separation
- **Border Strong** (`--border-strong`): `#C8CDD5` — focused controls, node boundaries, active separators
- **Ink** (`--text-primary`): `#111318` — headings, primary data, node labels
- **Ink Secondary** (`--text-secondary`): `#4B5260` — body copy, descriptions, secondary values
- **Ink Muted** (`--text-muted`): `#666E7C` — captions, timestamps, unit suffixes (WCAG AA ≥ 4.5:1 on white)
- **Accent** (`--accent`): `#1D4ED8` — Blueprint Cobalt for active states, selection rings, primary actions, critical path
- **Accent Hover** (`--accent-hover`): `#1E40AF`
- **Accent Soft** (`--accent-soft`): `#EFF4FF`
- **Status — Healthy** (`--status-ok`): `#0F766E` / soft `#ECFDF5`
- **Status — Warning** (`--status-warn`): `#B45309` / soft `#FFFBEB`
- **Status — Risk** (`--status-danger`): `#B91C1C` / soft `#FEF2F2`

### Dark
- **Canvas** (`--bg-canvas`): `#0D0F12`
- **Surface** (`--bg-surface`): `#14171C`
- **Subtle** (`--bg-subtle`): `#1B1F26`
- **Border** (`--border-subtle`): `#262B34`
- **Border Strong** (`--border-strong`): `#363D49`
- **Ink** (`--text-primary`): `#F0F2F5`
- **Ink Secondary** (`--text-secondary`): `#A1A9B7`
- **Ink Muted** (`--text-muted`): `#7C8594`
- **Accent** (`--accent`): `#60A5FA`
- **Accent Hover** (`--accent-hover`): `#93C5FD`
- **Accent Soft** (`--accent-soft`): `rgba(96, 165, 250, 0.14)`
- **Status — Healthy** (`--status-ok`): `#2DD4BF` / soft `rgba(45, 212, 191, 0.12)`
- **Status — Warning** (`--status-warn`): `#FBBF24` / soft `rgba(251, 191, 36, 0.12)`
- **Status — Risk** (`--status-danger`): `#F87171` / soft `rgba(248, 113, 113, 0.12)`

## Typography

- **UI / Headings**: `IBM Plex Sans` with metric-matched system fallback to minimize layout shift.
  - Display headings: `-0.025em` tracking, `1.15` leading, `600` weight.
  - Section headings: `-0.015em` tracking, `1.3` leading, `600` weight.
  - Body text: `0` tracking, `1.5` leading, `400` weight, max reading measure `< 72ch`.
- **Numbers / Formulas / Specs**: `IBM Plex Mono` with `font-variant-numeric: tabular-nums`.
  - Every metric, latency, QPS, cost, percentage, and count uses `tabular-nums` so columns never jitter on input changes.
- **Avoid**: all-caps eyebrows above every heading, single accented words inside headlines, `→` suffixes appended to buttons, monospace for ordinary prose labels.

## Surfaces & Layout

- App shell uses `100dvh` with a sticky 48px header (`backdrop-filter` subtle translucency only when scrolled) and scrollable inner panes with `overscroll-behavior: contain`.
- Panels separate using crisp 1px `--border-subtle` hairlines rather than heavy stacked drop shadows.
- Border radii follow hierarchy: `6px` inputs/buttons/chips, `8px` nodes/panels/popovers, `10px` dialogs.
- Mobile viewports (< 1024px) collapse the inspector rail into a swipeable Base UI bottom sheet with `env(safe-area-inset-bottom)` padding.
- Minimum touch target: `44px` on coarse pointers; inputs enforce `16px` font-size on `@media (pointer: coarse)` to prevent iOS auto-zoom.

## Motion & Interaction

- **Custom easing tokens**:
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` — entrances, exits, popovers, press feedback
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` — on-screen repositioning
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` — sheets and drawers
- **Never** use `transition: all`, `ease-in`, or `scale(0)`.
- **Keyboard-initiated actions** (`⌘K` command palette, keyboard tab switches) have **zero animation**.
- **Press feedback**: `transform: scale(0.97)` on `:active`, `140ms var(--ease-out)`.
- **Popovers/menus**: `transform-origin: var(--transform-origin)`, start from `scale(0.96); opacity: 0`, `160ms var(--ease-out)`.
- **Dialogs**: `transform-origin: center`, subtle `scale(0.97); opacity: 0`, `180ms var(--ease-out)`.
- **Hover states**: always gated inside `@media (hover: hover) and (pointer: fine)`.
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` replaces movement with short opacity transitions.
- **Direct manipulation**: topology node dragging disables CSS transitions while active and writes `transform` directly for 1:1 pointer tracking.
