# Accessibility and Responsive Validation

## Implemented from code

- Section controls are tabs with `aria-selected`
- SQL, B+ tree, pool, and shard inputs have accessible labels
- Diagnosis choices are radio inputs with visible text
- Buttons are real buttons
- Plan and SQL results use scrollable `pre` blocks
- Layout uses wrapping controls and a max content width
- Existing design-system tokens and controls were reused
- Mobile navigation remains seven slots. Database is reached from desktop nav, search, Learn highlight, or Curriculum

## Verified in jsdom

Journey tests opened the route, switched to Plans, ran educational SQL, inserted a B+ tree key, and observed a stale replica read.

## Not verified live

No browser, keyboard-only, screen-reader, tablet, or mobile session was available. Compilation and jsdom tests are not live visual validation. Mobile responsiveness remains unverified in a real viewport.
