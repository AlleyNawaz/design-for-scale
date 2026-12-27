# Performance Engineering

Lab I compares analytical costs. It does not invent measured runtimes.

## Models

- Worst-case insertion sort comparisons are `n(n-1)/2`.
- The merge-sort comparison model is `ceil(n log2 n)` for `n > 1`.
- For a bounded `n`, the laboratory also reports actual insertion-sort comparison counts on a sorted array and a reverse array.

Those numbers are formulas or trace counts. They are not milliseconds.

## Course notes

The performance module covers profiling, benchmark design, input distributions, warmup, variance, allocation, cache locality, branch prediction, memory bandwidth, vectorization, parallelism, contention, throughput, latency, tail latency, scaling, and time-memory trade-offs. It explains why an asymptotically faster algorithm can lose on a small input.

## Limits

No benchmark harness was run. No runtime measurements are published.
