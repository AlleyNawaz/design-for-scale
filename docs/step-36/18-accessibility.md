# 18 Accessibility

- Date: 2026-12-26

Checked in implementation and automated tests:

- Workspace sections use a tab list with `aria-selected`.
- Forms have visible labels.
- Status messages use `role="status"`.
- Revision answers stay hidden until a Reveal answer button is used. Recall does not depend on animation.
- Connections use a list, not a graph.
- Existing button and input styles keep focus visibility.

Live screen-reader and contrast audits in a browser were not run in this step. Reduced-motion users are unaffected because the workspace does not add required animation.
