# 19 Performance and Maintainability

- Date: 2026-12-26
- Build: `npm run build` passed in 4.43 s
- Main chunk: `index` 531.78 kB, gzip 160.88 kB
- Step 30 recorded `index` 468.47 kB, gzip 139.62 kB

## Findings

Search already lived in the eager `GlobalSearchPalette` path and already imported a large satellite corpus. Step 31 added:

- `src/data/lessons-v2/published-search-index.ts` at 67,727 bytes
- `src/data/curriculum/glossary.ts` at 11,486 bytes

Those files are compact compared with full lesson shards. They still land in the main bundle because search is not lazy. The main chunk grew. The exact share caused by Step 31 was not isolated from other uncommitted Step 29 and Step 30 work in this tree.

Lesson shards remain lazy. The published search index duplicates titles and summaries so search does not have to load every shard. Validation fails if that index drifts from the published set.

No new runtime dependency was added. Canonical `LES-NNN` IDs and existing routes were preserved.

## Remaining performance work

- Lazy-load search data if the main chunk must shrink.
- Keep the published search index generated or reviewed whenever a published title or summary changes.
- The pre-existing Vite warning about chunks larger than 500 kB remains.
