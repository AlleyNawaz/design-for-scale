# Accessibility and Responsive Validation

The route uses the existing design tokens, buttons, fields, and tab list.

## Implemented controls

- Section tabs expose `role="tab"` and `aria-selected`.
- Inputs and selects have accessible names.
- Checkboxes are labeled.
- Layouts wrap on narrower widths.
- Evidence blocks can scroll horizontally.

## Validation performed

Journey tests exercised tabs, headings, and labeled controls in jsdom.

## Limits

Keyboard, screen-reader, and viewport QA in a real browser was not run. Responsive quality is not claimed from compilation alone. Live visual validation remains unverified.
