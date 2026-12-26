# 15 Accessibility and Responsive Design

- Date: 2026-12-26
- Method: source inspection and jsdom journey tests. No live browser, device, or screen-reader pass.

## Reading layout

The case reader uses a single article column, about 860px wide, with a heading hierarchy:

- `h1` case title
- `h2` section titles
- `h3` and `h4` inside architecture, decisions, failures, and challenges

Long-form sections use readable body text and existing surface, border, and text tokens. No new animation was added.

## Controls

- Library search has an accessible name.
- Each filter is a labeled select.
- Result count uses `aria-live="polite"`.
- Challenge text areas have labels that include the challenge title.
- Assessment questions use fieldsets and radio inputs.
- Source titles are links with `rel="noreferrer"`.
- Back controls are buttons.
- Desktop Cases and mobile Learn expose `aria-current` when active.

## Diagrams and tables

`StructuredDiagram` and the capacity table use horizontal overflow so labels remain available on narrow widths. That is a scroll strategy, not a reflowed diagram.

## Narrow layout

Journey E renders the library and reader with `matchMedia` reporting a max-width match. It checks filters, the case heading, the diagram title, the submit control, and Back to case library. That is a jsdom check. It is not a phone screenshot.

Mobile navigation keeps seven slots. Cases are reached from Home, Curriculum, search, or desktop nav. Learn stays highlighted while a case is open.

## Focus and contrast

The case views reuse existing button, input, badge, and token styles, including visible focus from the shared controls. A dedicated contrast audit was not run.

## Limits

- No axe, VoiceOver, or TalkBack run.
- No real-device mobile pass.
- Diagrams can require horizontal scrolling.
- Assessment feedback appears after a radio choice and is not announced through a live region.
