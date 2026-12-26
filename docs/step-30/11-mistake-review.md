# 11 Mistake Review

- **Date:** 2026-12-26

## Source of truth

Review uses `questionOutcomes` stored in `dfs-learning-v2`. A separate disconnected mistake database was not created.

## Buckets

`buildReviewBuckets()` returns:

- incorrect: latest answered attempt was wrong
- unanswered: latest attempt was blank
- repeated mistakes: the same question was answered incorrectly at least twice
- later solved: latest attempt is correct

Marked questions come from quiz review marks stored in `markedQuestionIds`.

## UI

The Mistakes tab lists those questions, keeps the review set stable while results are on screen, and records a retry as a new outcome. Journey B answers a replication question incorrectly, retries it correctly, and checks that the new outcome is stored as correct.

Previously solved questions can be included explicitly. The review set can be refreshed from the latest buckets.

## Anonymous behavior

Anonymous learners keep review history in this browser only. Clearing site data removes it. There is no account sync.
