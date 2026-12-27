# Step 56 Backend Engineering Curriculum

## Pathway

Step 56 adds a lazy `backend` route labeled Backend. The route teaches 20 modules from backend engineering foundations through advanced backend engineering. The modules are route lessons. They are not new LessonV2 records.

Published lessons remain 135 of 160. CRS-37 and CRS-38 stay unpublished. LES-133 through LES-157 stay unpublished.

## Modules

1. Backend engineering foundations
2. Server runtime and execution models
3. HTTP request lifecycle and server internals
4. Backend API engineering
5. Backend framework engineering
6. Backend application architecture
7. Database integration and data access engineering
8. Authentication and authorization
9. Backend security engineering
10. Background jobs and asynchronous processing
11. Caching and backend performance
12. File storage and media processing
13. Backend reliability engineering
14. Backend observability and debugging
15. Backend scalability and capacity engineering
16. Backend testing and verification
17. Backend deployment and operations
18. Backend system design
19. Multi-tenant backend architecture
20. Advanced backend engineering

Each module includes objectives, prerequisites, a simple explanation, a four-paragraph technical explanation, terms, a diagram, an example, steps, a use case, a code sketch, common mistakes, an exercise, a knowledge check, an interview prompt, further reading, and connections.

The Learn section renders each technical paragraph separately. Diagrams are text chains with horizontal scroll on narrow screens.

These route lessons are still shorter than a full textbook chapter. They apply backend engineering to published lessons instead of republishing those lessons.

## Prerequisites

Modules reuse published lessons, including LES-037, LES-053, LES-054, LES-055, LES-058, LES-066, LES-072, LES-079, LES-080, LES-081, LES-082, LES-083, LES-084, LES-085, LES-086, LES-093, LES-094, LES-095, LES-096, LES-097, LES-098, LES-105, LES-109, LES-110, LES-111, LES-112, LES-113, LES-114, LES-115, LES-116, LES-117, LES-119, LES-120, and LES-131.

LES-079 through LES-086 remain the canonical backend and API lessons. Step 56 connects to them and does not republish them.

The journey on the route is:

- Trace a request from the client through the server and back before changing a handler.
- Keep business rules, data access, and transport concerns in named layers.
- Treat authentication, authorization, timeouts, and idempotency as production requirements.
- Measure latency, errors, and saturation instead of restarting a slow API by habit.

## Learning paths

Ten structured paths were added:

- `path-backend-foundations`
- `path-backend-runtime`
- `path-backend-api`
- `path-backend-data`
- `path-backend-auth`
- `path-backend-security`
- `path-backend-jobs`
- `path-backend-reliability`
- `path-backend-scale`
- `path-backend-interview`

The structured path catalog now has 140 paths. The older `path-backend` path remains.

## Limits

Route modules are shorter than textbook chapters. They connect to published lessons instead of republishing those lessons. The web app does not connect to a real database, Redis, queue, identity provider, payment processor, or cloud deploy, and it does not execute learner backend code on the host.
