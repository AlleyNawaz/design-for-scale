# Design and Accessibility

The language route follows the existing surface, border, accent, and type styles.

## Implemented supports

- Section tabs with `role="tablist"` and `aria-selected`
- Labeled source text areas
- Alert roles for lexical, syntax, type, runtime, and VM errors
- Tables and listings that can scroll horizontally
- Responsive grids that stack on narrow widths through existing layout classes
- Keyboard-operable buttons and tabs

## Validation that was run

Journey tests rendered the route in jsdom and exercised Learn, Lex, Parse, Interpret, and Bytecode. They did not open a real browser.

## What was not verified

Live browser QA, narrow and wide viewport screenshots, keyboard-only walkthroughs, and screen-reader testing were not available in this environment. Responsiveness is not claimed from compilation alone.
