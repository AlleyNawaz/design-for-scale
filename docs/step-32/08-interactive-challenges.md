# 08 Interactive Challenges

- Date: 2026-12-26
- UI: `src/components/cases/case-challenge-panel.tsx`
- Persistence: existing `designLabSubmissions` in `dfs-learning-v2`

Each published case has one written challenge. The learner reviews requirements and alternatives, writes requirements, approach, and trade-offs, then submits. The platform checks that the three fields have substance. It does not auto-grade one correct architecture. After submit, the reference discussion appears. Evaluation criteria stay visible before submit.

## Challenges

| Case | Challenge | Kind |
| --- | --- | --- |
| GitLab 2017 | Prove a database can be restored | failure analysis |
| Cloudflare 2019 | Design a safe configuration rollout | architecture decision |
| Google Cloud 2019 | Cap the blast radius of maintenance automation | architecture decision |
| Dynamo 2007 | Choose N, R, and W for two workloads | architecture decision |
| Kafka 3.6 | Choose partitions, keys, and acknowledgements | architecture decision |
| PostgreSQL | Choose a PostgreSQL recovery design | architecture decision |
| Stripe | Design a safe payment retry | architecture decision |
| URL shortener | Choose a redirect cache strategy | caching choice |
| Job processing | Design lease duration and retry policy | architecture decision |
| Multi-tenant SaaS | Design tenant isolation checks | architecture decision |
| Payment ledger | Design payment state after a timeout | architecture decision |
| Cascading overload | Design overload controls for checkout | failure analysis |

## Connection to Step 30 Practice

Some challenges link a related Practice lab:

- URL shortener: `sd-url-shortener`
- Job processing and Kafka: `sd-notification`
- Dynamo: `sd-distributed-cache`
- Stripe and payment ledger: `sd-payments`

Opening that lab uses the existing Practice design tab. Case challenge submissions are stored under the challenge ID, such as `ecs-url-shortener:cache-choice`. They share the design-lab store. They do not appear as Practice lab cards, because Practice lists `SYSTEM_DESIGN_PRACTICE_LABS`.

## Assessment questions

Each case also has local multiple-choice questions with explanations. Those answers stay in reader state. They are not written into Practice quiz history.

## Anonymous access

Challenges and questions work without an account. Submissions stay in this browser.

## Limits

- No server scoring.
- No rubric self-score UI on the case challenge. The Step 30 design lab still has self-review.
- Reference discussion is a comparison aid, not a hidden answer key for an auto-grader.
