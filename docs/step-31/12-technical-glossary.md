# 12 Technical Glossary

- Date: 2026-12-26
- Source: `src/data/curriculum/glossary.ts`
- UI: Resources view curriculum glossary section
- Search: `searchPlatform` indexes the same entries

## What was added

A central curriculum glossary with 21 terms:

Latency, Throughput, Availability, Durability, Consistency, Concurrency, Idempotency, Replication, Sharding, Partitioning, Serialization, Deserialization, Deadlock, Race condition, Backpressure, Fault tolerance, Observability, Horizontal scaling, Vertical scaling, Eventual consistency, Caching.

Each entry has a term, definition, practical explanation, example, related concept names, and published lesson IDs.

## Linking rules

- Every `lessonIds` value is a published structured lesson.
- `validate:lessons` fails a missing field, duplicate term, or unpublished lesson ID.
- Resources glossary buttons open the published lesson through `onOpenLesson`.
- Search results for a curriculum glossary term open the first linked published lesson.

Domain glossaries remain in their own modules. Many of those still point at legacy lesson slugs such as `writing-rfcs-and-adrs`. Those satellite glossaries were not rewritten in this milestone.

## Remaining glossary work

- Related concept names such as Invalidation, Rate limiting, and Load balancing are useful labels. They are not all first-class glossary entries yet.
- Domain glossaries still need a published-lesson mapping pass.
- Glossary search opens a lesson, not the Resources glossary card. That keeps one navigation path, and it skips the fuller glossary explanation unless the learner is already on Resources.
