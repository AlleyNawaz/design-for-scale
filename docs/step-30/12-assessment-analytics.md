# 12 Assessment Analytics

- **Date:** 2026-12-26

## Metrics

`calculateAssessmentAnalytics()` reports:

- scored attempt count
- question accuracy from answered outcomes only
- repeated incorrect answers
- hint usage from stored attempts
- topic attempt counts and accuracy from answered outcomes only, so unanswered questions do not lower topic accuracy

If no attempts exist, accuracy is null and the note says lesson completion is not a substitute for assessment evidence.

## Separation of concerns

- Lesson completion remains a progress flag.
- Quiz completion is practice activity.
- Assessment accuracy is scored evidence.
- Step 29 mastery states remain a separate estimate and are not upgraded automatically by finishing a practice quiz.

A single poor attempt is stored as evidence. It is not labeled as permanent weakness by the assessment analytics note.

## Dashboard

The dashboard practice tab shows these metrics and a button that opens Practice. Empty history stays empty. No random scores are generated.
