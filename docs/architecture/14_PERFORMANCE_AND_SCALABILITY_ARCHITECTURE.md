# 14. Performance and Scalability Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Expected Content Volume

- Lessons: `13` today -> `100 to 250` full Level 4 lessons target.
- Roadmap topics: `1,595` indexed today.
- QBank: `69` today -> `10,000+` unique complete 15-section questions target (~37 MB raw if naively bundled together).
- Case studies: `8` deep / `40` catalog today -> `40+` deep guides.
- Glossary: `0` today -> `300 to 600` concise entries target.

## 2. Scaling Strategies by Layer

| Layer | Strategy Today | Strategy at 10,000+ Questions |
| --- | --- | --- |
| **Initial JS shell** | `401 kB` raw (`120.6 kB` gzip); `curriculum-data` and `roadmap-data` split | Keep shell `< 450 kB` raw via route-level `React.lazy()` and `manualChunks` |
| **QBank browsing** | 19 lazy subject chunks (`10 to 26 kB` each) | Static `qbank-manifest.json` (~300 to 600 kB gzip) + ~100-item sub-batch shards loaded on demand; or Postgres paginated API (`LIMIT 25`) |
| **Search** | In-memory weighted search (`search.ts`) | Manifest inverted index locally, or Postgres `GIN(search_tsv)` + `pg_trgm` server-side |
| **Long lessons & lists** | Clean DOM measure, pagination `25/page` in QBank | Never render >50 complex question cards or huge unvirtualized trees simultaneously |
| **Charts & diagrams** | Recharts animations disabled; inline SVGs zero JS cost | Lazy-load Mermaid renderer strictly inside routes rendering Mermaid blocks |
| **Fonts** | `Inter` + `JetBrains Mono` with metric-matched fallbacks | Zero CLS on font swap; preconnect Google Fonts (or self-host WOFF2 for zero external dependency) |
| **Asset caching** | Hashed Vite bundles | Immutable 1-year `Cache-Control` on `/assets/*`; short/revalidate on `index.html` and `qbank-manifest.json` |
| **Database (Phase B)** | None (`localStorage` only) | Composite indexes `(status, subject_id, difficulty, id)`, keyset pagination, Redis caching for hot public pages |

## 3. Target Performance Budgets (To Be Measured Live)

Note: These are **target budgets**, not claimed achieved scores (no Lighthouse run available in this sandbox).
- Initial JS gzip transfer: `<= 150 kB` (app shell excluding lazy views)
- LCP (4G throttled mobile): `<= 2.5 s`
- CLS: `<= 0.05` (protected by metric-matched font fallbacks and reserved layout heights)
- INP: `<= 200 ms`
- QBank filter/paginate response: `<= 50 ms` client-side (manifest) / `<= 100 ms` p95 API (Phase B)

## 4. Load & Regression Testing Plan

- Run `vite build` bundle-size checks in CI rejecting unexpected shell growth (`> 500 kB` raw warning gate).
- Test QBank validator and UI pagination with a synthetic 10,000-row benchmark fixture before launching large batches.
