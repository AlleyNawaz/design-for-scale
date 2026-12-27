# Step 53 Interactive Laboratories

Laboratories live on the `softarch` route in `src/components/software-architecture/software-architecture-view.tsx`. Engines live in `src/domain/software-architecture/`. Every laboratory is labeled as an educational simulation. None of them execute learner code on the host.

## A. SOLID Principles Workbench

Learners inspect five SOLID cases, select violated principles, choose a refactoring approach, score the choice, and compare original and refactored designs. The existing Labs `solid-patterns` lab remains available.

## B. Design Pattern Explorer

Learners inspect 24 creational, structural, and behavioral patterns, including Interpreter and Object Pool.

## C. UML Diagram Workbench

Learners explore class, sequence, state, component, and package teaching diagrams. They can add an element and a relationship. Validation rejects a missing node reference. The laboratory is not a full UML editor.

## D. Dependency Graph Explorer

Learners inspect modules, add a dependency, and see cycle and coupling feedback.

## E. Clean Architecture Workbench

Learners inspect inward and outward layer edges. A domain-to-infrastructure dependency is rejected.

## F. Domain-Driven Design Modeling Lab

Learners model entities, value objects, aggregates, events, and repositories in the order scenario. Validation fails when an aggregate crosses a context. Reset restores the teaching model.

## G. Architecture Pattern Comparison Tool

Learners compare layered, hexagonal, Clean Architecture, modular monolith, microservices, and event-driven styles. The comparison uses qualitative trade-offs. It does not invent numeric scores. It does not treat microservices as automatically better.

## H. CQRS and Event Sourcing Simulator

The simulator handles PlaceOrder and CancelOrder, keeps an in-memory event stream, rebuilds a read model, replays events, and restores from a snapshot. It is not a persistent event store.

## I. Architecture Refactoring Lab

Learners inspect a poorly structured teaching app with a cycle and compare it with a refactored graph.

## J. Architecture Decision Record Builder

Learners write context, problem, alternatives, decision, consequences, and status. Thin drafts fail the quality check. Sample ADRs are provided. The laboratory does not replace the Step 38 workbench ADR editor.

## Assumptions

All simulators are deterministic. State lives in the current browser session and `dfs-software-architecture-v1`. There is no account sync.
