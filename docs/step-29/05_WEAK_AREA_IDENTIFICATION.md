# 05 WEAK AREA IDENTIFICATION

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/weak-areas.ts`

## Rule

A topic is listed only when quiz evidence exists and the latest score is below 80. Unassessed topics are omitted.

## Output for each area

- Lesson title
- Supportive reason, for example "This topic may need another review."
- Evidence string with latest score, attempt count, and confidence
- Suggested action: re-read, retry the knowledge check, try the exercise

## What is not used

- Missing quiz attempts
- Lesson completion alone
- Shaming language

The dashboard empty state says untried topics are not treated as weak. The seeded test stores a 50% quiz on `LES-001` and the dashboard shows the review reason.
