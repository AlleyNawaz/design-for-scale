# 11. Domain-Driven Design Report

- **Canonical lesson:** `LES-132` (`CRS-36`).
- **Strategic DDD:** Core/Supporting/Generic subdomains, Bounded Contexts, Context Maps, Ubiquitous Language, Shared Kernels, Anti-Corruption Layers (ACLs).
- **Tactical DDD:** Entities, Value Objects, Aggregates & Roots, Repositories, Domain Events (with Outbox note), Factories, transaction boundaries.
- **Legacy migration:** Strangler Fig pattern with shadow traffic comparison and instant rollback.
- **Verification:** `OrderAggregate` invariant + `pullEvents()` example verified verbatim in Node.js 26.
