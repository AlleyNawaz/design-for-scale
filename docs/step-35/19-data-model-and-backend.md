# 19 Data Model and Backend

- Date: 2026-12-26

## Existing backend

Step 28 left `0001_multi_user_learning.sql`, `.env.example`, and `LearningRepository`. Live auth, migration apply, and SPA wiring are still absent.

## Step 35 schema

`supabase/migrations/0002_collaborative_learning.sql` adds profile fields and tables for roles, groups, memberships, discussions, replies, teams, invitations, tasks, submissions, reviews, notifications, preferences, reports, moderation actions, and blocks. It adds indexes and RLS policies.

The migration is unapplied. It is not a running database.

## Repository

`IsolatedMemoryCollaborationRepository` enforces actor checks for tests. The SPA does not use it as a fake community.

Local educational notes use `dfs-collaboration-v1`.

No second backend framework was introduced. No live transaction or rollback test against PostgreSQL was possible because no database is provisioned.
