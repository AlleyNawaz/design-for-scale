# 02 DATABASE SCHEMA AND DATA MODEL

Designed 5 normalized tables in supabase/migrations/0001_multi_user_learning.sql: user_profiles, user_preferences, learning_progress (UNIQUE user_id, lesson_id), quiz_attempts (server_score), and exercise_attempts. References auth.users(id) ON DELETE CASCADE without duplicating curriculum content or plaintext passwords.

- **Date:** 2026-12-26
- **Branch:** `main` (local commits only, not pushed)
