# 06 PERSONALIZED RECOMMENDATION ENGINE

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/recommendations.ts`

## Deterministic priority

1. If the last opened published lesson is unfinished and has an unmet published lesson prerequisite, recommend the prerequisite.
2. Else resume that unfinished lesson.
3. Else, if the next path lesson has an unmet lesson or course prerequisite, recommend that prerequisite.
4. Else review the weakest assessed topic.
5. Else practice a recently completed lesson whose structured exercise is not marked done.
6. Else continue the selected path.
7. Else open the next published incomplete lesson.

Unavailable and unpublished lessons are never recommended.

## Output

Each recommendation includes action label, reason, evidence, and expected gain. The dashboard shows these fields. No paid AI service is used.

## Tested cases

- Unfinished `LES-002` with incomplete `LES-001` recommends the prerequisite.
- Empty evidence never recommends unpublished `LES-999`.
- App test with no activity recommends a published start lesson and opens it.
