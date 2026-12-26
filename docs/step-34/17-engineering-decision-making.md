# 17 Engineering Decision Making

- Date: 2026-12-26

## Teaching

Decisions start with the problem, requirements, and constraints. Learners compare alternatives by trade-offs, risks, cost, complexity, operational impact, reversibility, and maintenance.

The worked example is a slow report query on PostgreSQL. The taught first choice is to measure and index, then write an ADR if a second database is still needed. A new database is not presented as universally wrong. It is presented as a long-lived operational choice that needs evidence.

## Exercise and simulation

- `prc-ex-decision-db`
- `prc-sim-decision`

The simulation scores are teaching aids. They do not approve architecture or spend budget. Related lessons: `LES-158`, `LES-160`.
