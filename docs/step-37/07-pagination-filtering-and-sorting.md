# 07 Pagination, Filtering, and Sorting

- Date: 2026-12-26

## Approach

Collection routes use offset pagination.

- `page` starts at 1
- `pageSize` defaults to 20
- `pageSize` maximum is 50
- Response pagination includes `page`, `pageSize`, `total`, and `totalPages`

Offset pagination fits the current published catalogs. Those catalogs are small, ordered, and read from local TypeScript sources. Cursor pagination is the better later choice for a live private store that changes while a client pages. It is not implemented yet.

## Filtering and sorting

- `q` searches a small set of public text fields and is limited to 80 characters
- `sort` accepts only documented fields
- `order` is `asc` or `desc`
- Invalid values return `400`

Private collections are filtered to the token owner before pagination. A client cannot page into another learner's notes by changing `page` or `q`.

## Tests

Tests cover empty search results, invalid page values, maximum page size, invalid sort fields, and stable published lesson totals.
