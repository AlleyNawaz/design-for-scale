# 22 Accessibility and Responsive Design

- Date: 2026-12-26

## Implemented

- Practices topic controls are tabs with `aria-selected`.
- Exercise choices, review findings, and assessments use labeled inputs.
- Sequence moves have accessible names.
- Review comments and assessment results use visible labels and `role="status"`.
- Fixture and conflict samples use horizontally scrollable `pre` blocks.
- Briefings wrap and preserve labeled educational pipeline line breaks.
- Existing design-system contrast tokens and `:focus-visible` outlines are reused.
- Layouts wrap on small screens. Topic tabs wrap.

## Limits

- Live browser, mobile-device, and screen-reader QA were not run. No browser automation binary was available in this session.
- Journey checks used jsdom.
- Mobile navigation still has seven slots. Practices highlights Learn on mobile, matching Cases and Studio.
- The practices hub is dense. Long briefings are readable, but they are not a separate mobile reader.
