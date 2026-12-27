# Step 53 Domain-Driven Design Implementation

## Teaching coverage

Module 9 covers domain complexity, core, supporting, and generic subdomains, ubiquitous language, domain experts, entities, value objects, aggregates, aggregate roots, repositories, domain services, application services, domain events, factories, invariants, bounded contexts, context maps, shared kernel, anti-corruption layer, open host service, published language, and strategic versus tactical design.

Examples stay on payments, inventory, orders, subscriptions, and a teaching banking transfer. The route does not invent a named company architecture.

## Laboratory

The DDD laboratory uses `ORDER_DDD_SCENARIO` in `src/domain/software-architecture/ddd.ts`. Learners inspect Orders and Inventory contexts, an Order root, an OrderLine entity, Money, OrderPlaced, and a repository. They can add an element, force a cross-context leak, and reset the model. Validation rejects an element that belongs to another context aggregate.

The laboratory is a bounded teaching model. It does not persist a production domain model.

## Related records

- Path: `path-domain-driven-design`
- Cases: `ecs-arch-ddd-model-hypothetical`, `ecs-arch-bounded-context-hypothetical`, `ecs-arch-acl-hypothetical`
- Studio: `stu-arch-ddd-orders`, `stu-arch-ddd-banking`, `stu-arch-context-map`
- Challenges: domain-driven banking and e-commerce module boundaries

Published lesson LES-132 remains the canonical LessonV2 DDD lesson.
