# Step 56 Backend Deployment and Operations

## Module

The deployment module builds on Steps 27 and 42, and on LES-054, LES-105, and LES-109. It covers production configuration, environment variables, secret management, Docker, container deployment, reverse proxies, TLS termination, database migrations, CI/CD, rolling deployments, blue-green deployment, canary deployment, rollbacks, health checks, process supervision, infrastructure configuration, runtime monitoring, and backup and recovery.

Secrets stay out of images and logs. A rolling deploy needs a schema that old and new code can both use. A code rollback can fail after a destructive migration.

This course does not claim a real Docker or cloud deploy. The learning route did not deploy Design for Scale.

## Laboratories

- Backend deployment pipeline simulator: a failed health check moves the teaching state toward rollback.
- Database migration planner: an additive change can proceed. Dropping the old shape too early fails.

## Limits

The deployment laboratory is a labeled state machine. It does not talk to a cluster, registry, or cloud account. Backup restore was not performed as part of Step 56.
