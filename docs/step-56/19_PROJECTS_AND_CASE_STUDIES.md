# Step 56 Projects and Case Studies

## Studio projects

Eighteen Project Studio projects were added. They use the existing Studio schema and the Backend engineering category. Each brief includes a problem, requirements, architecture notes, data design, API contract, security notes, performance notes, failure cases, a testing plan, observability notes, deployment considerations, six phases, and acceptance checks.

Beginner hours are 12 to 16. Intermediate hours are 18 to 20. Advanced hours are 28 to 32. Advanced difficulty is used for the seven advanced backend projects.

Beginner:

- `stu-be-task-api`
- `stu-be-auth-api`
- `stu-be-notes-api`
- `stu-be-file-upload`
- `stu-be-url-shortener`

Intermediate:

- `stu-be-ecommerce`
- `stu-be-notification`
- `stu-be-job-processor`
- `stu-be-multitenant-pm`
- `stu-be-rate-limited-api`
- `stu-be-realtime-messaging`

Advanced:

- `stu-be-payment`
- `stu-be-order-management`
- `stu-be-distributed-jobs`
- `stu-be-event-notify`
- `stu-be-saas`
- `stu-be-ha-api`
- `stu-be-analytics-ingest`

Starters live under `examples/studio-starters/be-*`. Smoke tests confirm the factory. Acceptance tests fail with `NOT_IMPLEMENTED: run` until the learner implements the starter. A `be-task-api` acceptance run failed 3 tests with that expected error.

The payment project is an architecture exercise. It does not claim a real payment processor. The briefs share one Studio template. Each brief still names its own API, data, security, failure, testing, observability, and deployment notes.

Published Studio count is 270. `validate:studio` passed 9 tests and 273 smoke checks. Draft `stu-draft-video-pipeline` stays unpublished.

`src/domain/__tests__/studio-journeys.test.tsx` opens `URL shortener with safe redirects` by heading so the older `stu-url-shortener` project remains reachable beside `stu-be-url-shortener`.

## Case studies

Twelve hypothetical cases were added. Each title contains `Hypothetical`. Each case uses `evidenceClass: hypothetical_scenario` and `practiceLabIds: []`. Glossary terms come from `CURRICULUM_GLOSSARY`. Related path ids exist in the structured path catalog.

- `ecs-backend-traffic-spike-hypothetical`
- `ecs-backend-duplicate-payment-hypothetical`
- `ecs-backend-background-jobs-hypothetical`
- `ecs-backend-pool-exhaustion-hypothetical`
- `ecs-backend-slow-api-hypothetical`
- `ecs-backend-tenant-leak-hypothetical`
- `ecs-backend-modular-migration-hypothetical`
- `ecs-backend-external-api-hypothetical`
- `ecs-backend-file-upload-hypothetical`
- `ecs-backend-queue-failure-hypothetical`
- `ecs-backend-idempotent-notify-hypothetical`
- `ecs-backend-zero-downtime-migration-hypothetical`

These cases are hypothetical engineering exercises. They are not documented company incidents. Each case records context, constraints, investigation, a rejected alternative, and the chosen approach. The cases share a teaching template, with case-specific investigation text.

The last follow-up points at the existing documented case `ecs-gitlab-2017-database`.

Published case count is 181. All cases including the unpublished draft `ecs-draft-video-pipeline` total 182. `validate:cases` passed 5 of 5.
