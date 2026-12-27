# 23 Security, Performance, and Accessibility

Date: 2026-12-27

## Security and privacy

- SQL and quality fixtures use synthetic names and `example.test` addresses.
- Governance examples never include a raw card number.
- The SQL evaluator is read-only.
- Data platform progress stays in this browser.
- Public learning does not require login.

## Performance

- Simulations use bounded synthetic datasets.
- Warehouse and CDC tables are small.
- The data platform view is lazy loaded. The production chunk is `data-platform-view` 74.10 kB, gzip 23.41 kB.

## Accessibility

- Section tabs use `role="tablist"` and `aria-selected`.
- Labs use labeled fields, buttons, and status text.
- Tables sit in horizontal scroll wrappers.
- Mobile navigation still has seven slots. Data is reached from Learn, search, or Curriculum.

## Limits

Live browser, keyboard, and device QA were not run in this session.
