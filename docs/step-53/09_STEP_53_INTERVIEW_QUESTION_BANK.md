# Step 53 Interview Question Bank

## Live result

`npm run validate:qbank` reported 567 questions, 0 errors, and 0 warnings. `src/domain/__tests__/qbank.test.ts` passed schema, depth, style, and duplicate gates. The Question Bank still has 19 subjects. There is no software-architecture subject, so new items use existing subjects.

Seventy-two unique items were added. Three hundred new items were not added. The live quality gates require beginner 90, intermediate 120, advanced 150, and expert 180 words across direct, simple, and technical answers. Jaccard similarity on title plus prompt must stay at or below 0.78. Filler would fail those gates.

## New items

- `oop-0006` through `oop-0021`
- `dp-0010` through `dp-0025`
- `lld-0012` through `lld-0027`
- `hld-0015` through `hld-0030`
- `api-0019` through `api-0026`

Difficulty mix after the add: beginner 109, intermediate 244, advanced 153, expert 61.

## Coverage by topic

The new items cover architecture versus diagrams, separation of concerns, cohesion and coupling, all five SOLID principles, YAGNI, anemic and rich models, object relationships, information hiding, constructor injection, DRY misuse, least knowledge, KISS, the 24-pattern catalog highlights, module facades, cycles, package design, aggregates, entities and values, repositories, domain and application services, plugins, shared libraries, DI lifetimes, composition roots, hexagonal and Clean Architecture, modular monoliths versus microservices, CQRS versus CQS, event sourcing limits, domain versus integration events, outbox, quality scenarios, ADRs, C4, strangler migration, fitness functions, multi-tenancy, event-driven workflows, architecture review, technical debt, and API compatibility, deprecation, errors, pagination, idempotency, internal contracts, and versioning.

## Quality rules kept

Every new item includes a question, a direct answer, a simple explanation, a technical explanation, a practical example, trade-offs, common mistakes, and follow-ups. Related lessons are published ids. No em dash or en dash was introduced in the new item file.

`src/__tests__/app.test.tsx` now expects the published answer count `567 / 10,200`.

## Honest backlog

More unique architecture interview items can be added later if they still pass the depth and duplicate gates. The 300-item target is unmet.
