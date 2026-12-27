# Accessibility and Responsive Validation

The route uses the existing design tokens, buttons, fields, badges, and tab list.

## Implemented controls

- Section tabs expose `role="tab"` and `aria-selected`.
- Inputs have accessible names.
- Alerts use `role="alert"`.
- Checkboxes are labeled.
- Layouts wrap and use `sm:grid-cols-2` or `sm:grid-cols-3` where fields sit side by side.
- Tables scroll horizontally.

## Validation performed

Journey tests exercised tabs, buttons, and labeled inputs in jsdom. Keyboard, screen-reader, and viewport QA in a real browser was not run.

## Limits

Responsive quality is not claimed from compilation alone. Live visual validation remains unverified.
