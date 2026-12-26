# 18 DASHBOARD PERFORMANCE AND DATA EFFICIENCY

- **Date:** 2026-12-26

## Fetching

The dashboard is still a lazy route. On open it calls `loadAllStructuredMeta()`, which uses the existing shard cache. Progress math runs over 135 catalog rows in memory. There is no per-lesson network request because there is no live backend.

## Bounds

- Quiz log cap 200
- Activity log cap 200
- Session cap 50
- History page size 8

## Build measurements from this run

- `dashboard-view` chunk: 45.36 kB, gzip 11.82 kB
- `index` chunk: 461.63 kB, gzip 137.89 kB
- Build time: 4.43 s
- `smoke:dist`: 4 required files, 104 assets, 0 errors

No cache layer was added. There is no cross-user cache because there are no live user sessions.
