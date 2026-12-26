# 04 TOPIC MASTERY MODEL

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/mastery-engine.ts`

## Unit of mastery

A published lesson is the assessment unit. The product does not have a finer topic graph with independent quizzes.

## Evidence

- Quiz attempts and latest score
- Best score
- Attempt count
- Self-reported exercise completion mapped from `ex-lesNNN-*`

Lesson completion alone yields `not_assessed`.

## States

| State | Rule used in code |
| --- | --- |
| not_assessed | No quiz attempts and no mapped exercise mark |
| needs_practice | Latest quiz score below 60 |
| developing | Latest score 60-79, or a single successful quiz, or exercise-only evidence |
| proficient | Latest score at least 80 and at least 2 attempts |
| strong | Latest score at least 90 and at least 2 attempts |

One 100% quiz stays `developing` with `low` confidence. Tests assert this.

## Confidence

- none: no assessment
- low: one quiz attempt
- medium: two attempts, or one attempt plus exercise
- high: three or more attempts

## Limits

- Scores are not converted into fake precision such as 87.43% mastery.
- Exercise marks are self-reported.
- Legacy reconstructed attempts carry only the stored best score.
