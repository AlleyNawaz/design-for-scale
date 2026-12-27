# Performance Diagnosis Lab

The Diagnose section presents six scenarios. The learner chooses one explanation. `gradeDiagnosis` returns whether the choice is correct and why.

Scenarios:

- Selective lookup without an index
- Index on a low-selectivity flag
- N plus 1 queries
- Pool exhaustion
- Stale replica read
- Blocking migration

Scores are stored in `dfs-database-engineering-v1` as diagnosis attempts and correct counts. They are local evidence, not a certification score.
