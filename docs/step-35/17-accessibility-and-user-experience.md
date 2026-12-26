# 17 Accessibility and User Experience

- Date: 2026-12-26

The Collab hub uses the existing design system: headings, tabs, labels, textareas, buttons, status text, and visible disabled controls.

- Tabs use `role="tab"` and `aria-selected`.
- Forms have labels.
- Status messages use `role="status"`.
- Disabled Join and Report buttons explain unavailability by their labels and nearby text.
- The layout is a single readable column with wrapping tabs.
- No feeds, counters, badges of popularity, or decorative animation were added.

Desktop navigation adds Collab. Mobile navigation keeps seven slots and highlights Collab under Learn.

Live keyboard, screen-reader, and device QA were not run in this session. Automated tests cover the hub, activity save, review practice, and disabled moderation control.
