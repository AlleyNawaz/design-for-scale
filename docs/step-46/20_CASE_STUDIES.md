# Case Studies

Step 46 added seven published cases in domain `Database engineering`. Existing cases such as `ecs-postgres-standby` and `ecs-gitlab-2017-database` were left in place.

## Documented documentation studies

Checked on 2026-12-27:

- `ecs-postgres-mvcc-docs`: https://www.postgresql.org/docs/current/mvcc-intro.html
- `ecs-innodb-mvcc-docs`: https://dev.mysql.com/doc/refman/8.4/en/innodb-multi-versioning.html
- `ecs-redis-persistence-docs`: https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/

These cases separate documented facts, engineering interpretation, and limitations. They do not invent private architectures or unpublished metrics.

## Hypothetical cases

- `ecs-pool-exhaustion-hypothetical`
- `ecs-write-skew-hypothetical`
- `ecs-migration-lock-hypothetical`
- `ecs-hot-shard-hypothetical`

Titles include hypothetical wording where the validator requires it.

## Limits

Spanner, CockroachDB, Elasticsearch, Neo4j, Cassandra, and DynamoDB did not receive new sourced case writeups in this step. Those systems remain covered at lesson level where the published catalog already discusses them.
