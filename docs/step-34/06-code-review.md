# 06 Code Review

- Date: 2026-12-26

## Teaching

Review is taught as inspection of correctness, readability, security, performance, reliability, tests, maintainability, and architectural fit. Formatting is treated as a formatter concern unless it hides a defect.

Learners distinguish blocking defects, important suggestions, minor style issues, and personal preference. Comments must be specific, respectful, and actionable.

## Exercise

`prc-ex-review-pr` shows an educational fixture diff. The learner marks blocking findings and writes a review comment. Passing requires every blocking finding and a comment of at least 40 characters that names the defect and the required change.

Blocking findings in the fixture:

- SQL built by concatenation
- missing task returned as HTTP 200 with an error field
- session token written to logs
- second complete call has no defined result or test

Quote style is a non-blocking nit.

## Assessment and simulation

- Assessment `prc-as-review`
- Simulation `prc-sim-code-review` points at the fixture exercise. Comments stay in this browser and are not posted to a forge.

Related lessons: `LES-052`, `LES-159`, `LES-116`.
