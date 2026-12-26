# 21 END TO END LEARNER ACCEPTANCE

- **Date:** 2026-12-26
- **Runner:** Vitest + Testing Library in jsdom
- **Live browser:** not executed, no Chromium/Chrome binary

## Journey A: New learner
Executed in `opens the learner dashboard with honest empty states and a published-lesson recommendation`.
- Dashboard opened
- `0/135 published lessons`
- Empty continue-learning state
- No weak topics
- Recommendation opened a lesson with a knowledge check
Account creation was skipped because auth UI does not exist.

## Journey B: Returning learner
Partially executed in `shows a weak topic from stored quiz evidence and can open that lesson`.
- Seeded `LES-001` visit and 50% quiz
- Dashboard showed the review reason
- Continue lesson opened the knowledge check
Sign-in was not available.

## Journey C: Learner who needs revision
Unit tests cover weak-area identification and revision queue construction. The seeded app test showed the weak topic. Completing a revision mark in the browser UI was not separately clicked in jsdom.

## Journey D: Learner with no activity
Covered by the empty dashboard test. No fake statistics appeared. `87.43%` was absent.

## Journey E: Anonymous visitor
Existing app tests still open curriculum, lessons, labs, playground, interviews, and notes without registration.

## Journey F: Account isolation
Not executed. There is no sign-in. Step 28 `IsolatedMemoryRepository` tests still pass for the unused repository boundary, which is not the SPA learning store.

## Verdict on journeys

Local anonymous journeys A, D, and E passed in jsdom. B and C passed in part. F is blocked.
