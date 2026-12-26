# 15 Database and API

- **Date:** 2026-12-26

## Decision

Step 28 created a schema and repository, but the live SPA is still local-first. Step 30 did not add a second backend and did not pretend that assessment history syncs across devices.

## Local structures added

Inside `dfs-learning-v2`:

- `quizSessions`
- `questionOutcomes`
- `assessmentAttempts`
- `designLabSubmissions`
- `codingDrafts`
- `markedQuestionIds`

These fields default when older stored state is loaded, so existing progress remains readable.

## Not implemented

- Server-side assessment tables
- Authenticated attempt ownership
- Pagination APIs for a remote question bank
- Duplicate-submission protection across devices

The published question set is loaded from local modules. Practice currently loads the published scored set into memory after the Practice route opens. That set is hundreds of lesson and applied questions, not the full explanatory Question Bank.
