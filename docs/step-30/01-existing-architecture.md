# 01 Existing Architecture

- **Date:** 2026-12-26
- **Scope:** Architecture that Step 30 actually extended. Previous milestone reports were checked against source.

## Runtime

Design for Scale is a React 19 + Vite 6 + TypeScript SPA. There is no live authentication service and no wired application database. Learner state lives in `localStorage` under `dfs-learning-v2`.

Step 26 and Step 27 prepared a static production SPA. Step 28 added a PostgreSQL/RLS schema and `LearningRepository`, but the UI still does not call them. Step 29 added local mastery, recommendations, and a published-curriculum dashboard.

## Assessment surfaces before and after Step 30

| Surface | Existing role | Step 30 change |
| --- | --- | --- |
| Structured lesson quiz | 135 published lessons, 272 single-choice items | Answers persist in a quiz session. Submit records per-question outcomes. Practice next is offered. |
| Legacy lesson quiz | 13 lessons, 65 items | Same persistence and outcome recording. |
| Question Bank | 231 explanatory items, self-mark only | Preserved as study material. Not converted into fake auto-graded scores. |
| Career coding bank | 60 problems, Non-Execution Mode | Practice hub reuses the 12 problems that already have local Node reference tests, still without executing learner code. |
| Labs | Deterministic teaching simulations | Caching lab now models TTL ticks, expirations, and reset to the starting cache. |
| Dashboard | Step 29 progress and weak areas | Practice tab links to the new Practice route and shows assessment analytics from stored outcomes. |

## Data flow

1. Lesson readers and `QuizRunner` collect answers.
2. `scoreAssessment()` evaluates answers in the browser.
3. `recordAssessmentResult()` stores an attempt and per-question outcomes in `dfs-learning-v2`.
4. Review, adaptive selection, and analytics read those outcomes. They do not invent history.

## What was not added

- No second backend.
- No admin CMS.
- No browser compiler.
- No cross-device assessment history.
