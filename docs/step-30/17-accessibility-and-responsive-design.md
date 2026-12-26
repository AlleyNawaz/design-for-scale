# 17 Accessibility and Responsive Design

- **Date:** 2026-12-26

## Implemented

- Practice tabs use `role="tab"` and `aria-selected`.
- Quiz questions use radiogroups, labels, and a question navigator with answered and marked state in the accessible name.
- Hint, submit, and review buttons are real buttons.
- Design and coding fields have labels.
- Caching lab controls have accessible names, including reset.
- Layout uses wrapping controls and existing design tokens.

## Verification performed

Journey G opens Practice, switches to Adaptive, and checks that the question navigator, Check answers, and Mark for review remain available. The journey test sets `matchMedia` to a narrow query. This is jsdom, not a physical phone.

## Not verified

No Chromium or Playwright browser binary was used. Screenshot QA, real keyboard-only device testing, and contrast measurement on hardware were not performed.
