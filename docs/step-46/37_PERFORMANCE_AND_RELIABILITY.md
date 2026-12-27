# Performance and Reliability

## Build

Production build passed. The lazy `database-engineering-view` chunk is 88.24 kB, gzip 28.24 kB. The main `index` chunk is 884.02 kB, gzip 253.02 kB. The existing large-chunk warning remains.

## Runtime

Laboratories operate on small fixtures and in-memory engines. They do not scan production tables.

## Reliability limits

- Local progress can be cleared by the browser or by error-boundary reset
- There is no account sync
- Simulations are deterministic teaching models, not capacity measurements
