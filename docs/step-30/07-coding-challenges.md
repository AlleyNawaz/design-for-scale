# 07 Coding Challenges

- **Date:** 2026-12-26

## Execution audit

There is no browser sandbox, no backend judge, and no isolated worker for untrusted learner code. Career Prep already labels coding practice as Non-Execution Mode. Step 30 keeps that rule.

`npm run test:examples` still runs the 12 local coding-interview reference tests. Those tests execute repository solutions, not learner drafts.

## Practice hub

The Practice coding tab exposes the 12 problems that already have `verifiedNodeModule` references:

`cp-001`, `cp-002`, `cp-007`, `cp-008`, `cp-009`, `cp-010`, `cp-011`, `cp-012`, `cp-013`, `cp-014`, `cp-015`, `cp-016`.

Each challenge shows statement, constraints, sample input and output, progressive hints, a locally stored draft, predicted sample output, written approach, and expected complexity.

## Evaluation

`evaluateCodingTrace()` compares the predicted sample output with the published example and checks that an approach and complexity were written. The result states that learner code was not compiled or run.

Hidden tests are not claimed. Full correctness is not claimed.

## Feedback

A mismatch says the predicted sample output does not match the published example. Short approach or complexity text is reported separately. The related lesson can be opened from the result.
