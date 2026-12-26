# 17 RESPONSIVE DASHBOARD AND ACCESSIBILITY

- **Date:** 2026-12-26

## Layout

The dashboard uses the existing `scroll-pane`, max width 1200px, and stacked sections. Overview uses a two-column layout from the large breakpoint and a single column below. Path cards use one column on small screens and two from `md`.

## Accessibility work

- Native buttons, selects, checkboxes, and inputs
- Tab list for dashboard sections
- Progress bars with labels and values
- Empty, loading-title, and error text for goals
- Focusable controls inherit existing pressable/focus styles

## Not verified live

No Chromium or Chrome binary was available. `npx playwright --version` resolved a package download path, but no browser executable was present. Responsive screenshots and real-device checks were not executed. jsdom tests covered dashboard open, empty states, recommendation resume, and weak-topic display.
