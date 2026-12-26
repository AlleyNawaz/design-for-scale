# 10 QUIZ PERFORMANCE ANALYTICS

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/quiz-analytics.ts`

## Definitions

- Attempt: a submitted lesson knowledge check. Structured lessons require every question to be answered before submit.
- Unanswered structured questions cannot be submitted.
- Repeated attempts are stored separately going forward, capped at 200.
- Latest score and best score are both available. Analytics report both averages.
- Deleted or unpublished lesson IDs are excluded from published analytics.
- Legacy records without an attempt log reconstruct one best-score aggregate and label it reconstructed.

## Confidence

The UI note changes with attempt count. One attempt is described as a first signal, not a stable accuracy rate.

## Review

Recent attempts link back to the lesson. Answer keys are not shown on the dashboard.
