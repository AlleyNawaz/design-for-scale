# 06 Latency and Performance Model

`src/domain/workbench/latency.ts` separates:

- Network latency
- Connection establishment
- Serialization
- Queue wait
- Processing
- Cache time
- Database time
- Retry delay

Sequential hops add. Parallel hops use the slower critical-path branch.

The Simulate Latency panel reports the current request path and states that the numbers are assumptions, not production measurements.
