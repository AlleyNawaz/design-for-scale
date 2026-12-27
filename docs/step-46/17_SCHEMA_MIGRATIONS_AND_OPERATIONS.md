# Schema Migrations and Operations

## Teaching

The migrations module covers versioned migrations, forward changes, rollback or roll-forward, backward-compatible expand and contract, zero-downtime constraints, large-table backfills, migration locks, failed migrations, backups, point-in-time recovery, disaster recovery, and monitoring.

It links Step 34 delivery practice and Step 39 SRE rather than replacing those routes.

## Practice

The diagnosis set includes a blocking migration scenario. The correct choice is expand and contract, batched backfill, and avoiding a long exclusive rewrite.

Studio project `Plan a Zero-Downtime Schema Migration` asks the learner to model an expand, backfill, switch, and contract sequence. The starter does not run a production ALTER.

## Limits

The app does not execute schema migrations against a live database. Hypothetical case `ecs-migration-lock-hypothetical` is labeled hypothetical.
