# 15. Messaging Operations and Reliability

Connected pillars: `CRS-28` (`LES-110..113`) + `CRS-31` (`LES-119..121`).
- Tracks real computed metrics (throughput, latency, queue depth, consumer lag, DLQ depth, retries, success rate) in `examples/messaging-projects/10-messaging-monitor.mjs` (zero fake hardcoded constants).
- Covers under-replicated partitions, unclean leader election risks, disk retention sizing, schema registry gates, and backup/replay safety.
