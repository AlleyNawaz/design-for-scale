# 21 Accessibility and Responsive Design

- Date: 2026-12-26

Implemented:

- labeled search, skill, prerequisite, status, and other filter controls
- phase tabs with `role="tablist"`
- checkboxes with visible labels
- alert text for completion and URL errors
- 44px minimum phase tab height
- wrapping layouts for cards, filters, and long instructions
- overflow scrolling on command blocks
- existing contrast tokens from the design system

Limits:

- Live screen-reader and device QA were not run. No browser binary was available.
- Mobile navigation has no Studio slot.
- Journey F used jsdom and a narrow `matchMedia` mock, not a physical phone.
