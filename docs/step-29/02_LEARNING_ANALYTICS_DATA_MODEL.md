# 02 LEARNING ANALYTICS DATA MODEL

- **Date:** 2026-12-26
- **Canonical store:** `localStorage` key `dfs-learning-v2`
- **Schema:** `src/state/learning-store.tsx`

## Existing records kept

- `progress[lessonId]`: completed, bestQuizPct, attempts, lastViewedAt, completedAt
- `completedExercises`: self-marked exercise IDs
- QBank, interview, notes, bookmarks, labs

## Fields added with Zod defaults

Existing saved progress still loads because every new field has a default.

| Field | Purpose | Persistence |
| --- | --- | --- |
| `quizAttemptLog` | Timestamped quiz scores | Yes, capped at 200 |
| `activityLog` | Lesson, quiz, exercise, goal, revision, path events | Yes, capped at 200 |
| `learningGoals` | Measurable goals | Yes |
| `revisionMarks` | Learner marked a revision item reviewed | Yes |
| `qualifyingActivityDays` | Local dates with qualifying activity | Yes |
| `learnerPreferences` | Display name, session tracking, analytics visibility | Yes |
| `studySessions` | Optional active-time sessions | Yes, capped at 50 |
| `activeStructuredPathId` | Selected structured path | Yes |

## Derived, not stored

- Curriculum and course percentages
- Mastery state and confidence
- Weak areas
- Recommendations
- Revision queue contents
- Streak length
- Goal progress

## Not added

No new PostgreSQL tables. Step 28 schema is unused by the SPA. Dashboard summaries are derived from canonical local records.

## Reconstruction rule

If `quizAttemptLog` is empty and a lesson has `attempts > 0` and `bestQuizPct`, analytics reconstruct **one** aggregate attempt. They do not invent a sequence of historical scores.
