# 13 LEARNING ACTIVITY HISTORY

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/activity-history.ts`, learning store activity log

## Events recorded going forward

- lesson_started on first visit
- lesson_completed
- quiz_attempted
- exercise_completed
- goal_completed
- topic_revised
- path_selected

## Rules

- Newest first
- Duplicate IDs dropped
- Invalid timestamps dropped
- Page size 8 on the History tab
- Empty history shows an honest empty state
- Records stay in this browser. There is no multi-user history because auth is not wired.

Existing learners keep prior progress. Their activity log starts when they next study after this change. The dashboard does not invent earlier events.
