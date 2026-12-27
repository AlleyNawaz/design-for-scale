# Performance and Reliability Report

## Measured build sizes

- `index` 855.79 kB, gzip 246.83 kB
- `operating-systems-view` 106.07 kB, gzip 33.22 kB
- `smoke:dist` checked 143 assets with 0 errors

Step 44 recorded `index` 826.06 kB, gzip 240.23 kB. The Step 45 index chunk is larger. No runtime optimization was claimed.

## Simulator bounds

- At most 24 scheduling jobs
- At most 16 teaching processes and 8 threads per process
- TLB capacity 1 to 16
- At most 64 page references and 8 frames
- Diagnostic and permission inputs are bounded

The OS route is lazy loaded. Scheduling and memory calculations run on small teaching inputs.

## Not measured

No browser performance profile, mobile timing, or search latency measurement was taken. Vitest durations are test-runner times, not user-facing latency.

## Reliability

Progress save and load are covered by unit tests. Invalid engine inputs return errors instead of invented results. Build and smoke checks passed.
