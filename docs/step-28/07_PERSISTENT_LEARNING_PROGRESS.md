# 07 PERSISTENT LEARNING PROGRESS

Progress states match existing product semantics: not_started, in_progress, completed. Unique constraint (user_id, lesson_id) prevents duplicates; completed records are never downgraded by stale non-completed writes.

- **Date:** 2026-12-26
- **Branch:** `main` (local commits only, not pushed)
