# 06 Engineering Decision Records

- Date: 2026-12-26
- Model: `EngineeringDecisionRecord` in `src/domain/engineering-case.ts`

Each published case has at least one ADR-inspired record. The reader shows title, context, problem, constraints, alternatives, chosen approach, reasoning, trade-offs, risks, consequences, and when to reconsider.

## Records in the published library

| Case | Decision title |
| --- | --- |
| GitLab 2017 | Treat replication as failover, and keep an independent backup |
| Cloudflare 2019 | Choose global speed or staged rule rollout |
| Google Cloud 2019 | Keep the data plane running when the control plane disappears |
| Dynamo 2007 | Prefer write availability and reconcile on read |
| Kafka 3.6 | Let consumers pull and store offsets |
| PostgreSQL | Choose asynchronous or synchronous replication |
| Stripe | Persist the idempotency key before calling the API |
| URL shortener | Choose 302 or 301 redirects |
| Job processing | Choose at-least-once delivery with idempotent workers |
| Multi-tenant SaaS | Choose shared storage or dedicated tenant storage |
| Payment ledger | Keep an append-only ledger |
| Cascading overload | Retry at one layer with a budget |

## How decisions are taught

The records compare alternatives. They do not present one pattern as universally correct.

Examples:

- A standby helps host failover and still copies a mistaken deletion.
- Fast global configuration helps threat response and increases blast radius.
- A lower Dynamo W keeps carts writable and increases conflict and durability risk.
- A 301 redirect can save origin traffic and weaken click analytics.
- Synchronous PostgreSQL replication reduces data loss and can stall commits if the standby is unavailable.

## Limits

- These are teaching records. They are not the historical ADR files of the cited organizations.
- The validator requires at least two alternatives, one trade-off, and one reconsider condition. It does not grade the prose.
