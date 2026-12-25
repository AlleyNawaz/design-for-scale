# 09. Measurable Acceptance Criteria: Design for Scale

Date: 2026-12-25

A feature, lesson, question, or milestone must **not** be marked complete just because a page renders. It is complete only when all relevant checks below pass.

---

## 1. Educational Content Acceptance

- [ ] Every published lesson contains internal explanations, examples, diagram, code (where relevant), misconceptions, mistakes, solvable exercise, >=5 quiz items, >=5 interview prompts, and >=2 supplementary references (enforced by `content-audit.test.ts`).
- [ ] Zero Level 0 syllabus titles are falsely counted or labeled as finished lessons.
- [ ] Zero unanswered interview question strings remain visible without either an answer or an explicit "pending" status.
- [ ] Question Bank reaches >=10,000 unique `published` questions passing `npm run validate:qbank` and `qbank.test.ts` with 0 schema errors, 0 duplicate IDs/slugs, 0 near-duplicates above Jaccard `0.78`, 0 em/en dashes, and 0 banned filler phrases.
- [ ] Every `publicly_documented` or `candidate_reported` question carries a verified real source URL.
- [ ] All 40 System Design catalog titles have complete deep engineering guides (currently 8 / 40).

## 2. Routing, SEO, and Persistence Acceptance

- [ ] Direct visit and browser refresh on any lesson, question, company, lab, or case URL loads the exact same view cleanly (0 Vercel 404s).
- [ ] Browser Back and Forward navigate between visited views reliably.
- [ ] `index.html`, per-route `<title>`, meta descriptions, `robots.txt`, and `sitemap.xml` accurately reflect the platform.
- [ ] Local progress, notes, bookmarks, labs, and QBank attempts persist across reloads and support JSON export/import backup.

## 3. Question Bank Performance Acceptance

- [ ] Opening `Question Bank` at 10,000 questions downloads only a lightweight metadata manifest + the single active question shard (no multi-megabyte upfront parse of all 10,000 bodies).
- [ ] Pagination renders 25 items per page cleanly with instant facet filtering and sorting.
- [ ] Visual sequence/architecture diagrams render as crisp theme-aware SVGs rather than raw Mermaid code text.

## 4. Mobile & Accessibility Acceptance

- [ ] Tested live (Playwright or real hardware) at `320px`, `360px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, and `1440px`.
- [ ] Zero accidental body horizontal overflow across all 9 tested viewports.
- [ ] `Notes`, `Resources`, Lesson ToC, Lesson Notes, and QBank filters are reachable within 2 taps on `360px` phones.
- [ ] Inline SVG diagrams remain readable on phones (`>= 11px` effective text height or clean horizontal scroll wrapper).
- [ ] All icon-only controls carry descriptive `aria-label` attributes, focus rings stay visible on keyboard tabbing, and reduced-motion preferences are respected.
- [ ] Both dark and light themes meet WCAG AA text contrast for body prose, captions, code, and status badges.

## 5. Engineering & Release Acceptance

- [ ] `npm run validate:qbank`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all exit 0 with no oversized initial chunk regressions.
- [ ] Zero fabricated stats, zero fake testimonials, zero nonfunctional buttons, zero exposed secrets.
- [ ] All ledger counts match automated tool outputs exactly.
