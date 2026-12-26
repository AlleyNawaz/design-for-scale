# 11 Search and Discovery

- Date: 2026-12-26
- Status: improved on the existing search system

## Original gap

`searchPlatform` indexed 13 legacy deep lessons and many satellite catalogs. It did not index the 135 published structured lesson titles. A learner searching for the canonical caching lesson title could miss `LES-080`.

## Changes

- Added `src/data/lessons-v2/published-search-index.ts` with 135 published lessons
- Search now scores structured titles, summaries, tags, IDs, and course IDs
- Search now indexes the central curriculum glossary
- Results that target unpublished `LES-NNN` IDs are filtered out
- Duplicate kind/target/title rows are removed
- Existing typo tolerance remains

No second search product was added. The command palette still calls `searchPlatform`.

## Checks

- `Caching Strategies, Eviction Policies` returns `LES-080`
- `idempotency` returns the curriculum glossary entry
- `LES-133` does not return an unpublished lesson target
- Existing Redis and quorum typo tests still pass

## Remaining discovery work

- Search still indexes a large satellite corpus. Structured lessons now compete in that index, and ranking was not fully retuned.
- Empty-state copy still mentions lessons, labs, case studies, and resources.
- Mobile search was not rechecked in a real browser during this milestone.
- The search index must be regenerated when published titles change. Validation fails if the index and published set diverge.
