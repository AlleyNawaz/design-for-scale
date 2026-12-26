# 17 Accessibility and Responsive Content

- Date: 2026-12-26
- Verification method: source inspection and jsdom tests
- Live browser screenshot QA: not run. No Chromium, Chrome, or Playwright binary was available.

## What the source already provides

- Lesson title is an `h1`. Major sections use `h2`.
- Code blocks scroll horizontally inside `pre`.
- Diagram tables sit in `overflow-x-auto` wrappers with a minimum table width.
- Diagram tone is extra. Labels and cell text remain present.
- Related lessons, further learning, previous, next, and glossary lesson buttons are real buttons.
- References are links with visible titles and notes.
- Search, curriculum, and Resources search fields have labels.
- Unpublished lessons show text, not a blank page.

## Checks that were not possible

- Real mobile viewport screenshots
- Screen-reader walkthroughs
- Keyboard pass through the full lesson reader in a browser
- Color-contrast measurement

## Remaining accessibility work

- The lesson table of contents is hidden below the `xl` breakpoint. Mobile learners rely on page scroll.
- Wide comparison tables still need a real-device readability check.
- Do not treat jsdom rendering as visual QA.
