# 10. Search and Discovery Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Search Flow Architecture

```mermaid
flowchart LR
  Q["User Query (Ctrl+K or Search Page)"] --> N["Normalize & Tokenize"]
  N --> IDX["Phase A: Lightweight Static Manifests\nPhase B: Postgres GIN (tsvector + pg_trgm)"]
  IDX --> R["Weighted Ranking (title > tag > topic > summary)"]
  R --> F["Facet Filters (kind, subject, difficulty, company)"]
  F --> P["Paginated Results (20 to 25 per page)"]
```

*Explanation:* Search never loads full lesson bodies or all 10,000 full question answers into browser RAM. Filtering and ranking operate purely against compact metadata indices.

---

## 2. Searchable Entities

- Courses, modules, and Level 4 lessons
- 27-section roadmap topics (`1,595` entries)
- QBank questions (`id`, `title`, `topic`, `subtopic`, `subject`, `companies`, `difficulty`, `tags`)
- Company prep profiles (`27` companies)
- System design case studies (`8` deep + `32` catalog)
- Interactive labs (`12`+)
- Glossary terms (planned)
- Personal notes (local-only in Phase A; user-scoped in Phase B)
- Supplementary resources (`28` combined entries)

## 3. Ranking & Typo Tolerance

Weights:
1. Exact ID or exact title match: highest priority (`+12`)
2. Title token / prefix match: high (`+7`)
3. Topic, tag, or company match: medium (`+4.5`)
4. Summary / prompt match: base (`+2.5`)
5. Typo match (Damerau-Levenshtein distance <= 1 including adjacent transpositions like `qorum` -> `quorum`, `redsi` -> `redis`): `0.45x` field weight (Phase B uses PostgreSQL `pg_trgm` similarity).

## 4. UX Requirements

- **Global launcher (`Ctrl+K` / `⌘K`):** Zero open/close animation for instant keyboard feel. Groups results by type, highlights query matches safely (plain React JSX spans, zero `dangerouslySetInnerHTML`), tracks recent searches locally (max 8), supports Up/Down/Enter/Escape.
- **Full search page (`/search`):** Facet filters, pagination, clear empty-state suggestions.
- **Mobile:** Header Search icon opens full-height mobile-friendly search sheet with `font-size: 16px` input.

## 5. Performance Target

- Local manifest query latency: `< 15 ms` on ordinary laptops (debounce optional beyond 5,000 records).
- Backend Postgres FTS target (Phase B): p95 `< 80 ms` at 10,000 to 50,000 rows using GIN indexes on `search_tsv` and `title`.
