# Website Integration Audit

Verified integration points:
- `src/components/curriculum/curriculum-view.tsx`: lazy `Enterprise Arch (36 Courses)` tab loading `EnterpriseArchView`.
- `src/components/labs/labs-view.tsx`: `Arch (35)` track switcher rendering `EnterpriseArchLabsSuite` (`318` total sims).
- `src/domain/search.ts`: indexes `EA_LAB_SPECS`, `EA_PROJECTS_20`, `EA_CASE_STUDIES_25`, and `EA_GLOSSARY_42`.
- `vite.config.ts`: isolates `enterprise-arch-data` chunk (`121.92 kB`), keeping startup `index` at `428.69 kB`.
- `src/domain/__tests__/enterprise-arch-ui-search.test.tsx`: verifies exact counts, search ranking, Q&A pagination, and case-study rendering.
