# Step 53 Curriculum Architecture

## Decision

Step 53 adds a dedicated software-architecture learning area. It does not republish CRS-10, CRS-11, CRS-24, or CRS-36 as LessonV2 records. It does not rewrite the Step 38 workbench, Step 51 distributed systems curriculum, Step 52 testing methodology, Step 46 database internals, Step 47 compiler implementation, or Step 42 infrastructure curriculum.

The new route id is `softarch`. The desktop label is Design. The page heading is Software architecture. The route id avoids collisions with computer architecture: the `hardware` route is labeled Hardware, and `path-architecture-interview` is CPU interview prep. Mobile navigation stays at seven slots. Learners reach the route from Learn, search, Curriculum, and desktop navigation.

Progress stays in `dfs-software-architecture-v1`. The error-boundary reset list includes that key. Notes, bookmarks, cases, Studio, the Question Bank, and assessment stay on the existing systems.

## Curriculum shape

Eighteen course modules live in `src/domain/software-architecture/learning.ts`:

1. Foundations of software architecture
2. Principles of good software design
3. SOLID principles
4. Object-oriented design and modeling
5. Creational design patterns
6. Structural design patterns
7. Behavioral design patterns
8. Architectural patterns
9. Domain-Driven Design
10. Application architecture and modular design
11. Dependency injection and inversion of control
12. API and interface design
13. Event-driven and message-oriented architecture
14. CQRS and event sourcing
15. Architecture quality attributes and trade-off analysis
16. Architecture documentation and decision records
17. Refactoring and architecture evolution
18. Advanced software architecture

Each module includes objectives, a simple explanation, a technical explanation, terms, a diagram, an example, a use case, code, mistakes, an exercise, a knowledge check, an interview prompt, when to use, when not to use, validation, a trade-off, further reading, and connections.

Published LessonV2 records remain canonical: LES-044 through LES-050, LES-099, LES-131, LES-132, and LES-158. The existing `solid-patterns` lab stays on Labs. The Step 38 workbench remains the general architecture editor.

## Learning paths

Twelve structured paths were added to `src/domain/learning/catalog.ts`:

- `path-software-architecture-foundations`
- `path-object-oriented-design`
- `path-solid-principles`
- `path-design-patterns`
- `path-architectural-patterns`
- `path-clean-hexagonal`
- `path-domain-driven-design`
- `path-modular-monolith`
- `path-event-driven-architecture`
- `path-cqrs-event-sourcing`
- `path-legacy-modernization`
- `path-architecture-interview-prep`

Path completion still derives from published course ids and lesson ids. There is no separate learning dashboard.

## Connections

The route links published lessons, the SOLID lab, the workbench, distributed systems, testing, notes, Curriculum, cases, and Studio. Event-driven and CQRS modules point to Step 51 without rewriting that curriculum. Testing connections point to Step 52 without rewriting that curriculum.
