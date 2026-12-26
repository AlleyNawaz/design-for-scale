# 03 Case Study Library

- Date: 2026-12-26
- Published cases: 12
- Unpublished drafts: 1
- Existing older catalogs: retained

The collection is small on purpose. Each published case has a distinct decision to teach.

## Documented cases

| ID | Title | Evidence | Domain | Minutes |
| --- | --- | --- | --- | --- |
| `ecs-gitlab-2017-database` | GitLab.com database deletion and failed recovery, 2017 | Documented public incident | Database engineering | 22 |
| `ecs-cloudflare-2019-waf` | Cloudflare WAF regex outage, July 2, 2019 | Documented public incident | Reliability engineering | 20 |
| `ecs-google-cloud-2019-network` | Google Cloud network congestion from maintenance automation, 2019 | Documented public incident | Cloud infrastructure | 22 |
| `ecs-dynamo-2007` | Amazon Dynamo key-value store, SOSP 2007 | Documented historical paper | Distributed systems | 24 |
| `ecs-kafka-partition-log` | Apache Kafka partitioned log, consumers, and replication | Documented product documentation | Event-driven architecture | 20 |
| `ecs-postgres-standby` | PostgreSQL log-shipping standbys and failover limits | Documented product documentation | Database engineering | 18 |
| `ecs-stripe-idempotency` | Stripe API idempotency keys for safe payment retries | Documented public API contract | Backend architecture | 16 |

These cases describe the cited public source and its date. They do not claim current internal architecture for GitLab, Cloudflare, Google, Amazon, or Stripe.

## Hypothetical cases

| ID | Title | Domain | Minutes |
| --- | --- | --- | --- |
| `ecs-url-shortener` | Hypothetical URL shortener read path | Large-scale web systems | 18 |
| `ecs-job-processing` | Hypothetical distributed job processing system | Backend architecture | 20 |
| `ecs-multi-tenant-saas` | Hypothetical multi-tenant SaaS isolation | Security engineering | 20 |
| `ecs-payment-ledger` | Hypothetical payment ledger and ambiguous timeouts | Backend architecture | 22 |
| `ecs-cascading-overload` | Hypothetical cascading overload and retry storm | Reliability engineering | 18 |

Each hypothetical case says it is an educational scenario, not a documented production architecture.

## Unpublished draft

`ecs-draft-video-pipeline` is a draft. It exists so publication filtering can be tested. The public reader shows Case study unavailable.

## Coverage against the requested areas

| Area | Published coverage |
| --- | --- |
| Distributed systems | Dynamo 2007 |
| Database engineering | GitLab 2017, PostgreSQL standby |
| Backend architecture | Stripe idempotency, job processing, payment ledger |
| Cloud infrastructure | Google Cloud incident 19009 |
| Reliability engineering | Cloudflare 2019, cascading overload |
| Performance engineering | URL shortener read path, GitLab restore timing, Dynamo quorum wait |
| Security engineering | Multi-tenant isolation |
| Data engineering | No dedicated published case |
| Event-driven architecture | Kafka 3.6 design docs, job processing |
| Large-scale web systems | URL shortener |
| Developer infrastructure | No dedicated published case |
| Engineering operations | Covered inside the incident cases |

Performance, data engineering, developer infrastructure, and engineering operations do not each have a dedicated domain label in the published set. Some of those lessons appear inside other cases.

## Existing catalogs left in place

The playground catalog, deep guides, satellite catalogs, SRE cases, and Practice design labs were not rewritten in this step. Their labels remain uneven. Search can still return those older records. Engineering case hits open the new reader. Older case-study hits keep their previous playground or lesson routing.

## What was improved rather than recreated

- The platform already had case material. Step 32 added a study library and connected it to lessons, search, Practice labs, and local progress.
- Deep guides remain interview write-ups. They are not presented as the new library.
- `LES-133` through `LES-157` remain unpublished.
