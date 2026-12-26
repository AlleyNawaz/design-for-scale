# 06 Adaptive Practice

- **Date:** 2026-12-26

## Inputs

`selectAdaptiveQuestions()` uses:

- stored question outcomes
- recently opened lesson ids
- current time, for revision age

It does not invent attempts. If no outcomes exist, missing history is not treated as weakness. The starting set comes from recently opened lessons when those ids are known, otherwise from published questions.

## Selection order

1. Questions missed at least twice, with a reason that states the miss count.
2. Topics whose answered accuracy is below 80 percent.
3. A strictly harder unused question after at least two answered attempts at 80 percent or better. A leftover easier question is not labeled harder.
4. A strictly easier unused question after answered accuracy below 50 percent.
5. Topics not practiced for 7 or more days.
6. Questions from recently opened lessons.
7. Remaining slots from already practiced topics, then applied questions, then other unattempted published questions.

Unanswered outcomes are not counted as scored misses when deciding topic weakness or repeated mistakes.

## Explanation

Each selection returns human-readable reasons. Journey E seeds two misses of `ap-repl-lag-1` and checks that the UI says the question was missed 2 times.

## Limitations

- The algorithm is deterministic rules, not a learned model.
- It cannot know why a learner missed a question.
- Coverage fill can still include questions outside the weakest topic after evidence-based items are chosen.
- No external AI API is used.
