# 18 Performance and Reliability

- **Date:** 2026-12-26

## Loading

Practice is a lazy route. Published scored questions are loaded when Practice opens, then cached in memory for the session. The explanatory Question Bank is not loaded into the scored practice runner.

Lesson practice filters by lesson id. Adaptive sets are capped at 6 questions. Review and adaptive lists paginate.

## Reliability

- Load failure shows an error instead of an empty fake quiz.
- Empty question sets show an empty state.
- Unsubmitted sessions restore when ids match.
- Submitted results stay on screen even if the parent later refreshes the review or adaptive list.
- Duplicate submit of the same attempt is ignored.

## Measurements

No production Core Web Vitals or slow-network lab was run. Build output for this step: production build succeeded in 5.49 s. `practice-view` chunk is 67.79 kB, gzip 20.30 kB. `index` is 468.47 kB, gzip 139.63 kB.

Correctness was not traded for a smaller first paint beyond the existing lazy route.
