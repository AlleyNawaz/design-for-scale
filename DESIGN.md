# Design System — Design for Scale

**Official product name:** `Design for Scale`  
**Brand mark:** Geometric three-node architectural topology glyph (`BrandMark` component + `public/favicon.svg`), paired with the title-cased wordmark `Design for Scale` in `Inter` Semibold (`-0.02em` tracking).

## Color Tokens

### Dark Theme (Default)
- **Canvas** (`--bg-canvas`): `#080B12`
- **Surface** (`--bg-surface`): `#0E1420`
- **Elevated** (`--bg-elevated`): `#141C2B`
- **Primary Ink** (`--text-primary`): `#F1F5F9`
- **Secondary Ink** (`--text-secondary`): `#9AA8BB`
- **Muted Ink** (`--text-muted`): `#7F90A8`
- **Primary Accent** (`--accent`): `#8B9CFF` (hover `#A5B4FC`, soft `rgba(139,156,255,0.14)`)
- **Secondary Accent** (`--accent-secondary`): `#45D6C5` (live flows, progress rings, completed signals)
- **Success / Warning / Error**: `#35C98A` / `#F0B85A` / `#F06B78`

### Light Theme (Independently Tuned)
- **Canvas** (`--bg-canvas`): `#F7F8FB`
- **Surface** (`--bg-surface`): `#FFFFFF`
- **Elevated** (`--bg-elevated`): `#F1F4F9`
- **Primary Ink** (`--text-primary`): `#0F172A`
- **Secondary Ink** (`--text-secondary`): `#475569`
- **Muted Ink** (`--text-muted`): `#64748B`
- **Primary Accent** (`--accent`): `#4353D8`
- **Secondary Accent** (`--accent-secondary`): `#0E8F82`
- **Success / Warning / Error**: `#0F8A5F` / `#B4690E` / `#C83244`

## Typography

- **UI & Editorial Reading**: `Inter` with metric-matched fallback (`Inter Fallback`) to minimize font-swap CLS. Line length `< 74ch` in lessons.
- **Code, Formulas, Metrics**: `JetBrains Mono` with `font-variant-numeric: tabular-nums` and metric-matched fallback (`JetBrains Mono Fallback`).

## Motion & Craft Rules

- **Easing tokens**: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
- **Zero animation** on keyboard-initiated `⌘K` command search, view tab switches, and functional chart redraws.
- **Flow packet lines**: subtle `stroke-dashoffset` flow in hero & networking lab only; disabled automatically under `prefers-reduced-motion: reduce`.
- **Hover states**: gated behind `@media (hover: hover) and (pointer: fine)`.
- **Never** use `transition: all`, `ease-in`, or `scale(0)`.
