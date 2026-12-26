# 03 Unified Practice Experience

- **Date:** 2026-12-26

## Route

A Practice route is available from primary navigation, mobile navigation, global search, the dashboard practice tab, and both lesson readers.

`PracticeView` has six tabs:

1. Overview: local assessment analytics and a lesson picker.
2. Lesson practice: only questions whose `lessonId` matches the selected lesson.
3. Adaptive: a short set chosen from stored evidence.
4. Mistakes: incorrect, unanswered, repeated, marked, and optionally previously solved questions.
5. Coding traces: Non-Execution Mode challenges.
6. Design labs: written architecture exercises with a rubric.

## Lesson connection

After a lesson knowledge check, both readers show Practice next. The action opens Practice filtered to that lesson. Lesson practice for `LES-088` includes that lesson's two quiz items plus applied questions linked to `LES-088`. Unrelated topics are not mixed into that filtered set.

If a lesson has no scored questions, Practice says so and does not invent items.

## What stays separate

Question Bank study mode, career prep, labs, and the playground remain available. Practice is a hub, not a replacement for those routes.
