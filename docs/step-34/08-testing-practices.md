# 08 Testing Practices

- Date: 2026-12-26

## Canonical lesson

`LES-053` remains the testing lesson. It was deepened to mention risk-based selection, smoke, contract, load, and security testing, and to reject high line coverage as a quality score.

Related: `LES-018`, QA satellite labs, `rwe-lab-14` and `rwe-lab-15`.

## Hub teaching

The `testing` briefing covers unit, integration, end-to-end, contract, regression, smoke, load, performance, and security tests. It also covers isolation, fixtures, mocks, stubs, test data, flakes, deterministic tests, and coverage limits.

Exercise `prc-ex-test-risk` asks the learner to test rounding, uniqueness, and duplicate webhook delivery, and to reject getter-coverage chasing and wall-clock sleeps.

## Honesty

Lesson quizzes and practices exercises are checked in the browser. Studio acceptance tests run locally with Node. The web app does not execute learner code.
