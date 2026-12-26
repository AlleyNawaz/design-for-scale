# 05 Evaluation Engine

- **Date:** 2026-12-26

## Implementation

`src/domain/assessment/evaluation.ts` scores:

- Single choice, true/false, architecture, scenario, code interpretation, and output prediction: exactly one selected choice must be correct.
- Multiple select: exact set match, or Jaccard partial credit when `partialCredit` is true.
- Ordering: exact order, or positional partial credit when enabled. An unconfirmed starting order is unanswered.
- Matching: exact pairs, or proportional partial credit when enabled. A partial match is unanswered until every prompt is matched.
- Short answer: normalized exact match against accepted answers.
- Numerical: absolute tolerance.
- Unanswered: zero credit, counted separately from incorrect.
- Invalid or empty submissions: treated as unanswered or incorrect according to the answer shape. Client-provided totals are not accepted as the stored score. The browser still computes the score because no live backend is wired.

`scoreAssessment()` returns correct, incorrect, unanswered, earned credit, percent, small-sample flag, topic breakdown, and difficulty breakdown. Percents on sets smaller than 5 questions are labeled as a rough signal.

## Tests

`src/domain/assessment/__tests__/assessment-engines.test.ts` covers single choice, unanswered items, small samples, partial credit, ordering, matching, short answer, numerical tolerance, unconfirmed orders, and partial matches.

## Honesty

This engine does not grade open-ended architecture prose and does not execute code.
