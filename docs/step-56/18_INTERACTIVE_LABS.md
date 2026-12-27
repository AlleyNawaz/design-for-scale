# Step 56 Interactive Labs

## Reuse

Step 56 reuses the specialized-route laboratory pattern. It does not add another simulation engine. Engines live in `src/domain/backend-engineering/labs.ts`. The Backend view renders them.

Every laboratory frame includes an objective, a scenario, interactive controls, expected outcome, failure scenario, reset, and this label:

Educational simulation. This laboratory does not connect to a real database, Redis, queue, identity provider, payment processor, or cloud deploy, and it does not execute learner backend code on the host.

## Laboratories

1. HTTP request lifecycle simulator
2. Backend middleware pipeline explorer
3. REST API contract designer
4. API versioning simulator
5. Rate limiter workbench
6. Authentication flow simulator
7. Authorization and RBAC explorer
8. JWT verification educational lab
9. Database connection pool simulator
10. ORM query execution explorer
11. Transaction boundary workbench
12. N+1 query problem simulator
13. Background job queue simulator
14. Retry and dead-letter queue explorer
15. Idempotency key simulator
16. Cache strategy comparison
17. Cache invalidation simulator
18. File upload architecture explorer
19. Circuit breaker simulator
20. Backend load shedding simulator
21. Request timeout simulator
22. Backend observability workbench
23. API latency diagnosis exercise
24. Horizontal scaling simulator
25. Multi-tenant isolation workbench
26. Backend deployment pipeline simulator
27. Database migration planner
28. Distributed tracing explorer
29. API security threat explorer
30. Backend system design workbench

## Progress

Completed laboratory ids are stored in `dfs-backend-engineering-v1`. Unknown ids are dropped on load. Error-boundary reset clears that key. Route evidence is not merged into dashboard mastery.

## Tests

`src/domain/__tests__/backend-engineering.test.ts` covers the engines for all 30 laboratories. `src/domain/__tests__/backend-engineering-journeys.test.tsx` opens the route, labels the simulations, checks the runtime module, and resets lifecycle, middleware, JWT, pool, upload, tenant, and design laboratories. `npm run validate:backendengineering` passed 2 files and 9 tests.

Journey tests cover representative laboratories and resets. They do not click every control on every laboratory.

## Limits

The laboratories are bounded teaching models. Teaching password hashes and JWT helpers are educational models. Latency, pool, and scale numbers are inputs, not measurements.
