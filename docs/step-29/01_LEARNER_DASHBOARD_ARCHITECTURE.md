# 01 LEARNER DASHBOARD ARCHITECTURE

- **Date:** 2026-12-26
- **Implementation:** `src/components/dashboard/dashboard-view.tsx`

## Purpose

The dashboard answers six learner questions from local records:

- Where am I in the published curriculum?
- What should I do next?
- What have I completed?
- Which assessed topics need attention?
- How did recent quizzes go?
- What should I revise?

## Sections

### Overview
- Optional local display name from preferences. No auth profile exists.
- Recommended next action from `recommendNextStep()`, with reason, evidence, and gain.
- Continue learning from the last published lesson with `lastViewedAt`. Resume opens that lesson ID.
- Published curriculum counts: completed, in progress, not started. Denominator is published catalog size.
- Active structured path, percent, unmet prerequisite course IDs, and next path lesson.
- Weak areas only after quiz evidence below 80%.
- Recent activity from the local activity log. Empty history stays empty.

### Paths and goals
- Seven structured paths built from published `STRUCTURED_COURSES`.
- Goal create, list, complete, and remove.

### Practice and revision
- Quiz attempt counts, latest/best averages, self-reported exercise marks.
- Mastery states and confidence.
- Revision queue.
- Course progress bars with text counts.

### History
- Paginated activity log.
- Preferences: display name, optional session tracking, analytics visibility.

## What the dashboard does not do

- It does not invent activity.
- It does not show a fake mastery percentage.
- It does not require an account.
- It does not treat the 13 legacy deep lessons as the curriculum denominator. Those remain a labeled separate pool.

## Resume action

`onOpenLesson(lessonId)` is the same opener used by Curriculum. The empty-state integration test clicks the recommendation and reaches a lesson knowledge check. The seeded-evidence test resumes `LES-001`.
