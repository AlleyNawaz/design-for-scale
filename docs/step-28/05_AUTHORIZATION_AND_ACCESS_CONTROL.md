# 05 AUTHORIZATION AND ACCESS CONTROL

Enforced at two layers: PostgreSQL Row-Level Security (auth.uid() = user_id) on all 5 tables in 0001_multi_user_learning.sql, and strict actorUserId ownership checks inside IsolatedMemoryRepository (verified by unit tests).

- **Date:** 2026-12-26
- **Branch:** `main` (local commits only, not pushed)
