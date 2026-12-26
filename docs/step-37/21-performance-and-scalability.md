# 21 Performance and Scalability

- Date: 2026-12-26

## Measurement

Fifty sequential `GET /api/v1/lessons?page=1&pageSize=20` requests against the local API on this machine produced:

- p50: 1.04 ms
- p95: 1.36 ms
- max: 17.86 ms
- mean: 1.36 ms

These numbers describe one local process serving in-memory catalog projections. They are not a production capacity claim.

## Design notes

- Published lesson lists use the compact published index.
- Lesson detail loads one shard on demand.
- Collection responses are paginated and capped at 50 items.
- Private responses are not cached.
- The architecture stays a single local Node process beside the existing SPA.

## Limits

There is no connection pool, no database index work, and no CDN cache for API responses. Those become relevant only after a hosted backend exists.
