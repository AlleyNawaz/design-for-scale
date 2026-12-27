# 07 Change Data Capture

Date: 2026-12-27

## Lab

The CDC section shows a synthetic write-ahead style stream for an `orders` table:

- insert
- update
- delete with a tombstone
- schema change that adds `currency`

Learners apply the stream through a chosen log sequence number and inspect the current rows and tombstones.

## Teaching

The lab explains snapshot plus log tail, why polling misses some deletes, schema versions, and recovery from a durable position. It is not a live database log.

Related cases: hypothetical `ecs-cdc-reconciliation`, documented `ecs-postgres-standby`.
