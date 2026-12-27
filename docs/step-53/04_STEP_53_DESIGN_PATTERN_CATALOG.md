# Step 53 Design Pattern Catalog

The pattern explorer in `src/domain/software-architecture/patterns.ts` covers 24 patterns. Each record names the problem, participants, relationships, flow, when to use, and when to avoid.

## Creational

- Singleton: not presented as a default for shared state.
- Factory Method
- Abstract Factory
- Builder
- Prototype
- Object Pool

## Structural

- Adapter
- Bridge
- Composite
- Decorator
- Facade
- Flyweight
- Proxy

## Behavioral

- Chain of Responsibility
- Command
- Interpreter
- Iterator
- Mediator
- Memento
- Observer
- State
- Strategy
- Template Method
- Visitor

## Teaching rule

The explorer lets a learner inspect participants, relationships, and execution flow. It does not execute learner code. Patterns are recommended only when they solve a named problem. A small application should keep the simplest design that satisfies the current requirements.

Existing published lessons LES-048, LES-049, and LES-050 remain the canonical LessonV2 pattern lessons. LES-050 omitted Interpreter. LES-048 omitted Object Pool. The Step 53 catalog fills those two gaps on the route.
