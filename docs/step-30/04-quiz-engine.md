# 04 Quiz Engine

- **Date:** 2026-12-26

## Configuration defaults

Practice quizzes use these defaults. Learners are not asked to configure them.

| Setting | Default |
| --- | --- |
| Feedback | After submit |
| Passing threshold | 80 percent, shown as a practice signal, not mastery |
| Attempt limit | None for practice |
| Randomization | Off. Lesson order stays stable. |
| Question count | The filtered published set, adaptive sets capped at 6 |
| Unanswered submit | Allowed after confirmation |

## Execution

`QuizRunner` supports start, answer changes, mark for review, unanswered counts, confirm-before-submit when questions are blank, results, explanations, and retry.

In-progress and submitted sessions are saved in `quizSessions`. Refresh restores the attempt when the assessment id and question ids match, including a submitted result. Changing an answer after submit reopens the attempt and records a later submission as a new outcome.

Ordering questions show a starting list, but that list is not an answer until the learner moves an item or confirms the order. Matching questions stay unanswered until every prompt has a match.

Result time is frozen at submission from `startedAt` and `submittedAt`.

`beforeunload` warns if the learner tries to leave with saved answers that have not been submitted.

Duplicate submit of the same started attempt is ignored.

## Lesson quizzes

Existing lesson readers keep the original radio UI and Check answers button. Submit still requires every lesson question to be answered, matching the previous lesson-check behavior. Answers are written to the lesson-check session as the learner selects them. After submit, the session stores `submittedAt`, a second Check answers click is ignored, and a refresh restores the checked answers and explanations. Changing an answer reopens the check.

## Limits

Scoring is client-side. There is no server attempt record. Answer keys remain in the published lesson and question modules because the SPA has no protected assessment service.
