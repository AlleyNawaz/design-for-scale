# Step 55 Accessibility Engineering

## Module

The accessibility module covers WCAG principles, semantic HTML, accessible names, ARIA, keyboard navigation, focus management, screen readers, forms, error announcements, dialogs, menus, tables, color contrast, reduced motion, high contrast, accessible animation, dynamic content, and accessibility testing.

Native HTML is preferred when it fits. A custom ARIA widget is justified only when the product needs a pattern HTML does not provide, and then the full keyboard behavior must be built.

## Laboratory and challenges

The accessibility audit workbench checks a label, alt text, a 4.5:1 teaching contrast threshold, keyboard reachability, and reduced motion.

The accessible dialog challenge asks the learner to move focus into a dialog, trap Tab while it is open, restore focus on close, and prefer a native dialog when it fits.

## Product surface

The Frontend route uses the existing design tokens, tab roles, labeled reset buttons, and status text. Journey tests query headings, tabs, and buttons by role and name.

Studio briefs now include the shared requirement that controls keep an accessible name and that keyboard use is part of the later interface design.

## Limits

Live screen-reader QA and live keyboard QA in a browser were not run. Playwright is not a project dependency. Automated journey tests are not a substitute for those checks.
