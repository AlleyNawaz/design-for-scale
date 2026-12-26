# 11 Learning Journeys

- Date: 2026-12-26

Each published case links prerequisite lessons, related lessons, learning paths, glossary terms, a study sequence, challenges, assessment questions, and follow-up cases.

## Published lesson links

Related and prerequisite IDs are published structured lessons only. The validator rejects unpublished `LES-133` through `LES-157`.

Lessons used by the library include:

- `LES-062` ACID, locks, MVCC
- `LES-063` pooling, replicas, partitioning, backups
- `LES-065` key-value and wide-column stores
- `LES-080` caching and stampedes
- `LES-081` background jobs
- `LES-082` sessions, JWTs, authorization
- `LES-086` idempotency and webhooks
- `LES-087` partial failures and timeouts
- `LES-088` replication and quorums
- `LES-089` consistency, CAP, PACELC
- `LES-090` consistent hashing
- `LES-094` sagas, outbox, event sourcing
- `LES-095` backpressure and load shedding
- `LES-096` requirements scoping
- `LES-097` back-of-the-envelope estimation
- `LES-102` regions and availability zones
- `LES-104` autoscaling, cost, multi-region DR
- `LES-109` deployment strategies
- `LES-110` SLIs, SLOs, error budgets
- `LES-111` metrics, logs, tracing
- `LES-112` incident management and blameless postmortems
- `LES-113` disaster recovery drills
- `LES-114` threat modeling
- `LES-116` access flaws and injection defenses
- `LES-119` queues, pub/sub, and logs
- `LES-120` delivery guarantees and DLQs

The reader shows the published lesson title and opens that lesson. Returning from the lesson uses Back to case study.

## Learning paths

Cases point at existing published paths, including database, reliability, cloud, distributed, backend, system design, and security paths. Path titles come from `src/domain/learning/catalog.ts`.

## Glossary

Cases use the central 21-term glossary, including Replication, Durability, Caching, Idempotency, Partitioning, Backpressure, Observability, and related terms. The reader lists the terms as text. It does not open a glossary drawer.

## Follow-up sequence examples

- GitLab 2017 leads to PostgreSQL standby mechanics and the Google Cloud blast-radius case.
- Dynamo 2007 leads to Kafka partitions and PostgreSQL primary-standby replication.
- Stripe idempotency leads to the hypothetical payment ledger.
- URL shortener leads to multi-tenant isolation and cascading overload.

Follow-up IDs must be published cases. The unpublished draft is not a public follow-up.

## Practice connection

Where a Step 30 design lab matches the case, the challenge can open that lab. The case challenge itself remains a written decision on the case page.

## Limits

- Learning paths were not rewritten to insert case IDs into path completion.
- Glossary terms are labels, not deep links into Resources.
- Case study marks are local and self-reported.
