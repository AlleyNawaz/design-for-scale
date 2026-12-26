# 05 Architecture Diagrams

- Date: 2026-12-26
- Component: existing `StructuredDiagram` in `src/components/curriculum/structured-diagram.tsx`

Every published case has at least one diagram. The reader renders those diagrams with the same lesson diagram component. Diagrams scroll horizontally on narrow screens.

## Published diagrams

| Case | Diagram title | Kind | Teaching point |
| --- | --- | --- | --- |
| GitLab 2017 | GitLab.com 2017 recovery boundaries | architecture | Replica, backup, and staging restore are different recovery paths |
| Cloudflare 2019 | July 2, 2019 WAF rule path | flowchart | A global rule deploy can exhaust the serving path |
| Google Cloud 2019 | Intended isolation and the 2019 blast radius | architecture | Maintenance automation crossed physical locations |
| Dynamo 2007 | Dynamo 2007 write coordination | sequence | Coordinator, preference list, and W acknowledgements |
| Kafka 3.6 | One Kafka partition and its consumers | architecture | Leader, followers, and independent consumer-group offsets |
| PostgreSQL | PostgreSQL standby WAL path | flowchart | Shipping, streaming, archive, and promotion |
| Stripe | Safe retry with a stored idempotency key | sequence | Persist the key, retry with the same key |
| URL shortener | Hypothetical redirect path | flowchart | Cache, durable mapping, and async analytics |
| Job processing | Hypothetical job lease and retry | sequence | Lease, worker crash, and retry |
| Multi-tenant SaaS | Hypothetical tenant request boundary | architecture | Tenant check before data access |
| Payment ledger | Hypothetical payment attempt states | state | Unknown outcome after a timeout |
| Cascading overload | Hypothetical retry amplification | flowchart | Layered retries multiply load |

The unpublished draft also has a diagram. Learners do not see it.

## Accuracy rules used

- Documented diagrams say they reconstruct a public description or documentation page.
- Hypothetical diagrams say Hypothetical in the title.
- Captions and explanations are required by the validator.
- Diagrams stay small: labeled items or messages, not decorative artwork.

## Limits

- These are structured teaching diagrams, not live topology canvases.
- They do not animate request flow.
- Mobile readability depends on horizontal scroll inside `StructuredDiagram`. Live device QA was not run.
