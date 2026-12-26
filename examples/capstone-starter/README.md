# Enterprise Commerce & Operations Platform (Level 1 Starter)

Local-first, zero-dependency, **synthetic payment** Node.js starter module supporting Step 22 Flagship Capstone (`RWE-24`).

- No cloud account, API keys, Docker daemon, or real banking/payment provider required.
- Implements: RBAC admin catalog writes, atomic inventory reservation, idempotent checkout replay, cross-tenant BOLA guard, strict order state machine, simulated outbox events, and hash-chained audit logs.
- Run tests: `node --test examples/capstone-starter/capstone-starter.test.mjs`
