# Step 56 Backend Application Architecture

## Module

The application architecture module applies layered architecture, clean architecture, hexagonal architecture, domain-driven backend design, modular monoliths, microservices, service boundaries, dependency inversion, the repository pattern, Unit of Work, dependency injection, application services, domain services, DTOs, command and query separation, configuration management, and architecture decision records.

Step 53 already teaches the general software architecture vocabulary. This module applies that vocabulary to a running backend. LES-131 remains the published modular architecture lesson.

A modular monolith is preferable when one team can deploy together, transactions stay local, and no independent scale need exists. Microservices become plausible when independent deploy cadence, different scaling profiles, or a failure domain justify the network and operational cost. A distributed monolith with chatty calls and a shared database is a weaker shape than either clean option.

## Laboratories

The backend system design workbench records whether a sketch is stateless, uses idempotent writes, and sets timeouts. Keeping in-memory sessions fails the teaching review.

Related Question Bank items include `lld-0034`, `lld-0035`, `lld-0036`, and `lld-0037`.

## Limits

The route does not add a second architecture editor. Learners can open the software architecture route and the existing workbench for general design work.
