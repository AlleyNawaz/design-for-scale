# Step 55 Projects and Case Studies

## Studio projects

Eighteen Project Studio projects were added. They use the existing Studio schema and the Full-stack engineering category. Each brief includes a problem, requirements, architecture, component hierarchy, state model, data design, API contract, security notes, accessibility notes, performance notes, failure cases, a testing plan, six phases, and acceptance checks.

Beginner hours are 12 to 16. Intermediate hours are 18 to 20. Advanced hours are 28 to 32.

Beginner:

- `stu-frontend-portfolio`
- `stu-frontend-accessible-form`
- `stu-frontend-dashboard`
- `stu-frontend-component-library`
- `stu-frontend-docs-site`

Intermediate:

- `stu-frontend-task-manager`
- `stu-frontend-analytics`
- `stu-frontend-chat`
- `stu-frontend-pwa`
- `stu-frontend-ecommerce`
- `stu-frontend-virtual-list`

Advanced:

- `stu-frontend-react-architecture`
- `stu-frontend-monorepo`
- `stu-frontend-content-platform`
- `stu-frontend-microfrontends`
- `stu-frontend-state-app`
- `stu-frontend-secure-auth`
- `stu-frontend-architecture-workbench`

Starters live under `examples/studio-starters/frontend-*`. Smoke tests confirm the factory. Acceptance tests fail with `NOT_IMPLEMENTED: run` until the learner implements the starter. A `frontend-portfolio` acceptance run failed with that expected error.

The briefs share one Studio template. Each brief still names its own component hierarchy, state model, and accessibility requirements inside the existing Studio fields. A project that renders is not called production-ready.

Published Studio count is 252. `validate:studio` passed 9 tests and 255 smoke checks.

## Case studies

Ten hypothetical cases were added. Titles contain Hypothetical. Evidence class is `hypothetical_scenario`. They are teaching scenarios. They are not documented company architectures.

- `ecs-frontend-dashboard-render-hypothetical`
- `ecs-frontend-bundle-optimization-hypothetical`
- `ecs-frontend-offline-pwa-hypothetical`
- `ecs-frontend-legacy-migration-hypothetical`
- `ecs-frontend-react-teams-hypothetical`
- `ecs-frontend-component-system-hypothetical`
- `ecs-frontend-memory-leak-hypothetical`
- `ecs-frontend-accessibility-repair-hypothetical`
- `ecs-frontend-production-render-hypothetical`
- `ecs-frontend-security-hypothetical`

Each case includes problem, context, constraints, architecture, investigation, alternatives, trade-offs, implementation, testing, failure scenarios, and lessons learned through the existing case schema. Glossary terms come from the curriculum glossary. Related path ids exist. `practiceLabIds` is empty. The last follow-up is `ecs-gitlab-2017-database`.

Published case count is 169. Draft `ecs-draft-video-pipeline` stays unpublished.

The cases share one hypothetical template. Each case still records its own context, constraints, investigation, rejected alternative, and implementation. They do not invent company metrics or citations.
