# 02 Codebase Navigation

- Date: 2026-12-26

## What was taught

Learners are taught to investigate a repository before changing it. The practices hub topic `codebase` has a three-paragraph briefing covering:

- README, package scripts, lockfile, and environment example
- process entry point, route table, configuration, and test command
- one request traced through authentication, business rules, database access, and the response contract
- external dependencies, tests, and configuration differences across laptop, CI, and production

`LES-051` now includes repository investigation in mechanics and exercise `ex-les051-2`. The practices exercise `prc-ex-codebase-entry` asks the learner to order investigation before editing a failing handler.

## Why this matters

A clear requirement still fails if the change lands in the wrong layer, skips a current constraint, or has no regression test. The hub tells the learner to write down the entry point, data path, and tests before the first edit.

## Limits

There is no interactive repository browser. Learners inspect this Design for Scale repo or their own checkout locally. The web app does not execute that investigation for them.
