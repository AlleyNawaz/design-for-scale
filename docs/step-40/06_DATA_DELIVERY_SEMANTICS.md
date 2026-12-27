# 06 Data Delivery Semantics

Date: 2026-12-27

## Teaching

The Delivery section explains:

- At-most-once
- At-least-once
- Effectively-once
- Exactly-once as a boundary and transaction claim

## Exercise

The learner sees a pipeline that produced `evt-1`, `evt-2`, and `evt-3`. The sink processed `evt-1` twice. The job committed offset 3 while durable work stopped at offset 1. Job health looks fine.

The learner must diagnose duplicate processing and an offset that ran ahead of durable work before the explanation is shown.

Question Bank item `de-0023` covers the same boundary idea.
