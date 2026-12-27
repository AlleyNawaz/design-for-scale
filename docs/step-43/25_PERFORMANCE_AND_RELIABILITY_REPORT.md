# 25 Performance and Reliability Report

Date: 2026-12-27

## Build

- `index`: 800.78 kB, gzip 234.39 kB
- `security-engineering-view`: 48.96 kB, gzip 14.00 kB
- `cybersecurity-data`: 166.68 kB, gzip 56.40 kB
- `studio-projects-data`: 185.08 kB, gzip 47.09 kB
- `security` Question Bank shard: 108.74 kB, gzip 36.83 kB
- build time reported by Vite: 5.06 s
- `smoke:dist`: 4 required files, 140 assets, 0 errors

The Security route is lazy-loaded. Vite still warns that some chunks exceed 500 kB. The index chunk was 773.17 kB after Step 42 and is 800.78 kB after this local tree, which also contains uncommitted Steps 38 to 42.

## Reliability

Lab reviews are deterministic and local. Progress writes to localStorage. A parse failure falls back to empty progress. The error boundary can clear the security key.

No production performance measurement, mobile CPU profile, or network throttle test was run.

## Limits

Search and lesson loading were not re-benchmarked. The report does not claim that mobile performance is acceptable beyond the existing responsive layout and the passing unit tests.
