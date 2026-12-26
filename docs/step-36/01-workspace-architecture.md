# 01 Workspace Architecture

- Date: 2026-12-26

## Decision

Turn the existing Notes route into the Engineering Knowledge Workspace. Keep the Notes navigation label so current learner habits still work.

Reuse:

- `dfs-learning-v2` for lesson notes, topic notes, bookmarks, difficult topics, quiz evidence, and the existing revision queue
- `dfs-knowledge-v1` for collections, structured notes, bookmark metadata, cards, schedules, review history, code examples, references, and connections

Do not copy lesson or project bodies into workspace records. Store canonical IDs.

## Sections

1. My Notes
2. Saved Lessons
3. Bookmarks
4. Revision Cards
5. Saved Code Examples
6. Personal Collections
7. Learning References
8. Knowledge Connections
9. Revision History
10. Recently Updated

The main learner dashboard stays separate. The workspace may show due cards and explainable revision suggestions.

## Official versus personal

Official lessons, cases, and studio projects remain read-only sources. Editing a note never writes lesson content.

## Privacy

New records are private by default. Public search indexes official content only. Workspace search stays inside the current browser learner.

## Backend

If accounts and PostgreSQL are provisioned later, `0003_knowledge_workspace.sql` is the intended schema. Until then the SPA uses local storage and says so.
