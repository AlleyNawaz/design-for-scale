# Step 53 Project Catalog

Twenty Project Studio records were added in `src/data/studio-projects/software-architecture.ts`. Each project has a starter under `examples/studio-starters/arch-*/` with `starter.mjs`, `smoke.test.mjs`, `acceptance.test.mjs`, and `README.md`.

Studio completion is not automatic. Smoke tests confirm the factory exists. Acceptance tests wait for a learner implementation. The web app does not execute this project code.

Published Studio count after Step 53 is 217. Draft `stu-draft-video-pipeline` stays unpublished. Categories stay the existing Studio values. Related exercise id is `rwe-lab-04`.

## Projects

| Id | Title | Difficulty | Hours | Starter |
| --- | --- | --- | --- | --- |
| `stu-arch-refactor-poor` | Refactor a Poorly Structured Application | Beginner | 14 | `arch-refactor-poor` |
| `stu-arch-layered-app` | Build a Layered Application | Beginner | 16 | `arch-layered-app` |
| `stu-arch-hexagonal` | Implement a Hexagonal Architecture Example | Intermediate | 16 | `arch-hexagonal` |
| `stu-arch-clean` | Build a Clean Architecture Application | Intermediate | 18 | `arch-clean` |
| `stu-arch-modular-monolith` | Create a Modular Monolith | Intermediate | 18 | `arch-modular-monolith` |
| `stu-arch-plugin` | Implement a Plugin-Based Application | Intermediate | 18 | `arch-plugin` |
| `stu-arch-solid-refactor` | Apply SOLID Principles to an Existing Codebase | Beginner | 16 | `arch-solid-refactor` |
| `stu-arch-patterns-app` | Implement Multiple Design Patterns in One Application | Intermediate | 16 | `arch-patterns-app` |
| `stu-arch-ddd-orders` | Build a Domain-Driven Order Management System | Advanced | 20 | `arch-ddd-orders` |
| `stu-arch-ddd-banking` | Model a Banking Domain Using DDD | Advanced | 20 | `arch-ddd-banking` |
| `stu-arch-context-map` | Create a Bounded Context Mapping Exercise | Intermediate | 16 | `arch-context-map` |
| `stu-arch-domain-events` | Implement a Domain Event System | Intermediate | 16 | `arch-domain-events` |
| `stu-arch-cqrs-demo` | Build a CQRS Demonstration | Advanced | 18 | `arch-cqrs-demo` |
| `stu-arch-event-sourced` | Create an Event-Sourced Application | Advanced | 18 | `arch-event-sourced` |
| `stu-arch-dep-analyzer` | Build an Architecture Dependency Analyzer | Intermediate | 16 | `arch-dep-analyzer` |
| `stu-arch-docs-package` | Create an Architecture Documentation Package | Beginner | 14 | `arch-docs-package` |
| `stu-arch-strangler` | Refactor a Legacy Application Using the Strangler Pattern | Advanced | 20 | `arch-strangler` |
| `stu-arch-fitness-fn` | Build an Architecture Fitness Function | Intermediate | 16 | `arch-fitness-fn` |
| `stu-arch-multitenant` | Design a Multi-Tenant Application Architecture | Advanced | 20 | `arch-multitenant` |
| `stu-arch-review` | Complete an End-to-End Software Architecture Review | Expert | 28 | `arch-review` |

Beginner hours stay at or below 24. The Expert project uses 28 hours and 6 phases. Phase fingerprints are unique because each project uses a distinct folder prefix.

## Shared project contract

Every project includes a problem statement, learning objectives, prerequisites, architecture, six implementation stages, acceptance checks, validation commands, common mistakes, an extension, and interview prompts through the Studio reader.

The starter factory throws `NOT_IMPLEMENTED` until the learner writes the core operations. A sample acceptance run of `arch-refactor-poor` failed 3 of 3 tests, which is the expected scaffold state. The README states that the model is not a production codebase scan.
