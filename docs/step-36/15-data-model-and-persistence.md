# 15 Data Model and Persistence

- Date: 2026-12-26

## Browser stores

- `dfs-learning-v2`: lesson notes, topic notes, bookmarks, quiz evidence, mastery inputs
- `dfs-knowledge-v1`: structured notes, bookmark metadata, collections, cards, schedules, review events, sessions, code examples, references, connections

The SPA writes `dfs-knowledge-v1` directly. Cross-device persistence is not available.

## Future schema

`supabase/migrations/0003_knowledge_workspace.sql` defines owner-only tables, unique keys, indexes, cascade deletes, and row-level security. The migration is unapplied.

## Isolated repository

`IsolatedMemoryKnowledgeRepository` denies access when the actor is not the owner. The SPA is not wired to that repository or to a live database.

## Deletion

Deleting a note removes its connections and collection references. Deleting a collection keeps referenced content. Error-boundary reset clears `dfs-knowledge-v1`.
