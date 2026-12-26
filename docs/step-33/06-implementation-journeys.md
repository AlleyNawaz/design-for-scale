# 06 Implementation Journeys

- Date: 2026-12-26

Every published project has at least six phases. Each published journey is project-specific. Shared generic phase text is rejected by `validateStudioProjects()`.

Examples of project-specific work:

- URL shortener: scheme checks, 404 versus 410, and injected-clock expiry
- Task store: SQL CHECK constraints and conditional complete
- Auth service: scrypt storage, generic login errors, and refresh reuse
- Rate limiter: refill, reject-without-consume, and key isolation
- Job processor: exclusive leases, expiry recovery, and dead letters
- Notification service: opt-out, idempotency keys, and mock retry
- LRU cache: recency, capacity, and TTL misses
- Health monitor: live versus ready, and consecutive-failure incidents
- API gateway: hashed keys, 401, 429, and circuit open
- Replica set: leader writes, visible lag, and rejected follower writes
- Payment ledger: integer units, overdraft, and idempotent replay

Each phase includes objectives, instructions, expected output, files, validation steps, common mistakes, and completion criteria.

The journeys leave room for independent problem solving. Starters provide helpers and failing acceptance tests. They do not paste a full solution into the first screen.
