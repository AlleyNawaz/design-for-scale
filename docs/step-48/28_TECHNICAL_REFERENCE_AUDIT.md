# Technical Reference Audit

Sources accessed on 2026-12-27:

- PostgreSQL documentation, Index Types: `https://www.postgresql.org/docs/current/indexes-types.html`
- PostgreSQL documentation, Combining Multiple Indexes: `https://www.postgresql.org/docs/current/indexes-bitmap-scans.html`
- Redis documentation, Key eviction: `https://redis.io/docs/latest/develop/reference/eviction/`

## Claims used

- PostgreSQL `CREATE INDEX` creates a B-tree by default.
- PostgreSQL B-trees handle equality and range comparisons on sortable data.
- PostgreSQL hash indexes store a 32-bit hash and handle equality only.
- PostgreSQL bitmap scans can combine indexes and then visit rows in physical order, so `ORDER BY` may need a separate sort.
- Redis eviction runs when the cache exceeds `maxmemory`.
- Redis LRU is an approximation that samples keys.
- Redis LFU uses a Morris counter and decay.

## Limits

Later product versions may differ. The cases record the access date. This app does not run those products.
